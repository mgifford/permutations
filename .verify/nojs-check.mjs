/*
 * No-JavaScript fallback check, in a real browser.
 *
 * Page one hides its beats in the markup and reveals them with JavaScript.
 * The fallback therefore has to undo that at CSS level. jsdom can inspect
 * the markup but not whether the rendered box exists, so this harness turns
 * script execution off in Chrome and measures the result.
 */

import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { WebSocket } from "ws";

const CANDIDATES = [
  process.env.CHROME_BIN,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);
const bin = CANDIDATES.find(p => { try { return fs.existsSync(p); } catch { return false; } });
if (!bin) {
  if (process.env.CI) {
    console.error("ERROR: no Chrome/Chromium binary found in CI. Set CHROME_BIN.");
    process.exit(1);
  }
  console.log("SKIPPED: no Chrome/Chromium binary found (set CHROME_BIN to override).");
  process.exit(0);
}

const PORT = 9542;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "a11y-nojs-"));
const NO_SANDBOX = process.env.CHROME_NO_SANDBOX === "1" ? ["--no-sandbox"] : [];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const chrome = spawn(bin, [
  "--headless=new", "--disable-gpu", "--disable-dev-shm-usage", "--no-first-run", "--no-default-browser-check",
  ...NO_SANDBOX, `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  "--window-size=1280,900", "about:blank",
], { stdio: "ignore" });

async function wsUrl() {
  for (let i = 0; i < 160; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const t = (await r.json()).find(x => x.type === "page");
      if (t) return t.webSocketDebuggerUrl;
    } catch {}
    await sleep(250);
  }
  throw new Error("Chrome did not expose a debugging target");
}

let fails = 0;
const msgs = new Set();
const ok = (c, m) => { if (!c) { fails++; msgs.add(m); } };

let ws;
try {
  ws = new WebSocket(await wsUrl());
  await new Promise((res, rej) => { ws.on("open", res); ws.on("error", rej); });
  let id = 0;
  const pending = new Map();
  ws.on("message", raw => {
    const g = JSON.parse(raw);
    if (g.id && pending.has(g.id)) { pending.get(g.id)(g); pending.delete(g.id); }
  });
  const send = (method, params = {}) => new Promise(res => {
    const n = ++id; pending.set(n, res);
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  const evalJs = async expr => {
    const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) {
      throw new Error(r.result.exceptionDetails.exception?.description || "eval failed");
    }
    return r.result?.result?.value;
  };

  await send("Runtime.enable");
  await send("Page.enable");
  await send("Emulation.setScriptExecutionDisabled", { value: true });

  const indexUrl = pathToFileURL(path.resolve(import.meta.dirname, "../index.html")).href;
  await send("Page.navigate", { url: indexUrl });
  await sleep(1200);
  const one = await evalJs(`(() => {
    const rows = [...document.querySelectorAll('.beatrow[data-beat]')];
    const visible = rows.filter(r => r.getBoundingClientRect().height > 0).length;
    const ph = document.getElementById('gridPlaceholder');
    const run = document.getElementById('runEx');
    const text = document.body.innerText;
    return {
      visible,
      placeholderVisible: ph ? ph.getBoundingClientRect().height > 0 : true,
      runExDisplay: run ? getComputedStyle(run).display : 'missing',
      saysOff: /JavaScript is off/.test(text),
      hasArithmetic: /73\\.97/.test(text) && /26\\.03/.test(text),
    };
  })()`);
  ok(one.visible === 6, `page one shows all six beats without JavaScript (got ${one.visible})`);
  ok(!one.placeholderVisible, "page one hides the reveal placeholder without JavaScript");
  ok(one.runExDisplay === "none", "page one hides the JavaScript-only running example");
  ok(one.saysOff, "page one tells the reader that JavaScript is off");
  ok(one.hasArithmetic, "page one's corrected figures are readable without JavaScript");

  const simUrl = pathToFileURL(path.resolve(import.meta.dirname, "../cumulative-accessibility-risk-simulator.html")).href;
  await send("Page.navigate", { url: simUrl });
  await sleep(1200);
  const two = await evalJs(`(() => {
    const ids = ['baselineTable', 'boundsTable', 'sharedTable', 'scenarioTable', 'coverageTable',
      'distinctPeopleTable', 'conditionalTable', 'cohortTable', 'cohortMembershipTable',
      'phase3OutcomeTable', 'phase3EffortTable', 'phase3HistoryTable',
      'phase4EventTable', 'phase4PairTable'];
    const tables = ids.map(id => {
      const el = document.getElementById(id);
      return { id, present: !!el, height: el ? Math.round(el.getBoundingClientRect().height) : 0,
               text: el ? el.textContent.replace(/\\s+/g, ' ') : '' };
    });
    const text = document.body.innerText;
    return {
      tables,
      saysOff: /JavaScript is off/.test(text),
      visibleControls: [...document.querySelectorAll('button, select, input, textarea')]
        .filter(el => el.getBoundingClientRect().height > 0).length,
      populationTables: ['popInputsTable', 'popResultTable', 'popQualityTable']
        .filter(id => document.getElementById(id)).length,
    };
  })()`);
  for (const t of two.tables) {
    ok(t.present && t.height > 0, `page two ${t.id} renders without JavaScript`);
  }
  const baseline = two.tables.find(t => t.id === "baselineTable");
  const bounds = two.tables.find(t => t.id === "boundsTable");
  const scenarios = two.tables.find(t => t.id === "scenarioTable");
  const distinct = two.tables.find(t => t.id === "distinctPeopleTable");
  const conditional = two.tables.find(t => t.id === "conditionalTable");
  const cohort = two.tables.find(t => t.id === "cohortMembershipTable");
  const phase3Outcome = two.tables.find(t => t.id === "phase3OutcomeTable");
  const phase3Effort = two.tables.find(t => t.id === "phase3EffortTable");
  const phase3History = two.tables.find(t => t.id === "phase3HistoryTable");
  const phase4Event = two.tables.find(t => t.id === "phase4EventTable");
  const phase4Pair = two.tables.find(t => t.id === "phase4PairTable");
  ok(baseline && /73\.97/.test(baseline.text) && /26\.03/.test(baseline.text),
     "page two static baseline is readable without JavaScript");
  ok(bounds && /19\.03/.test(bounds.text) && /30\.00/.test(bounds.text),
     "page two static bounds are readable without JavaScript");
  ok(scenarios && !/%/.test(scenarios.text),
     "page two hypothetical scenarios show no invented percentage");
  ok(distinct && /10/.test(distinct.text) && /300/.test(distinct.text) && /260\.3/.test(distinct.text),
     "page two distinct-people comparison is readable without JavaScript");
  ok(conditional && /1,000/.test(conditional.text) && /72\.0|720/.test(conditional.text),
     "page two conditional completion example is readable without JavaScript");
  ok(cohort && /15/.test(cohort.text) && /Total synthetic people/.test(cohort.text),
     "page two overlapping cohort totals are readable without JavaScript");
  ok(phase3Outcome && /Independent completion/.test(phase3Outcome.text) &&
     /Voluntary abandonment/.test(phase3Outcome.text),
     "page two outcome categories are readable without JavaScript");
  ok(phase3Effort && /600/.test(phase3Effort.text) && /420/.test(phase3Effort.text),
     "page two effort totals are readable without JavaScript");
  ok(phase3History && /D-07/.test(phase3History.text) && /D-02/.test(phase3History.text),
     "page two static step history is readable without JavaScript");
  ok(phase4Event && /auth-recovery/.test(phase4Event.text) &&
     /confirmation-failed/.test(phase4Event.text),
     "page two static branching route summary is readable without JavaScript");
  ok(phase4Pair && /No comparison yet/.test(phase4Pair.text),
     "page two static pair table explains its initial state without JavaScript");
  ok(two.saysOff, "page two tells the reader that JavaScript is off");
  ok(two.visibleControls === 0,
     `page two does not leave unusable controls visible without JavaScript (found ${two.visibleControls})`);
  ok(two.populationTables === 0, "page two has no withdrawn population tables");
} catch (e) {
  fails++; msgs.add("harness error: " + e.message);
} finally {
  if (ws) { try { ws.close(); } catch {} }
  chrome.kill("SIGKILL");
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch {}
}

console.log("=== no-JavaScript fallback, real browser ===");
console.log(fails === 0 ? "ALL NO-JS ASSERTIONS PASSED" : fails + " FAILURES:");
[...msgs].forEach(m => console.log("  -", m));
if (fails) process.exitCode = 1;
