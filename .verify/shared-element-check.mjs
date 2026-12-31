import fs from "node:fs";
import path from "node:path";

/* The shared-element section makes a numeric claim on a public page:
   counting a shared element once lowers the 30-step chance-of-error figure. If the
   underlying function ever changes, the page must change with it, otherwise
   the site prints a number its own model no longer derives.

   This harness reads BOTH artefacts and asserts they agree:
     - the sharedElementModel function in the marked reliability core
     - the figures printed in the table in index.html
   It also re-derives the published 26.03 % so a regression in the model
   itself is caught here too, not only in arithmetic-check.mjs. */

let fails = 0;
const msgs = new Set();
function ok(cond, msg) { if (!cond) { fails++; msgs.add(msg); } }

const root = path.resolve(import.meta.dirname, "..");
const simHtml = fs.readFileSync(path.join(root, "cumulative-accessibility-risk-simulator.html"), "utf8");
const pageOne = fs.readFileSync(path.join(root, "index.html"), "utf8");

/* ---- 1. Load the core function from the marked block ---- */
const block = (simHtml.match(/\/\* === RELIABILITY CORE START ===[\s\S]*?\/\* === RELIABILITY CORE END === \*\//) || [""])[0];
if (!block) {
  console.log("FAILURES:\n  - page two is missing the RELIABILITY CORE block");
  process.exit(1);
}
const core = new Function(
  block + "\nreturn { JOURNEY_STEPS, sharedElementModel };"
)();
const f = core.sharedElementModel;
const N = core.JOURNEY_STEPS;
ok(typeof f === "function", "sharedElementModel is defined in the reliability core");

/* ---- 2. The model must still reproduce the published headline ---- */
const r0 = f(0.01, N, 0);
ok(Math.abs(r0.chanceIndependent * 100 - 26.03) < 0.005,
   `the published 30-step figure is still 26.03 % (got ${(r0.chanceIndependent * 100).toFixed(2)})`);
ok(Math.abs(r0.chanceSharedCountedOnce - r0.chanceIndependent) < 1e-12,
   "with no sharing, the counted reading equals the published one (no phantom risk)");
ok(r0.independentRisks === N, `with no sharing there are ${N} independent risks`);

/* ---- 3. The table rows, re-derived ---- */
const cases = [
  { g: 0,  risks: 30, pct: "26.03" },
  { g: 1,  risks: 30, pct: "26.03" },
  { g: 10, risks: 21, pct: "19.03" },
  { g: 30, risks: 1,  pct: "1.00"  },
];
for (const c of cases) {
  const r = f(0.01, N, c.g);
  ok(r.independentRisks === c.risks,
     `g=${c.g}: ${c.risks} independent risks (got ${r.independentRisks})`);
  ok((r.chanceSharedCountedOnce * 100).toFixed(2) === c.pct,
     `g=${c.g}: ${c.pct} % counted once (got ${(r.chanceSharedCountedOnce * 100).toFixed(2)})`);
}

/* ---- 4. Those same figures must be the ones printed on page one ---- */
const section = pageOne.match(/<section class="panel" aria-labelledby="h-shared"[^>]*>[\s\S]*?<\/section>/);
ok(section !== null, "page one carries a shared-element section");
if (section) {
  const body = section[0];
  for (const c of cases.filter(c => c.g !== 1)) {
    ok(body.includes(c.pct + "&nbsp;%"),
       `page one prints ${c.pct} % for ${c.risks} independent risk${c.risks === 1 ? "" : "s"}`);
  }
  ok(body.includes("30.00&nbsp;%"),
     "page one prints the 30 % upper bound");
  ok(body.includes("1.00&nbsp;%"),
     "page one prints the 1 % lower bound");
  ok(/<caption>/.test(body), "the comparison table has a caption");
  ok(/scope="col"/.test(body) && /scope="row"/.test(body),
     "the comparison table uses column and row headers");
  ok(/Independent|independent/.test(body),
     "the section names the independence assumption it is qualifying");
  ok(/Independence is not the worst case/i.test(body),
     "the section states that independence is not the worst case");
  ok(!/conservative reading/i.test(body),
     "the withdrawn 'conservative' description does not reappear");
  /* The retracted claim must not come back. */
  ok(!/100\.00|100&nbsp;%/.test(body),
     "the retracted 100 % reading does not appear");
}

/* ---- 5. The correction is stated, not quietly deleted ---- */
ok(section && /correction/i.test(section[0]),
   "the section records the corrected claim rather than hiding it");
ok(section && /200,000-trial|200000/.test(section[0]),
   "the section names the simulation that confirmed the correction");

console.log("=== shared-element model and page-one table agree ===");
console.log("published 30-step chance of an error:", (r0.chanceIndependent * 100).toFixed(2) + " %");
for (const c of cases) {
  const r = f(0.01, N, c.g);
  console.log(`  shared ${String(c.g).padStart(2)} -> ${String(r.independentRisks).padStart(2)} independent risks -> ${(r.chanceSharedCountedOnce * 100).toFixed(2)} %`);
}
console.log(fails === 0 ? "ALL SHARED-ELEMENT ASSERTIONS PASSED" : fails + " FAILURES:");
[...msgs].forEach(m => console.log("  -", m));
if (fails) process.exitCode = 1;
