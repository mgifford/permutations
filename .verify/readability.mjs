/*
 * Readability and editorial-diagnostic checks for both public pages.
 *
 * Hard failures preserve the existing regression limits:
 *   - each lesson cell is 25–95 words;
 *   - its longest sentence is at most 45 words;
 *   - the page-one orientation stays at 25–70 words;
 *   - the page-one opening example stays at 25–70 words;
 *   - average lesson grade stays at or below 10.5.
 *
 * New coverage scans the opening, simulator instructions and controls,
 * expanded disclosures, captions and representative generated results.
 * New diagnostics are advisory warnings for an editor, not pass/fail
 * judgments about comprehension. Flesch scores are diagnostic tools too:
 * a lower grade does not automatically mean better writing.
 *
 * Run with --json to write .verify/readability-report.json.
 */

import fs from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";
import {
  stats, wordTokens, diagnose, selfTest, DIAGNOSTIC_TEXT
} from "./readability-lib.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const INDEX_PATH = path.join(ROOT, "index.html");
const SIM_PATH = path.join(ROOT, "cumulative-accessibility-risk-simulator.html");

let fails = 0;
const msgs = new Set();
function hard(page, section, message) {
  fails++;
  msgs.add(`${page} | ${section}: ${message}`);
}

const report = {
  generatedBy: ".verify/readability.mjs",
  note: "Diagnostics are editorial warnings. Readability formulas do not establish that a reader understands.",
  lessons: [],
  hardFailures: [],
  warnings: []
};
const warningKeys = new Set();

function recordWarning(page, section, text, options, technical) {
  const findings = diagnose(text, options);
  findings.forEach(f => {
    const excerpt = text.replace(/\s+/g, " ").trim().slice(0, 220);
    const key = [page, section, excerpt, f.diagnostic].join("|");
    if (warningKeys.has(key)) return;
    warningKeys.add(key);
    report.warnings.push({
      page, section, excerpt,
      diagnostic: f.diagnostic,
      reason: f.reason,
      suggestedAction: f.action,
      technical: !!technical
    });
  });
}

function loadPage(file) {
  const html = fs.readFileSync(file, "utf8");
  return { html, dom: new JSDOM(html, { runScripts: "dangerously", pretendToBeVisual: true }) };
}

function teachText(cell) {
  const clone = cell.cloneNode(true);
  clone.querySelectorAll("script, style, svg, .beat, h3, h4, .formula, .pour, table, .pictos").forEach(n => n.remove());
  return clone.textContent.replace(/\s+/g, " ").trim();
}

function sectionName(el) {
  const section = el.closest("section[aria-labelledby]");
  if (section) {
    const heading = section.querySelector("h2, h3");
    if (heading) return heading.textContent.replace(/\s+/g, " ").trim();
  }
  if (el.closest(".masthead")) return "Opening";
  if (el.closest(".deck-stage")) return "Lesson slides";
  if (el.closest(".deck-foot")) return "Lesson controls";
  if (el.closest(".foot")) return "Footer";
  if (el.closest("header")) return "Header";
  return "Page furniture";
}

function textKind(el) {
  const tag = el.tagName.toLowerCase();
  if (tag === "button" || tag === "label" || tag === "summary" || tag === "option") return "control";
  if (tag === "caption" || tag === "figcaption") return "caption";
  if (/^h[1-6]$/.test(tag)) return "heading";
  return "prose";
}

function scanDocument(page, doc, options = {}) {
  const skip = options.skip || [];
  const selectors = "h1, h2, h3, h4, p, li, summary, caption, figcaption, label, button, option, dt, dd, legend";
  [...doc.querySelectorAll(selectors)].forEach(el => {
    if (skip.some(sel => el.closest(sel))) return;
    if (el.closest("script, style, noscript, svg")) return;
    if (el.closest('[aria-hidden="true"]')) return;
    const clone = el.cloneNode(true);
    clone.querySelectorAll("script, style, svg, .tag").forEach(n => n.remove());
    const text = clone.textContent.replace(/\s+/g, " ").trim();
    if (!text) return;
    const section = options.section || sectionName(el);
    const technical = !!el.closest('[data-technical="true"], details.notes, .formula');
    const kind = textKind(el);
    recordWarning(page, section, text, { technical, kind }, technical);
    if (options.collect) options.collect.push({ page, section, text, technical, kind });
  });
}

function sampleWarnings(page, section, text, technical = false, kind = "prose") {
  recordWarning(page, section, text, { technical, kind }, technical);
}

/* ---------------------------------------------------------------- shared
   self-tests for the advisory diagnostics. These are hard failures: if the
   diagnostics stop distinguishing a clear problem from a legitimate
   technical exception, the report is no longer trustworthy. */
selfTest().forEach(message => {
  report.hardFailures.push({ page: "diagnostics", section: "self-test", message });
  hard("diagnostics", "self-test", message);
});

/* --------------------------------------------------------------- page one */
const one = loadPage(INDEX_PATH);
const oneDoc = one.dom.window.document;

