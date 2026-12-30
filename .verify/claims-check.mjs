import fs from "node:fs";
import path from "node:path";

/* Phase 0 corrected claims that an earlier version published. This harness
   fails if a withdrawn claim reappears on either page, if the revised
   claims disappear, or if the docs start pointing at a removed model.
   It does not judge tone or accessibility. */

let fails = 0;
const msgs = new Set();
function ok(cond, msg) { if (!cond) { fails++; msgs.add(msg); } }

const root = path.resolve(import.meta.dirname, "..");
const read = rel => fs.readFileSync(path.join(root, rel), "utf8");

const index = read("index.html");
const sim = read("cumulative-accessibility-risk-simulator.html");
const readme = read("README.md");
const agents = read("AGENTS.md");
const resources = read("RESOURCES.md");
const accessibility = read("ACCESSIBILITY.md");
const packageJson = read(".verify/package.json");

const pages = { "index.html": index, "cumulative-accessibility-risk-simulator.html": sim };

/* ---- 1. Withdrawn claims must not be active on either page ---- */
const forbidden = [
  [/fail a quarter/i, "fail a quarter"],
  [/quarter of the (people|users)/i, "quarter of the people/users"],
  [/fail your users/i, "fail your users"],
  [/Risk of failing somewhere/i, "Risk of failing somewhere"],
  [/journey failure risk/i, "journey failure risk"],
  [/P\(failure\)/i, "P(failure)"],
  [/population completion/i, "population completion"],
  [/conservative reading/i, "conservative reading"],
  [/catch[- ]rate range/i, "catch-rate range"],
  [/Deque[^.<]{0,30}(estimates|reports|says)[^.]{0,30}40\s*(?:&nbsp;)?%/i, "Deque 40 % misattribution"],
  [/26\s*% of households|number of households/i, "26 % of households"],
];
for (const [name, html] of Object.entries(pages)) {
  for (const [re, label] of forbidden) {
    ok(!re.test(html), `${name}: withdrawn claim is absent: ${label}`);
  }
}

/* ---- 2. Active page-two code must not contain the withdrawn model ---- */
const simScript = (sim.match(/<script>([\s\S]*?)<\/script>/) || ["", ""])[1];
for (const re of [
  /function computePopulationModel/,
  /var CATCH_RATE/,
  /var POPULATION_IMPACT/,
  /var POPULATION\s*=/,
  /\btrueP\s*=/,
  /\.byCatch\b/,
  /function groupShare/,
]) {
  ok(!re.test(simScript), `page-two script removed withdrawn construct ${re}`);
}
for (const id of ["popInputsBody", "popResultBody", "popQualityBody", "popSummaryText"]) {
  ok(!sim.includes(id), `page two has no withdrawn output element #${id}`);
}

/* A withdrawal note may name the removed construct. That is a record, not
   an active calculation, so it is allowed only in the note near the word
   "withdrawn". */
if (sim.includes("componentP / catchRate")) {
  ok(/WITHDRAWN[\s\S]{0,600}componentP \/ catchRate/.test(sim),
     "componentP / catchRate appears only in the withdrawal comment");
}

/* ---- 3. Revised claims must be present on both pages ---- */
for (const [name, html] of Object.entries(pages)) {
  ok(html.includes("73.97"), `${name}: states 73.97 % all clear`);
  ok(html.includes("26.03"), `${name}: states 26.03 % at least one error`);
  ok(html.includes("19.03"), `${name}: states 19.03 % correlated-block case`);
  ok(html.includes("57.38"), `${name}: states Deque 57.38 % of issues`);
  ok(html.includes("1.00") && html.includes("30.00"),
     `${name}: states the 1 % and 30 % bounds`);
  ok(/Independence is not the worst case/i.test(html),
     `${name}: says independence is not the worst case`);
  ok(/tool score|automated score/i.test(html),
     `${name}: says a tool score is not an error rate or completion rate`);
}
ok(/counting principle/i.test(index), "page one: names the counting principle");
ok(/ordered binary sequences/i.test(index), "page one: names ordered binary sequences");
ok(/permutation[^.]*arrangement/i.test(index), "page one: defines a permutation as an arrangement");
ok(/logical requirements/i.test(index), "page one: describes POUR as logical requirements");
ok(/https:\/\/www\.w3\.org\/TR\/WCAG22\/#cc3/.test(index),
   "page one: links WCAG complete processes");
ok(/<noscript>[\s\S]*\.beatrow\[hidden\]/.test(index),
   "page one: has a no-JavaScript fallback for the beats");
ok(/hypothetical|not predictions/i.test(sim),
   "page two: labels remaining group examples as hypothetical");
ok(/Difficulty walking is not keyboard dependence/i.test(sim),
   "page two: rejects walking difficulty as a proxy for keyboard dependence");
ok(/Fictional persona|fictional persona|fictional/i.test(sim),
   "page two: labels personas as fictional");

/* ---- 4. Docs point at the revised claims and record the withdrawal ---- */
ok(/withdrawn/i.test(readme), "README records the withdrawal");
ok(/26\.03\s*%\s+(?:\*\*)?chance of meeting at least one error/i.test(readme),
   "README states the corrected headline");
ok(/57\.38/.test(readme), "README cites the corrected Deque figure");
ok(/fixed 30-step baseline/i.test(agents),
   "AGENTS.md names the fixed baseline");
ok(/not a tool score or a share of people\s+blocked/i.test(agents),
   "AGENTS.md records the meaning of the 1 % assumption");
ok(/Withdrawal record/i.test(resources),
   "RESOURCES.md carries a withdrawal record");
ok(/old claim|New position/i.test(resources),
   "RESOURCES.md compares old and new claims");
ok(/population-weighted model was withdrawn/i.test(accessibility),
   "ACCESSIBILITY.md records the population-model withdrawal");
ok(/2026-12-30/.test(accessibility),
   "ACCESSIBILITY.md change log records the Phase 0 change");

/* Removed harness must not linger in scripts or docs. */
ok(!/popmodel\.mjs|npm run popmodel/.test(packageJson + readme + agents),
   "no stale references to the removed popmodel harness");
ok(!/popmodel\.mjs/.test(accessibility) || /popmodel\.mjs[^.\n]{0,40}removed/i.test(accessibility),
   "ACCESSIBILITY.md mentions popmodel only as removed");

/* ---- 5. The arithmetic itself is recomputed in arithmetic-check.mjs ---- */
console.log("=== withdrawn and revised claims ===");
console.log(fails === 0 ? "ALL CLAIM ASSERTIONS PASSED" : fails + " FAILURES:");
[...msgs].forEach(m => console.log("  -", m));
if (fails) process.exitCode = 1;
