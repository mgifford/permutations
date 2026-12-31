import fs from "node:fs";
import path from "node:path";

/* Phase 5 deterministic fixture checks.
   Validates the pinned Goose snapshot, the seven protocol conditions and the
   illustrative predictions. It does not run participant research and does not
   claim that any human outcome has been observed. */

let fails = 0;
const msgs = new Set();
function ok(cond, msg) { if (!cond) { fails++; msgs.add(msg); } }
function close(a, b, tolerance = 0.00005) {
  return typeof a === "number" && typeof b === "number" && Math.abs(a - b) <= tolerance;
}

const root = path.resolve(import.meta.dirname, "..");
const read = rel => fs.readFileSync(path.join(root, rel), "utf8");
const snapshot = JSON.parse(read("docs/research/goose-phase5-snapshot.json"));
const conditions = JSON.parse(read("docs/research/goose-conditions.json"));
const simHtml = read("cumulative-accessibility-risk-simulator.html");
const coreBlock = (simHtml.match(/\/\* === RELIABILITY CORE START ===[\s\S]*?\/\* === RELIABILITY CORE END === \*\//) || [""])[0];
const core = new Function(coreBlock + "\nreturn { chanceOfAtLeastOneErrorEqual };")();

const expectedConditionIds = [
  "GOOSE-COND-BASELINE",
  "GOOSE-COND-ONE-BLOCKER",
  "GOOSE-COND-FIVE-RECOVERABLE",
  "GOOSE-COND-ONE-REPEATED-FIVE",
  "GOOSE-COND-FIVE-DISTINCT",
  "GOOSE-COND-ACCESSIBLE-ALTERNATIVE",
  "GOOSE-COND-SHORTENED"
];

/* ---- 1. Pinned fixture snapshot ---- */
ok(snapshot.schemaVersion === "permutations-goose-snapshot/1",
   "snapshot schema version is explicit");
ok(/^[a-f0-9]{40}$/.test(snapshot.source.commit),
   "snapshot pins a full Goose commit");
ok(snapshot.source.licence === "MIT", "snapshot records the Goose MIT licence");
ok(snapshot.journey.id === "JRN-001",
   "snapshot contains the goose reporting journey");
ok(snapshot.journey.steps.length === 6,
   "JRN-001 has six stable steps");
ok(snapshot.journey.steps.every(s => /^JRN-001-S0[1-6]$/.test(s.id)),
   "JRN-001 step IDs follow the stable JRN-001-Snn pattern");

const refs = [];
snapshot.journey.steps.forEach(step => {
  step.defectRefs.forEach(ref => { if (!refs.includes(ref)) refs.push(ref); });
});
ok(refs.length === 19, `JRN-001 references 19 unique declared defects (got ${refs.length})`);
ok(snapshot.referencedDefects.length === refs.length,
   "the snapshot carries one record for each referenced defect");
ok(refs.every(ref => snapshot.referencedDefects.some(d => d.id === ref)),
   "every JRN-001 defect reference resolves in the snapshot");
ok(refs.includes("geese-tabindex"),
   "the known keyboard blocker geese-tabindex is present");
ok(snapshot.scenarios.some(s => s.id === "SCN-BASELINE-CHROMIUM-001"),
   "the baseline scenario is snapshotted");
const keyboardScenario = snapshot.scenarios.find(s => s.id === "SCN-KEYBOARD-GOOSE-001");
ok(keyboardScenario && keyboardScenario.conditions.input === "keyboard-only",
   "the goose keyboard scenario records keyboard-only input");

/* ---- 2. Seven controlled conditions ---- */
ok(conditions.schemaVersion === "permutations-goose-conditions/1",
   "conditions schema version is explicit");
ok(conditions.sourceFixture.commit === snapshot.source.commit,
   "conditions and snapshot pin the same Goose commit");
ok(conditions.conditions.length === 7,
   `seven comparable conditions are specified (got ${conditions.conditions.length})`);
ok(conditions.conditions.map(c => c.id).sort().join(",") === expectedConditionIds.slice().sort().join(","),
   "the seven required conditions have stable IDs");
ok(conditions.conditions.every(c => !Object.prototype.hasOwnProperty.call(c, "observed")),
   "no human outcome has been invented in the condition table");

const byId = Object.fromEntries(conditions.conditions.map(c => [c.id, c]));
ok(byId["GOOSE-COND-BASELINE"].expected.barrierEncounters === 0,
   "the baseline condition expects no barrier encounters");
ok(byId["GOOSE-COND-ONE-BLOCKER"].expected.blockedByCondition === true,
   "the one-blocker condition expects the route to stop");
ok(byId["GOOSE-COND-ONE-BLOCKER"].expected.uniqueDefects === 1,
   "the one-blocker condition has one unique defect");
ok(byId["GOOSE-COND-FIVE-RECOVERABLE"].expected.uniqueDefects === 5 &&
   byId["GOOSE-COND-FIVE-RECOVERABLE"].barrierIds.length === 5,
   "the five-recoverable condition names five distinct barriers");
ok(byId["GOOSE-COND-ONE-REPEATED-FIVE"].expected.barrierEncounters === 5 &&
   byId["GOOSE-COND-ONE-REPEATED-FIVE"].expected.uniqueDefects === 1 &&
   byId["GOOSE-COND-ONE-REPEATED-FIVE"].expected.repeatedEncounters === 5,
   "the repeated condition has five encounters but one unique defect");
ok(byId["GOOSE-COND-FIVE-DISTINCT"].expected.barrierEncounters === 5 &&
   byId["GOOSE-COND-FIVE-DISTINCT"].expected.uniqueDefects === 5,
   "the five-distinct condition has five encounters and five unique defects");
ok(byId["GOOSE-COND-ACCESSIBLE-ALTERNATIVE"].expected.blockedByCondition === false,
   "the accessible-alternative condition does not expect the barrier to block");
ok(byId["GOOSE-COND-SHORTENED"].routeSteps === 3,
   "the shortened route condition uses three specified steps");

conditions.conditions.forEach(c => {
  const e = c.expected;
  ok(e.barrierEncounters === 0 || c.barrierIds.length > 0,
     `${c.id} names at least one barrier ID`);
  ok(e.illustrativeExtraSeconds === e.barrierEncounters * 20,
     `${c.id} illustrative time uses 20 seconds per encounter consistently`);
  const expectedChance = core.chanceOfAtLeastOneErrorEqual(0.01, c.routeSteps);
  ok(close(e.fixedChanceAtLeastOneError, expectedChance),
     `${c.id} fixed chance matches 1 - 0.99^${c.routeSteps}`);
  ok(typeof c.fixtureStatus === "string" && c.fixtureStatus.length > 0,
     `${c.id} records its fixture availability status`);
  ok(Array.isArray(c.availableFixtureIds) && c.availableFixtureIds.length > 0,
     `${c.id} links the available fixture references`);
  ok(typeof c.missingFixtureWork === "string" && c.missingFixtureWork.length > 20,
     `${c.id} states the missing fixture work`);
});

ok(close(core.chanceOfAtLeastOneErrorEqual(0.01, 6) * 100, 5.85, 0.01),
   "the six-step illustrative chance is about 5.85%");
ok(close(core.chanceOfAtLeastOneErrorEqual(0.01, 3) * 100, 2.97, 0.01),
   "the shortened three-step illustrative chance is about 2.97%");

const missing = conditions.conditions.filter(c => c.fixtureStatus.startsWith("missing"));
ok(missing.length >= 4,
   `at least four conditions are honestly marked as missing controlled fixtures (got ${missing.length})`);
ok(conditions.conditions.some(c => c.fixtureStatus === "partial-existing-barrier"),
   "the one-blocker condition is marked partial rather than isolated");
ok(conditions.conditions.some(c => c.fixtureStatus === "contested-not-reproduced"),
   "the accessible-alternative claim is marked contested rather than proven");

console.log("=== Phase 5 Goose fixture and condition checks ===");
console.log(`pinned Goose commit: ${snapshot.source.commit.slice(0, 12)} | JRN-001: 6 steps, ${refs.length} declared defects`);
console.log("seven conditions | six-step independent illustration: 5.85% | three-step: 2.97%");
console.log("observed human outcomes: none recorded");
console.log(fails === 0 ? "ALL PHASE 5 FIXTURE ASSERTIONS PASSED" : fails + " FAILURES:");
[...msgs].forEach(m => console.log("  -", m));
if (fails) process.exitCode = 1;