console.log("=== lesson cells ===");
console.log("beat  side    words  sentences  avg len  longest  reading ease  grade");
console.log("-".repeat(78));

const rows = [];
[...oneDoc.querySelectorAll(".beatrow[data-beat]")].forEach(row => {
  ["cell-l", "cell-r"].forEach(side => {
    const cell = row.querySelector("." + side);
    if (!cell) return;
    const text = teachText(cell);
    const s = stats(text);
    rows.push({ beat: row.dataset.beat, side, ...s, text });
    report.lessons.push({
      page: "index.html",
      section: `Lesson ${row.dataset.beat} ${side}`,
      words: s.W,
      sentences: s.S,
      averageSentenceLength: Number(s.asl.toFixed(1)),
      longestSentenceWords: s.longestLen,
      readingEase: Number(s.ease.toFixed(1)),
      grade: Number(s.grade.toFixed(1))
    });

    console.log(
      `${String(row.dataset.beat).padEnd(5)} ${side.replace("cell-", "").padEnd(7)} ` +
      `${String(s.W).padStart(5)}  ${String(s.S).padStart(9)}  ${s.asl.toFixed(1).padStart(7)}  ` +
      `${String(s.longestLen).padStart(7)}  ${s.ease.toFixed(1).padStart(12)}  ${s.grade.toFixed(1).padStart(5)}`
    );

    if (s.W > 95) hard("index.html", `Lesson ${row.dataset.beat} ${side}`, `${s.W} words exceeds 95`);
    if (s.longestLen > 45) {
      hard("index.html", `Lesson ${row.dataset.beat} ${side}`,
        `longest sentence is ${s.longestLen} words (max 45)`);
    }
    if (s.W < 25) hard("index.html", `Lesson ${row.dataset.beat} ${side}`,
      `only ${s.W} words — too thin to teach`);
  });
});

const avgEase = rows.reduce((a, r) => a + r.ease, 0) / rows.length;
const avgGrade = rows.reduce((a, r) => a + r.grade, 0) / rows.length;
console.log("-".repeat(78));
console.log(`average reading ease ${avgEase.toFixed(1)}  |  average grade ${avgGrade.toFixed(1)}`);
if (avgGrade > 10.5) hard("index.html", "Lesson cells", `average reading grade ${avgGrade.toFixed(1)} is above 10.5`);

const worst = rows.slice().sort((a, b) => b.longestLen - a.longestLen).slice(0, 3);
console.log("\nlongest lesson sentences (rewrite candidates):");
worst.forEach(r => console.log(`  lesson ${r.beat} ${r.side} (${r.longestLen}w): ${r.longest.slice(0, 150)}`));

const startSec = oneDoc.querySelector('section[aria-labelledby="h-start"]');
if (startSec) {
  const clone = startSec.cloneNode(true);
  clone.querySelectorAll("script,style,.btn,.btn-row,#revealStatus,h2").forEach(n => n.remove());
  const words = wordTokens(clone.textContent).length;
  console.log(`\norientation ("What can an accessibility score tell us?") ${words} words`);
  if (words > 70) hard("index.html", "Orientation", `${words} words; limit is 70`);
  if (words < 25) hard("index.html", "Orientation", `only ${words} words; too thin to orient a reader`);
} else {
  hard("index.html", "Orientation", "orientation section is missing");
}

const opening = oneDoc.getElementById("openingExample");
if (opening) {
  const words = wordTokens(opening.textContent).length;
  console.log(`opening example ${words} words`);
  if (words > 70) hard("index.html", "Opening", `${words} words; limit is 70`);
  if (words < 25) hard("index.html", "Opening", `only ${words} words; too thin to show the problem`);
  const s = stats(opening.textContent);
  if (s.longestLen > 45) hard("index.html", "Opening", `longest sentence is ${s.longestLen} words (max 45)`);
} else {
  hard("index.html", "Opening", "opening example is missing");
}

const connective = [...oneDoc.querySelectorAll("section > .callout p")].map(p => p.textContent).join(" ");
if (/one arithmetic|two vocabularies|same arithmetic in different clothes/i.test(connective)) {
  hard("index.html", "Connective prose", "the hinge idea is repeated outside the lessons");
}

scanDocument("index.html", oneDoc, { skip: ["script", "style", "noscript"] });

/* Representative generated page-one states. */
const revealBtn = oneDoc.getElementById("revealBtn");
if (revealBtn) revealBtn.click();
sampleWarnings("index.html", "Lesson controls", oneDoc.getElementById("revealBtn")?.textContent || "", false, "control");
sampleWarnings("index.html", "Lesson controls", oneDoc.getElementById("revealStatus")?.textContent || "", false, "control");
const runExStep = oneDoc.getElementById("runExStep");
if (runExStep) {
  runExStep.click();
  runExStep.click();
  ["runExCount", "runExFormula", "runExRisk", "runExStatus", "runExLog"].forEach(id => {
    const el = oneDoc.getElementById(id);
    if (el) sampleWarnings("index.html", "Try an example — generated state", el.textContent, false, "prose");
  });
}

