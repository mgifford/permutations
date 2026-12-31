import fs from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";

/* Phase 1 reliability core checks.
 *
 * Both HTML files carry the same marked RELIABILITY CORE block. This harness:
 *   1. checks the blocks are byte-for-byte identical;
 *   2. evaluates that block directly, with no DOM;
 *   3. tests the arithmetic, edge cases, validation and inverse targets;
 *   4. compares the figures printed by both pages with the active functions.
 */

let fails = 0;
const msgs = new Set();
function ok(cond, msg) { if (!cond) { fails++; msgs.add(msg); } }
function near(actual, expected, tolerance, msg) {
  const pass = Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance;
  ok(pass, `${msg} (expected ${expected}, got ${actual})`);
}
function throws(fn, msg) {
  let threw = false;
  try { fn(); } catch (e) { threw = true; }
  ok(threw, msg);
}

const root = path.resolve(import.meta.dirname, "..");
const simHtml = fs.readFileSync(path.join(root, "cumulative-accessibility-risk-simulator.html"), "utf8");
const indexHtml = fs.readFileSync(path.join(root, "index.html"), "utf8");

function extractCore(html, name) {
  const m = html.match(/\/\* === RELIABILITY CORE START ===[\s\S]*?\/\* === RELIABILITY CORE END === \*\//);
  if (!m) {
    fails++;
    msgs.add(`${name} is missing the marked RELIABILITY CORE block`);
    return "";
  }
  return m[0];
}
const simCore = extractCore(simHtml, "cumulative-accessibility-risk-simulator.html");
const indexCore = extractCore(indexHtml, "index.html");
ok(simCore.length > 0 && indexCore.length > 0, "both pages carry a reliability core");
ok(simCore === indexCore, "the reliability core blocks are byte-for-byte identical");

let core = null;
if (simCore) {
  try {
    core = new Function(
      simCore + "\nreturn { JOURNEY_STEPS, assertProbability, assertStepCount, assertProbabilityList, " +
      "chanceOfAtLeastOneErrorEqual, allClearProbabilityEqual, chanceOfAtLeastOneErrorUnequal, " +
      "allClearProbabilityUnequal, completionFromConditionalSuccess, chanceSharedBlock, " +
      "sharedElementModel, errorRiskBoundsEqual, errorRiskBoundsUnequal, perStepReliabilityForTarget };"
    )();
  } catch (e) {
    fails++;
    msgs.add("reliability core failed to evaluate: " + e.message);
  }
}
ok(core && core.JOURNEY_STEPS === 30, `JOURNEY_STEPS is 30 (got ${core && core.JOURNEY_STEPS})`);

if (core) {
  const P = 0.01;
  const N = core.JOURNEY_STEPS;

  /* ---- Phase 0 results: fixed expected values, not just round trips ---- */
  near(core.allClearProbabilityEqual(P, N), 0.7397003733882803, 1e-15,
       "0.99^30 = 73.97003733882803 % all clear");
  near(core.chanceOfAtLeastOneErrorEqual(P, N), 0.2602996266117197, 1e-15,
       "1 - 0.99^30 = 26.02996266117197 % chance of at least one error");
  ok(core.chanceOfAtLeastOneErrorEqual(P, 0) === 0, "empty journey has zero chance of meeting an error");
  ok(core.allClearProbabilityEqual(P, 0) === 1, "empty journey completes with probability 1");
  ok(core.chanceOfAtLeastOneErrorEqual(0, N) === 0, "zero risk gives zero chance of an error");
  ok(core.allClearProbabilityEqual(0, N) === 1, "zero risk gives certainty of completion");
  ok(core.chanceOfAtLeastOneErrorEqual(1, 1) === 1, "certain blocker gives chance 1");
  ok(core.allClearProbabilityEqual(1, 1) === 0, "certain blocker gives completion 0");
  ok(core.chanceOfAtLeastOneErrorEqual(1, 0) === 0, "certain blocker with zero steps is the empty journey");
  ok(core.allClearProbabilityEqual(1, 0) === 1, "zero steps with p=1 completes");

  /* ---- Shared counts 0, 1, 10 and 30 ---- */
  const sharedCases = [
    { g: 0, risks: 30, chance: 0.2602996266117197 },
    { g: 1, risks: 30, chance: 0.2602996266117197 },
    { g: 10, risks: 21, chance: 0.19027213177874158 },
    { g: 30, risks: 1, chance: 0.01 },
  ];
  for (const c of sharedCases) {
    const r = core.sharedElementModel(P, N, c.g);
    ok(r.independentRisks === c.risks,
       `shared ${c.g}: ${c.risks} independent risks (got ${r.independentRisks})`);
    near(r.chanceSharedCountedOnce, c.chance, 1e-15,
         `shared ${c.g}: counted-once chance matches the fixed value`);
    near(r.chanceIndependent, 0.2602996266117197, 1e-15,
         `shared ${c.g}: independent baseline remains 26.03 %`);
  }

  /* ---- Bounds ---- */
  const b = core.errorRiskBoundsEqual(P, N);
  near(b.lower, 0.01, 1e-15, "lower bound is 1 %");
  near(b.upper, 0.30, 1e-15, "upper bound is 30 %");
  const emptyBounds = core.errorRiskBoundsEqual(P, 0);
  ok(emptyBounds.lower === 0 && emptyBounds.upper === 0,
     "empty journey bounds are both 0, never -Infinity");
  const capped = core.errorRiskBoundsEqual(0.05, 30);
  ok(capped.lower === 0.05 && capped.upper === 1, "upper bound is capped at 1");
  const unequalBounds = core.errorRiskBoundsUnequal([0.005, 0.01, 0.05, 0.02]);
  near(unequalBounds.lower, 0.05, 1e-15, "unequal lower bound is the largest marginal risk");
  near(unequalBounds.upper, 0.085, 1e-15, "unequal upper bound is the capped sum");
  const unequalEmpty = core.errorRiskBoundsUnequal([]);
  ok(unequalEmpty.lower === 0 && unequalEmpty.upper === 0,
     "empty unequal-risk bounds are both 0");

  /* ---- Unequal independent risks ---- */
  near(core.chanceOfAtLeastOneErrorUnequal([0.1, 0.2]), 0.28, 1e-15,
       "unequal risks 0.1 and 0.2 give 0.28");
  near(core.chanceOfAtLeastOneErrorUnequal([0.005, 0.005, 0.005, 0.005, 0.005,
      0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01,
      0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05,
      0.02, 0.02, 0.02, 0.02, 0.02]), 0.5604476538951689, 1e-14,
      "the four-system unequal-risk example gives 56.04 %");
  near(core.allClearProbabilityUnequal([0.1, 0.2]), 0.72, 1e-15,
       "unequal all-clear is the product of clear probabilities");
  ok(core.chanceOfAtLeastOneErrorUnequal([]) === 0, "empty unequal-risk list has zero chance");
  ok(core.allClearProbabilityUnequal([]) === 1, "empty unequal-risk list is fully clear");

  /* ---- Conditional success is a separate chain-rule calculation ---- */
  near(core.completionFromConditionalSuccess([0.9, 0.8]), 0.72, 1e-15,
       "90 % then 80 % conditional success gives 72 % completion");
  ok(core.completionFromConditionalSuccess([]) === 1,
     "empty conditional-success list gives 100 % completion");
  ok(core.completionFromConditionalSuccess([0.9, 0]) === 0,
     "a zero conditional success rate gives zero completion");

  /* ---- Shared block with unequal marginal risks ---- */
  near(core.chanceSharedBlock([0.01, 0.05], []), 0.05, 1e-15,
       "a perfectly dependent block with unequal risks uses the largest risk");
  near(core.chanceSharedBlock(Array(10).fill(0.01), Array(20).fill(0.01)), 0.19027213177874158, 1e-15,
       "shared block plus 20 independent 1 % steps gives 19.03 %");
  near(core.chanceSharedBlock([], [0.1, 0.2]), 0.28, 1e-15,
       "an empty shared block reduces to independent unequal risks");

  /* ---- Inverse target reliability ---- */
  const stepTarget = core.perStepReliabilityForTarget(0.99, 30);
  near(stepTarget, 0.9996650449148677, 1e-12,
       "99 % over 30 steps needs 99.966504 % per step");
  near(Math.pow(stepTarget, 30), 0.99, 1e-12,
       "the inverse round-trips back to 99 %");
  ok(core.perStepReliabilityForTarget(0.99, 0) === null,
     "zero steps has no per-step target (explicit null, not a number)");
  ok(core.perStepReliabilityForTarget(1, 0) === null,
     "a 100 % target over zero steps also has no per-step target");
  ok(core.perStepReliabilityForTarget(1, 30) === 1,
     "a 100 % target over 30 steps needs certainty per step");
  for (const target of [0.9, 0.99, 0.999]) {
    for (const steps of [1, 30, 100]) {
      const per = core.perStepReliabilityForTarget(target, steps);
      near(Math.pow(per, steps), target, 1e-12,
           `inverse round-trip target=${target} steps=${steps}`);
    }
  }

  /* ---- Precision near zero and monotonicity (non-strict) ---- */
  const tiny = core.chanceOfAtLeastOneErrorEqual(1e-17, 30);
  near(tiny, 3e-16, 1e-28, "precision near zero keeps 3e-16 instead of rounding to 0");
  ok(core.chanceOfAtLeastOneErrorEqual(1, 0) === 0,
     "p=1 with zero steps returns 0, not NaN");
  const pSeries = [0, 1e-17, 1e-12, 0.0001, 0.01, 0.1, 0.5, 1];
  for (let i = 1; i < pSeries.length; i++) {
    ok(core.chanceOfAtLeastOneErrorEqual(pSeries[i], 30) >=
       core.chanceOfAtLeastOneErrorEqual(pSeries[i - 1], 30),
       `chance does not decrease as risk rises (${pSeries[i - 1]} -> ${pSeries[i]})`);
  }
  for (let n = 1; n <= 30; n++) {
    ok(core.chanceOfAtLeastOneErrorEqual(0.01, n) >=
       core.chanceOfAtLeastOneErrorEqual(0.01, n - 1),
       `chance does not decrease as steps rise (${n - 1} -> ${n})`);
    ok(core.sharedElementModel(0.01, 30, n).chanceSharedCountedOnce <=
       core.sharedElementModel(0.01, 30, n - 1).chanceSharedCountedOnce + 1e-15,
       `shared-element chance does not increase as sharing rises (${n - 1} -> ${n})`);
  }

  /* ---- Invalid inputs throw; nothing is coerced, clamped or rounded ---- */
  for (const bad of [-0.01, 1.01, NaN, Infinity, -Infinity, "0.5", null, undefined, {}, true]) {
    throws(() => core.assertProbability(bad, "p"), `rejects invalid probability ${String(bad)}`);
    throws(() => core.chanceOfAtLeastOneErrorEqual(bad, 30),
           `rejects invalid probability ${String(bad)} in the equal-risk function`);
  }
  for (const bad of [-1, 1.5, NaN, Infinity, "30", null, undefined, true, {}]) {
    throws(() => core.assertStepCount(bad, "n"), `rejects invalid step count ${String(bad)}`);
    throws(() => core.chanceOfAtLeastOneErrorEqual(0.01, bad),
           `rejects invalid step count ${String(bad)} in the equal-risk function`);
  }
  for (const bad of [-5, 45, 10.5, "10", null, undefined, true]) {
    throws(() => core.sharedElementModel(0.01, 30, bad),
           `shared count ${String(bad)} is rejected, not clamped or rounded`);
  }
  throws(() => core.chanceOfAtLeastOneErrorUnequal("0.1"), "unequal risks must be an array");
  throws(() => core.chanceOfAtLeastOneErrorUnequal([0.1, null]),
         "invalid entry in unequal risks throws instead of becoming zero");
  throws(() => core.completionFromConditionalSuccess([0.9, "0.8"]),
         "invalid conditional success rate throws");
  throws(() => core.errorRiskBoundsEqual(undefined, 30), "undefined probability throws");
  throws(() => core.perStepReliabilityForTarget(0.99, -1), "negative steps throw in inverse");
  throws(() => core.perStepReliabilityForTarget(1.1, 30), "invalid target throws in inverse");
}

/* ---- Both pages use the core, and one source supplies N ---- */
const simScript = (simHtml.match(/<script>([\s\S]*?)<\/script>/) || ["", ""])[1];
const indexScript = (indexHtml.match(/<script>([\s\S]*?)<\/script>/) || ["", ""])[1];
ok(/var N\s*=\s*JOURNEY_STEPS;/.test(simScript),
   "page two takes its step count from JOURNEY_STEPS");
ok(!/var N\s*=\s*30;/.test(simScript),
   "page two has no second hard-coded N");
ok(/chanceOfAtLeastOneErrorEqual\(P,/.test(indexScript),
   "page one's running example uses the shared risk function");
ok(/allClearProbabilityEqual\(P,/.test(indexScript),
   "page one's running example uses the shared clear-probability function");
ok(!/Math\.pow\(1 - P/.test(indexScript),
   "page one has no separate probability formula");
ok(!/function computeSharedElementModel|function cumulativeFailure/.test(simScript),
   "page two has no duplicate local arithmetic implementation");
ok(!/function computeSharedElementModel/.test(indexScript),
   "page one has no separate shared-element implementation");

/* ---- Displayed values across both pages still match Phase 0 ---- */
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
const pageOneShared = (indexHtml.match(/<section class="panel" aria-labelledby="h-shared"[^>]*>[\s\S]*?<\/section>/) || [""])[0];
for (const v of ["1.00", "19.03", "26.03", "30.00"]) {
  ok(pageOneShared.includes(v), `page one dependence table prints ${v} %`);
}
const pageOne = new JSDOM(indexHtml).window.document.body.textContent;
ok(/73\.97/.test(pageOne) && /26\.03/.test(pageOne),
   "page one prints the corrected 73.97 % and 26.03 % baseline");

/* The active schema still contains no withdrawn population or catch-rate code. */
ok(!/function computePopulationModel|var CATCH_RATE|var POPULATION_IMPACT|\btrueP\s*=/.test(simScript),
   "withdrawn population and catch-rate code is absent from page two");
ok(!/computePopulationModel|CATCH_RATE|POPULATION_IMPACT/.test(indexHtml),
   "withdrawn population and catch-rate identifiers are absent from page one");

console.log("=== reliability core, pure arithmetic and page agreement ===");
console.log("fixed baseline: 73.9700 % all clear, 26.0300 % at least one error");
console.log("bounds: 1.00 % to 30.00 % | shared 10+20: 19.0272 % | shared all: 1.00 %");
console.log("inverse: 99 % over 30 steps needs 99.966504 % per step");
console.log(fails === 0 ? "ALL RELIABILITY CORE ASSERTIONS PASSED" : fails + " FAILURES:");
[...msgs].forEach(m => console.log("  -", m));
if (fails) process.exitCode = 1;
