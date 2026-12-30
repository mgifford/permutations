import fs from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";

/* The fixed 30-step arithmetic is a published claim on both pages. It is
   deterministic, so it can be checked without random runs. This harness also
   asserts the pages still print the figures the active function derives. */

let fails = 0;
const msgs = new Set();
function ok(cond, msg) { if (!cond) { fails++; msgs.add(msg); } }

const simPath = path.resolve(import.meta.dirname, "../cumulative-accessibility-risk-simulator.html");
const indexPath = path.resolve(import.meta.dirname, "../index.html");
const simHtml = fs.readFileSync(simPath, "utf8");
const indexHtml = fs.readFileSync(indexPath, "utf8");
const scriptSrc = new JSDOM(simHtml).window.document.querySelector("script").textContent;

const dom = new JSDOM(simHtml, { runScripts: "outside-only", pretendToBeVisual: true });
const runnable = scriptSrc.replace(
  /if \(document\.readyState === "loading"\) \{[\s\S]*?\}\s*else \{\s*boot\(\);\s*\}/,
  "window.__h={computeSharedElementModel,N,P_BASE};boot();"
);
new dom.window.Function(runnable).call(dom.window);
const { computeSharedElementModel: shared, N, P_BASE } = dom.window.__h;

ok(typeof shared === "function", "computeSharedElementModel is defined");
ok(N === 30, `N is 30 (got ${N})`);
ok(P_BASE === 0.01, `P_BASE is 0.01 (got ${P_BASE})`);

/* Fixed baseline, computed here from the stated inputs. */
const allClear = Math.pow(1 - P_BASE, N);
const atLeastOne = 1 - allClear;
ok(Math.abs(allClear * 100 - 73.97) < 0.005,
   `0.99^30 = 73.97 % all clear (got ${(allClear * 100).toFixed(4)})`);
ok(Math.abs(atLeastOne * 100 - 26.03) < 0.005,
   `1 - 0.99^30 = 26.03 % (got ${(atLeastOne * 100).toFixed(4)})`);

/* Bounds with 1 % marginal risk at each of 30 steps. */
const lower = P_BASE * 100;
const upper = Math.min(1, P_BASE * N) * 100;
ok(lower === 1, `lower bound is 1 % (got ${lower})`);
ok(upper === 30, `upper bound is 30 % (got ${upper})`);

/* One perfectly correlated block of 10 plus 20 independent steps. */
const block = 1 - Math.pow(1 - P_BASE, 21);
ok(Math.abs(block * 100 - 19.03) < 0.005,
   `correlated block of 10 + 20 independent = 19.03 % (got ${(block * 100).toFixed(4)})`);

/* Shared-element model and the page-one table must agree. */
const cases = [
  { g: 0, coins: 30, pct: "26.03" },
  { g: 10, coins: 21, pct: "19.03" },
  { g: 30, coins: 1, pct: "1.00" },
];
for (const c of cases) {
  const r = shared(0.01, c.g);
  ok(r.coinsCounted === c.coins,
     `g=${c.g}: ${c.coins} distinct risks (got ${r.coinsCounted})`);
  ok((r.countedOnce * 100).toFixed(2) === c.pct,
     `g=${c.g}: ${c.pct} % counted once (got ${(r.countedOnce * 100).toFixed(2)})`);
}
const r0 = shared(0.01, 0);
ok(Math.abs(r0.independent * 100 - 26.03) < 0.005,
   `independent baseline remains 26.03 % (got ${(r0.independent * 100).toFixed(2)})`);
ok(Math.abs(r0.countedOnce - r0.independent) < 1e-12,
   "with no sharing, counted-once equals independent");

/* The pages print the same figures, and the withdrawn population model is gone. */
function tableText(html, id) {
  const d = new JSDOM(html).window.document;
  const el = d.getElementById(id);
  return el ? el.textContent.replace(/\s+/g, " ") : "";
}
const baseline = tableText(simHtml, "baselineTable");
ok(/73\.97/.test(baseline) && /26\.03/.test(baseline),
   "page two baseline table prints 73.97 % and 26.03 %");
const bounds = tableText(simHtml, "boundsTable");
for (const v of ["1.00", "19.03", "26.03", "30.00"]) {
  ok(bounds.includes(v), `page two bounds table prints ${v} %`);
}
const sharedTable = tableText(simHtml, "sharedTable");
for (const v of ["26.03", "19.03", "1.00"]) {
  ok(sharedTable.includes(v), `page two shared table prints ${v} %`);
}
const pageOneShared = (indexHtml.match(/<section class="panel" aria-labelledby="h-shared">[\s\S]*?<\/section>/) || [""])[0];
for (const v of ["1.00", "19.03", "26.03", "30.00"]) {
  ok(pageOneShared.includes(v),
     `page one dependence table prints ${v.replace(".", "\\.")} %`);
}
ok(!/function computePopulationModel|var CATCH_RATE|var POPULATION_IMPACT|\btrueP\s*=/.test(scriptSrc),
   "withdrawn population and catch-rate code is absent from page two");
ok(!/computePopulationModel|CATCH_RATE|POPULATION_IMPACT/.test(indexHtml),
   "withdrawn population and catch-rate identifiers are absent from page one");

console.log("=== fixed arithmetic ===");
console.log(`all clear: ${(allClear * 100).toFixed(4)} % | at least one error: ${(atLeastOne * 100).toFixed(4)} %`);
console.log(`bounds: ${lower.toFixed(2)} % to ${upper.toFixed(2)} % | correlated block: ${(block * 100).toFixed(4)} %`);
console.log(fails === 0 ? "ALL ARITHMETIC ASSERTIONS PASSED" : fails + " FAILURES:");
[...msgs].forEach(m => console.log("  -", m));
if (fails) process.exitCode = 1;