/* ------------------------------------------------------------ simulator */
const two = loadPage(SIM_PATH);
const twoDoc = two.dom.window.document;

const brief = twoDoc.querySelector('section[aria-labelledby="h-brief"]');
if (brief) {
  [...brief.querySelectorAll("p")].forEach((p, i) => {
    const words = wordTokens(p.textContent).length;
    const s = stats(p.textContent);
    if (words > 90) hard("cumulative-accessibility-risk-simulator.html", "Opening explanation", `paragraph ${i + 1} has ${words} words; limit is 90`);
    if (s.longestLen > 45) hard("cumulative-accessibility-risk-simulator.html", "Opening explanation", `paragraph ${i + 1} has a ${s.longestLen}-word sentence; limit is 45`);
  });
}

scanDocument("cumulative-accessibility-risk-simulator.html", twoDoc, {
  skip: ["script", "style", "noscript"]
});

/* Generated and error states from the real page script, in jsdom. */
const win = two.dom.window;
const startBtn = twoDoc.getElementById("startBtn");
if (startBtn) {
  startBtn.click();
  ["personaCard", "mAll", "mPersona", "mPersonaNote", "mBlockNote", "mStep", "mStage",
   "progressLive", "startBtn", "runAllBtn", "resetBtn"].forEach(id => {
    const el = twoDoc.getElementById(id);
    if (el) sampleWarnings("cumulative-accessibility-risk-simulator.html",
      "Simulator — after starting", el.textContent, false, "prose");
  });
  const runAllBtn = twoDoc.getElementById("runAllBtn");
  if (runAllBtn) {
    runAllBtn.click();
    ["endBannerText", "recordOut", "ledgerOut", "execBody", "progressLive", "mStep",
     "mStage", "mSpoons", "mConfidence", "mTime", "mAttempts"].forEach(id => {
      const el = twoDoc.getElementById(id);
      if (el) sampleWarnings("cumulative-accessibility-risk-simulator.html",
        "Simulator — after a run", el.textContent, false, "prose");
    });
  }
}

const badPeople = twoDoc.getElementById("condInitial");
if (badPeople) {
  badPeople.value = "-1";
  badPeople.dispatchEvent(new win.Event("input", { bubbles: true }));
  sampleWarnings("cumulative-accessibility-risk-simulator.html",
    "Conditional completion — error state", twoDoc.getElementById("conditionalError")?.textContent || "", false, "prose");
}

const exportBox = twoDoc.getElementById("phase4Export");
const restoreBtn = twoDoc.getElementById("phase4Restore");
if (exportBox && restoreBtn) {
  exportBox.value = "{not json";
  restoreBtn.click();
  sampleWarnings("cumulative-accessibility-risk-simulator.html",
    "Scenario restore — error state", twoDoc.getElementById("phase4Error")?.textContent || "", false, "prose");
}

/* ------------------------------------------------------------- reporting */
if (fails) {
  report.hardFailures.push(...[...msgs].map(message => ({ page: "multiple", section: "hard checks", message })));
}

const warningsByPage = report.warnings.reduce((counts, w) => {
  counts[w.page] = (counts[w.page] || 0) + 1;
  return counts;
}, {});

console.log("\n=== expanded coverage and editorial diagnostics ===");
console.log("Sampled both pages, disclosures, table captions, control labels and representative generated/error states.");
console.log("Warnings by page:", warningsByPage);
console.log(`Advisory findings: ${report.warnings.length} (editorial review only; not a comprehension claim)`);
console.log("\nEditorial review queue:");
const limit = 120;
report.warnings.slice(0, limit).forEach((w, i) => {
  console.log(`\n${i + 1}. ${w.page} | ${w.section} | ${DIAGNOSTIC_TEXT[w.diagnostic]}`);
  console.log(`   Text: "${w.excerpt}"`);
  console.log(`   Why:  ${w.reason}`);
  console.log(`   Try:  ${w.suggestedAction}`);
});
if (report.warnings.length > limit) {
  console.log(`\n... ${report.warnings.length - limit} more warnings. Run with --json for the complete report.`);
}

console.log("\nReadability formulas are diagnostic tools. They do not establish that a reader understands the material.");
console.log("The advisory checks are heuristics. Human editorial review and comprehension testing remain outstanding.");

if (process.argv.includes("--json")) {
  const target = path.join(import.meta.dirname, "readability-report.json");
  fs.writeFileSync(target, JSON.stringify(report, null, 2) + "\n");
  console.log("JSON report written to", target);
}

if (fails === 0) {
  console.log("\nREADABILITY THRESHOLDS PASSED");
} else {
  console.log(`\n${fails} READABILITY FAILURES:`);
  [...msgs].forEach(m => console.log("  -", m));
  process.exitCode = 1;
}

one.dom.window.close();
two.dom.window.close();
