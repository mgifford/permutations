import fs from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";

/* Phase 2 checks for conditional risk, overlap, shared causes and multiple
   functional needs. The arithmetic is deterministic: no random draws. */

let fails = 0;
const msgs = new Set();
function ok(cond, msg) { if (!cond) { fails++; msgs.add(msg); } }
function near(actual, expected, tolerance, msg) {
  ok(Number.isFinite(actual) && Math.abs(actual - expected) <= tolerance,
     `${msg} (expected ${expected}, got ${actual})`);
}
function throws(fn, msg) {
  let threw = false;
  try { fn(); } catch (e) { threw = true; }
  ok(threw, msg);
}

const root = path.resolve(import.meta.dirname, "..");
const simHtml = fs.readFileSync(path.join(root, "cumulative-accessibility-risk-simulator.html"), "utf8");
const scriptSrc = new JSDOM(simHtml).window.document.querySelector("script").textContent;
const dom = new JSDOM(simHtml, { runScripts: "outside-only", pretendToBeVisual: true });
const { window } = dom;
const doc = window.document;
const runnable = scriptSrc.replace(
  /if \(document\.readyState === "loading"\) \{[\s\S]*?\}\s*else \{\s*boot\(\);\s*\}/,
  "boot();"
);
try {
  new window.Function(runnable).call(window);
} catch (e) {
  fails++;
  msgs.add("page-two script threw: " + e.message);
}
const h = window.__phase2;
ok(!!h, "page two exposes the Phase 2 harness hooks");
if (h) {
  const N = 30;
  const population = 1000;
  const affectedPerStep = 10;

  /* ---- 1. Distinct people behind the same step-level marginal ---- */
  const identical = h.affectedPeopleModel("identical", population, N, affectedPerStep);
  ok(identical.stepEncounters === 300, "identical sets have 300 step encounters");
  ok(identical.distinctPeople === 10, "identical sets involve 10 distinct people");
  ok(identical.countKind === "constructed", "identical sets are a constructed count");
  const disjoint = h.affectedPeopleModel("disjoint", population, N, affectedPerStep);
  ok(disjoint.stepEncounters === 300, "disjoint sets have 300 step encounters");
  ok(disjoint.distinctPeople === 300, "disjoint sets involve 300 distinct people");
  ok(disjoint.countKind === "constructed", "disjoint sets are a constructed count");
  const independent = h.affectedPeopleModel("independent", population, N, affectedPerStep);
  ok(independent.stepEncounters === 300, "independent model has 300 expected step encounters");
  near(independent.distinctPeople, 260.2996266117198, 1e-9,
       "independent 1 % draws give about 260.3 expected distinct people");
  near(independent.shareOfPopulation, 0.2602996266117198, 1e-12,
       "independent share is 26.03 %");
  ok(independent.countKind === "expected", "independent model is labelled expected");
  ok(h.affectedPeopleModel("identical", population, 0, affectedPerStep).distinctPeople === 0,
     "zero steps affect zero people");
  ok(h.affectedPeopleModel("independent", population, N, 0).distinctPeople === 0,
     "zero affected per step affects zero people");
  ok(h.affectedPeopleModel("disjoint", 20, 30, 10).distinctPeople === 20,
     "disjoint sets cannot exceed the population");
  ok(h.affectedPeopleModel("independent", population, N, population).distinctPeople === population,
     "a certain per-step event affects everyone in the independent model");
  throws(() => h.affectedPeopleModel("intermediate", population, N, affectedPerStep),
         "unknown overlap mode is rejected");
  throws(() => h.affectedPeopleModel("identical", 0, N, affectedPerStep),
         "zero population is rejected");
  throws(() => h.affectedPeopleModel("identical", population, N, 1001),
         "more affected people than the population is rejected");
  throws(() => h.affectedPeopleModel("identical", population, -1, affectedPerStep),
         "negative steps are rejected");
  throws(() => h.affectedPeopleModel("identical", population, 30.5, affectedPerStep),
         "fractional steps are rejected");

  /* ---- 2. Conditional completion by stage ---- */
  const conditional = h.conditionalCompletionStages(1000, [0.9, 0.8]);
  ok(conditional.stages.length === 2, "two conditional stages are returned");
  ok(conditional.stages[0].entrants === 1000, "stage 1 has 1,000 entrants");
  ok(conditional.stages[0].successes === 900, "stage 1 has 900 expected successes");
  ok(conditional.stages[1].entrants === 900, "stage 2 has 900 entrants");
  ok(conditional.stages[1].successes === 720, "stage 2 has 720 expected successes");
  near(conditional.overallCompletionRate, 0.72, 1e-12,
       "90 % then 80 % conditional success gives 72 % completion");
  ok(conditional.stages[0].successRateAmongEntrants === 0.9,
     "stage 1 rate applies to entrants");
  ok(conditional.stages[1].successRateAmongEntrants === 0.8,
     "stage 2 rate applies only to people who reached stage 2");
  const zeroStart = h.conditionalCompletionStages(0, [0.9, 0.8]);
  ok(zeroStart.stages[0].entrants === 0 && zeroStart.stages[0].successes === 0,
     "zero initial entrants produce zero successes");
  ok(zeroStart.stages[0].successRateAmongEntrants === null,
     "zero entrants make the stage rate undefined (null)");
  ok(zeroStart.overallCompletionRate === null,
     "zero initial entrants make overall completion undefined (null)");
  const zeroAfterFirst = h.conditionalCompletionStages(1000, [0, 0.8]);
  ok(zeroAfterFirst.stages[0].successes === 0, "a zero first-stage rate leaves no successes");
  ok(zeroAfterFirst.stages[1].entrants === 0, "stage 2 has zero entrants after no successes");
  ok(zeroAfterFirst.stages[1].successRateAmongEntrants === null,
     "stage 2 rate is undefined with zero entrants");
  ok(zeroAfterFirst.overallCompletionRate === 0,
     "overall completion is 0 when 1,000 entrants and no successes");
  ok(h.conditionalCompletionStages(1000, []).overallCompletionRate === 1,
     "no stages means all entrants complete");
  throws(() => h.conditionalCompletionStages(-1, [0.9]), "negative entrants are rejected");
  throws(() => h.conditionalCompletionStages(10.5, [0.9]), "fractional entrants are rejected");
  throws(() => h.conditionalCompletionStages(1000, [1.2]), "conditional rate above 1 is rejected");
  throws(() => h.conditionalCompletionStages(1000, [0.9, "0.8"]),
         "string conditional rate is rejected");

  /* ---- 3. Shared causes and repeat exposure ---- */
  ok(h.affectedPeopleModel("identical", population, N, affectedPerStep).distinctPeople ===
     h.affectedPeopleModel("identical", population, 1, affectedPerStep).distinctPeople,
     "one shared cause repeated becomes no more distinct people");
  ok(h.affectedPeopleModel("disjoint", population, N, affectedPerStep).distinctPeople !==
     h.affectedPeopleModel("identical", population, N, affectedPerStep).distinctPeople,
     "shared cause and disjoint sets differ in distinct people");
  const dependencyText = doc.getElementById("h-conditional").parentElement.textContent;
  ok(/perfect dependence/i.test(dependencyText), "perfect dependence is named");
  ok(/independen/i.test(dependencyText), "independence is named");
  ok(/intermediate dependence assumptions are not estimated/i.test(dependencyText),
     "intermediate dependence is explicitly not estimated");
  ok(/shared cause is not repeat exposure/i.test(dependencyText),
     "shared cause and repeat exposure are separated");
  ok(/Exposure assumes every step can be evaluated/i.test(dependencyText),
     "the exposure assumption is stated");

  /* ---- 4. Overlapping cohort fixture and membership counts ---- */
  const summary = h.cohortMembershipSummary(h.cohort, h.needKeys);
  ok(summary.totalPeople === 11, "cohort total counts 11 people once");
  ok(summary.peopleWithAnyNeed === 10, "10 people have at least one functional need");
  ok(summary.peopleWithoutAnyNeed === 1, "1 person has no recorded functional need");
  ok(summary.memberships.vision === 4, "vision membership count is 4");
  ok(summary.memberships.hearing === 3, "hearing membership count is 3");
  ok(summary.memberships.motor === 3, "motor membership count is 3");
  ok(summary.memberships.cognition === 5, "cognition membership count is 5");
  ok(summary.membershipTotal === 15,
     "membership total is 15, not the total number of people");
  ok(summary.membershipTotal > summary.totalPeople,
     "subgroup memberships can exceed the number of people");
  for (const person of h.cohort) {
    ok(typeof person.id === "string" && Array.isArray(person.needs) &&
       Object.prototype.hasOwnProperty.call(person, "diagnosis") &&
       Object.prototype.hasOwnProperty.call(person, "inputMethod") &&
       Object.prototype.hasOwnProperty.call(person, "technology") &&
       Object.prototype.hasOwnProperty.call(person, "environment"),
       `cohort person ${person.id} keeps needs separate from diagnosis, input, technology and environment`);
    ok(typeof person.diagnosis === "string" && person.diagnosis === "not recorded",
       `cohort person ${person.id} diagnosis is not used to derive needs`);
  }
  ok(h.cohort.some(p => p.needs.length > 1),
     "the fixture includes people with more than one functional need");
  const small = h.cohortMembershipSummary([
    { id: "A", needs: ["vision", "hearing"], diagnosis: "ignored", inputMethod: "keyboard", technology: "x", environment: "y" },
    { id: "B", needs: ["vision"], diagnosis: "ignored", inputMethod: "touch", technology: "x", environment: "y" },
    { id: "C", needs: [], diagnosis: "ignored", inputMethod: "voice", technology: "x", environment: "y" },
  ], ["vision", "hearing"]);
  ok(small.totalPeople === 3, "small fixture counts each person once");
  ok(small.peopleWithAnyNeed === 2, "small fixture counts people with any need");
  ok(small.memberships.vision === 2 && small.memberships.hearing === 1,
     "small fixture counts multiple subgroup memberships");
  ok(small.membershipTotal === 3, "small fixture membership total is 3");
  throws(() => h.cohortMembershipSummary("not an array", ["vision"]),
         "non-array cohort is rejected");
  throws(() => h.cohortMembershipSummary([{ id: "A", needs: ["vision"] }, { id: "A", needs: ["hearing"] }], ["vision", "hearing"]),
         "duplicate person id is rejected");
  throws(() => h.cohortMembershipSummary([{ id: "A", needs: ["vision", "vision"] }], ["vision"]),
         "duplicate need on one person is rejected");
  throws(() => h.cohortMembershipSummary([{ id: "A", needs: ["unknown"] }], ["vision"]),
         "unknown need is rejected");
  throws(() => h.cohortMembershipSummary([{ id: "A", needs: ["vision"] }], ["vision", "vision"]),
         "duplicate need key is rejected");

  /* ---- 5. Rendered controls and tables ---- */
  const overlap = doc.getElementById("overlapModel");
  const overlapOut = doc.getElementById("overlapOutput");
  ok(!!overlap && !!overlapOut, "overlap select and output are rendered");
  ok(!!doc.querySelector('label[for="overlapModel"]'), "overlap select has a visible label");
  ok(overlap && overlap.tagName === "SELECT", "overlap control is a native select");
  ok(overlapOut && /260\.3/.test(overlapOut.textContent) && /expected/i.test(overlapOut.textContent),
     "default overlap reading shows the 260.3 expected count");
  if (overlap) {
    overlap.value = "identical";
    overlap.dispatchEvent(new window.Event("change"));
    ok(/10 distinct people/.test(overlapOut.textContent) && /constructed/i.test(overlapOut.textContent),
       "identical selection updates the plain-language output");
    overlap.value = "disjoint";
    overlap.dispatchEvent(new window.Event("change"));
    ok(/300 distinct people/.test(overlapOut.textContent) && /constructed/i.test(overlapOut.textContent),
       "disjoint selection updates the plain-language output");
    overlap.value = "independent";
    overlap.dispatchEvent(new window.Event("change"));
    ok(/260\.3 distinct people/.test(overlapOut.textContent),
       "independent selection restores the expected reading");
  }
  const conditionalBody = doc.getElementById("conditionalBody");
  const conditionalSummary = doc.getElementById("conditionalSummary");
  ok(conditionalBody && conditionalBody.querySelectorAll("tr").length === 2,
     "conditional table has two stage rows");
  ok(/1,000/.test(conditionalBody.textContent) && /900/.test(conditionalBody.textContent) &&
     /720/.test(conditionalBody.textContent),
     "conditional table shows entrants and successes at each stage");
  ok(/72\.0/.test(conditionalSummary.textContent), "conditional summary shows 72.0 % overall");
  const condInitial = doc.getElementById("condInitial");
  const condRate1 = doc.getElementById("condRate1");
  const condRate2 = doc.getElementById("condRate2");
  ok(condInitial && condRate1 && condRate2, "conditional inputs are rendered");
  ok(!!doc.querySelector('label[for="condInitial"]') &&
     !!doc.querySelector('label[for="condRate1"]') &&
     !!doc.querySelector('label[for="condRate2"]'),
     "conditional inputs each have a visible label");
  ok(condInitial && condInitial.tagName === "INPUT" && condInitial.type === "number",
     "conditional entrant control is a native number input");
  if (condInitial && condRate1 && condRate2) {
    condInitial.value = "0";
    condInitial.dispatchEvent(new window.Event("input"));
    ok(/Not calculable/.test(conditionalBody.textContent),
       "zero entrants show that a rate cannot be calculated, not 0 %");
    ok(/No completion rate can be calculated because nobody entered stage 1/i.test(conditionalSummary.textContent),
       "zero entrants make overall completion not calculable");
    condInitial.value = "1000";
    condRate1.value = "0";
    condRate2.value = "80";
    condRate1.dispatchEvent(new window.Event("input"));
    const rows = conditionalBody.querySelectorAll("tr");
    ok(rows.length === 2 && /Not calculable/.test(rows[1].textContent),
       "a stage reached by zero people shows that a rate cannot be calculated");
    ok(/0\.0/.test(conditionalSummary.textContent),
       "1000 entrants and no successes give 0.0 % overall");
    condInitial.value = "-1";
    condInitial.dispatchEvent(new window.Event("input"));
    ok(condInitial.getAttribute("aria-invalid") === "true",
       "invalid entrants are marked aria-invalid");
    ok(/whole number/.test(doc.getElementById("conditionalError").textContent),
       "invalid input gives a plain-language error");
    const reset = doc.getElementById("condReset");
    if (reset) reset.click();
    ok(condInitial.value === "1000" && condRate1.value === "90" && condRate2.value === "80",
       "reset restores the worked example values");
    ok(/72\.0/.test(conditionalSummary.textContent),
       "reset restores the 72.0 % summary");
  }
  const cohortTable = doc.getElementById("cohortTable");
  ok(cohortTable && cohortTable.querySelectorAll("tbody tr").length === 11,
     "cohort fixture table renders 11 people");
  const membershipBody = doc.getElementById("cohortMembershipBody");
  ok(membershipBody && membershipBody.querySelectorAll("tr").length === 8,
     "cohort membership table has the expected rows");
  const membershipText = membershipBody ? membershipBody.textContent.replace(/\s+/g, " ") : "";
  ok(/Total synthetic people/.test(membershipText) && /Total functional-need memberships/.test(membershipText),
     "membership table names the total and membership total");
  ok(/15/.test(membershipText), "membership table shows the hand-computed total of 15 memberships");
  const sectionText = doc.getElementById("h-conditional").parentElement.textContent.replace(/\s+/g, " ");
  ok(/expected/i.test(sectionText) && /constructed/i.test(sectionText) &&
     /hand-counted fixture/i.test(sectionText) && /simulated sample is reported/i.test(sectionText),
     "the page distinguishes expected, constructed, observed and simulated counts");
  ok(/Do not infer a population from these marginals alone/i.test(sectionText),
     "the page refuses population inference from marginals alone");
  for (const id of ["distinctPeopleTable", "conditionalTable", "cohortTable", "cohortMembershipTable"]) {
    const table = doc.getElementById(id);
    ok(!!table && !!table.querySelector("caption") && table.querySelectorAll("th[scope]").length > 0,
       `${id} has a caption and header scopes`);
  }
}

console.log("=== Phase 2 conditional risk, overlap and overlapping needs ===");
console.log("1,000 people / 30 steps / 10 per step: 10 identical, 300 disjoint, 260.3 expected independent");
console.log("conditional completion: 90 % then 80 % = 72 % | cohort fixture: 11 people, 15 memberships");
console.log(fails === 0 ? "ALL PHASE 2 ASSERTIONS PASSED" : fails + " FAILURES:");
[...msgs].forEach(m => console.log("  -", m));
if (fails) process.exitCode = 1;
