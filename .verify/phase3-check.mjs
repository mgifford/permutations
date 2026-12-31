import fs from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";

/* Phase 3 checks: separate impact, recovery, effort and outcome; terminate
   histories correctly; keep task completion separate from confirmation; and
   allow illustrative fatigue/capacity costs to be disabled. */

let fails = 0;
const msgs = new Set();
function ok(cond, msg) { if (!cond) { fails++; msgs.add(msg); } }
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
const h = window.__phase3;
ok(!!h, "page two exposes the Phase 3 harness hooks");

if (h) {
  const byId = id => h.scenarios.find(s => s.id === id);
  const repeated = byId("repeated");
  const blocked = byId("blocked");
  const retry = byId("retry");
  const equalLow = byId("equal-low");
  const equalHigh = byId("equal-high");
  const alternative = byId("alternative");
  const voluntary = byId("voluntary");
  const assisted = byId("assisted");
  const unknown = byId("unknown");

  /* ---- 1. Encounter fields and totals ---- */
  const repeatedTotals = h.summariseEncounters(repeated.records);
  ok(repeatedTotals.encounterCount === 30, "repeated defect has 30 encounters");
  ok(repeatedTotals.uniqueDefects === 1, "repeated defect has one unique defect");
  ok(repeatedTotals.totalTimeSeconds === 600, "30 encounters at 20 seconds total 600 seconds");
  ok(repeatedTotals.recoveryAttempts === 30, "each repeated encounter records a recovery attempt");
  ok(repeatedTotals.impacts.effort === 30, "all repeated impacts are recorded as effort");
  ok(repeatedTotals.outcomes.recovered === 30, "all repeated outcomes are recorded as recovered");
  ok(repeated.records.every(r => r.defectId === "D-01" &&
     typeof r.encounter === "number" && typeof r.step === "number" &&
     typeof r.functionalRequirement === "string" && r.functionalRequirement.length > 0 &&
     typeof r.recoveryAttempt === "string" && typeof r.outcome === "string" &&
     typeof r.timeSeconds === "number"), "every encounter records ID, encounter, step, requirement, impact, recovery, outcome and time separately");
  ok(repeated.outcome === "independent" && repeated.taskCompleted === true &&
     repeated.confirmationReceived === true && repeated.assistanceEvents === 0,
     "the repeated defect completes independently with no forced failure");

  const blockedTotals = h.summariseEncounters(blocked.records);
  ok(blockedTotals.encounterCount === 8, "blocked example counts 8 encounters");
  ok(blocked.records.length === 8 && blocked.taskSteps === 10,
     "blocked example has 10 task steps but records only 8");
  ok(!blocked.records.some(r => r.step > 8), "later steps after termination are not counted");
  ok(blockedTotals.uniqueDefects === 2, "blocked example counts two unique defects");
  ok(blockedTotals.totalTimeSeconds === 20, "blocked example records 20 seconds");
  ok(blockedTotals.defectsWithNoEffect === 1,
     "a real defect can be recorded with no effect in this context");
  ok(blocked.records[0].defectId === "D-07" && blocked.records[0].impact === "none" &&
     blocked.records[0].outcome === "no effect",
     "the no-effect defect keeps its defect ID, impact and outcome separate");
  ok(blockedTotals.impacts.blocked === 1, "the blocker impact is recorded once");

  const retryTotals = h.summariseEncounters(retry.records);
  ok(retryTotals.encounterCount === 7 && retry.taskSteps === 6,
     "retry example has 7 encounters across 6 task steps");
  ok(retry.records.filter(r => r.step === 4).length === 2,
     "a retry creates two encounters at the same step");
  ok(retryTotals.recoveryAttempts === 2, "the retry example records two recovery attempts");
  ok(retryTotals.totalTimeSeconds === 40, "the retry example records 40 seconds");
  ok(retryTotals.uniqueDefects === 1, "the retry example has one unique defect");

  const alternativeTotals = h.summariseEncounters(alternative.records);
  ok(alternativeTotals.impacts.barrier === 1 && alternativeTotals.recoveryAttempts === 1,
     "the accessible alternative records a barrier and a recovery attempt");
  ok(alternativeTotals.totalTimeSeconds === 15 && alternative.outcome === "independent",
     "the accessible alternative completes independently in 15 recorded seconds");

  const voluntaryTotals = h.summariseEncounters(voluntary.records);
  ok(voluntaryTotals.encounterCount === 7 && voluntaryTotals.recoveryAttempts === 0,
     "voluntary stopping is not counted as a recovery attempt");
  ok(voluntary.outcome === "voluntary" && voluntary.taskCompleted === false,
     "voluntary abandonment is separate from being blocked");
  ok(voluntaryTotals.totalTimeSeconds === 20, "voluntary stop records its 20 seconds");

  const assistedTotals = h.summariseEncounters(assisted.records);
  ok(assisted.outcome === "assisted" && assisted.assistanceEvents === 1,
     "assisted completion records the assistance event");
  ok(assistedTotals.totalTimeSeconds === 60, "assisted completion records 60 seconds");

  const unknownTotals = h.summariseEncounters(unknown.records);
  ok(unknownTotals.encounterCount === 3 && unknownTotals.uniqueDefects === 0,
     "unknown outcome records only the three observed encounters");
  ok(unknown.outcome === "unknown" && unknown.taskCompleted === null &&
     unknown.confirmationReceived === null, "unknown outcome does not become false or zero");

  const lowTotals = h.summariseEncounters(equalLow.records);
  const highTotals = h.summariseEncounters(equalHigh.records);
  ok(equalLow.outcome === equalHigh.outcome && equalLow.taskCompleted === equalHigh.taskCompleted,
     "the two equal-completion users share completion and task completion");
  ok(lowTotals.totalTimeSeconds === 0 && highTotals.totalTimeSeconds === 420,
     "the two equal-completion users differ in recorded time");
  ok(lowTotals.recoveryAttempts === 0 && highTotals.recoveryAttempts === 6,
     "the two equal-completion users differ in recovery attempts");
  ok(lowTotals.uniqueDefects === 0 && highTotals.uniqueDefects === 1,
     "the equal-completion users differ in unique defects");
  ok(equalHigh.taskCompleted === true && equalHigh.confirmationReceived === false,
     "task completion and confirmation are separate fields");

  /* ---- 2. Outcome categories, confirmation and privacy ---- */
  const outcomes = h.summariseOutcomes(h.scenarios);
  ok(outcomes.totalPeople === 9, "outcome summary totals 9 synthetic people");
  ok(outcomes.outcomeCounts.independent === 5, "five independent completions are counted separately");
  ok(outcomes.outcomeCounts.assisted === 1, "assisted completion is counted separately");
  ok(outcomes.outcomeCounts.blocked === 1, "blocked is counted separately");
  ok(outcomes.outcomeCounts.voluntary === 1, "voluntary abandonment is counted separately");
  ok(outcomes.outcomeCounts.unknown === 1, "unknown is counted separately");
  ok(outcomes.taskCompletedCount === 6, "task completions are counted separately from outcome categories");
  ok(outcomes.confirmationReceivedCount === 5, "confirmations received are counted separately from task completion");
  ok(outcomes.privacyConsequenceIds.length === 2,
     "privacy consequences are recorded separately for two synthetic cases");
  ok(outcomes.privacyConsequenceIds.indexOf("assisted") !== -1 &&
     outcomes.privacyConsequenceIds.indexOf("equal-high") !== -1,
     "the recorded privacy consequences identify the right synthetic cases");
  ok(outcomes.assistanceEvents === 1, "assistance events are summed separately");

  /* ---- 3. Validation rejects malformed records ---- */
  throws(() => h.summariseEncounters("not an array"), "non-array encounters are rejected");
  throws(() => h.summariseEncounters([{}]), "missing encounter fields are rejected");
  throws(() => h.summariseEncounters([{ defectId: "D", encounter: 1, step: 1,
    functionalRequirement: "FR", impact: "unknown", recoveryAttempt: "none",
    outcome: "continues", timeSeconds: 0 }]), "unknown impact values are rejected");
  throws(() => h.summariseEncounters([{ defectId: "D", encounter: 1, step: 1,
    functionalRequirement: "FR", impact: "none", recoveryAttempt: "none",
    outcome: "continues", timeSeconds: -1 }]), "negative time is rejected");
  throws(() => h.summariseEncounters([{ defectId: "D", encounter: 1, step: 1,
    functionalRequirement: "FR", impact: "none", recoveryAttempt: "none",
    outcome: "continues", timeSeconds: 0 }].concat([{ defectId: "D", encounter: 1, step: 2,
    functionalRequirement: "FR", impact: "none", recoveryAttempt: "none",
    outcome: "continues", timeSeconds: 0 }])), "duplicate encounter numbers are rejected");
  throws(() => h.summariseEncounters([{ defectId: "D", encounter: 1, step: 1,
    functionalRequirement: "", impact: "none", recoveryAttempt: "none",
    outcome: "continues", timeSeconds: 0 }]), "empty functional requirement is rejected");
  throws(() => h.summariseOutcomes("not an array"), "non-array people outcomes are rejected");
  throws(() => h.summariseOutcomes([{ id: "A", outcome: "independent", taskCompleted: true,
    confirmationReceived: true, privacyConsequence: null, assistanceEvents: 0 },
    { id: "A", outcome: "blocked", taskCompleted: false, confirmationReceived: false,
      privacyConsequence: null, assistanceEvents: 0 }]), "duplicate person IDs are rejected");
  throws(() => h.summariseOutcomes([{ id: "A", outcome: "finished", taskCompleted: true,
    confirmationReceived: true, privacyConsequence: null, assistanceEvents: 0 }]),
    "unknown outcome category is rejected");
  throws(() => h.summariseOutcomes([{ id: "A", outcome: "independent", taskCompleted: "yes",
    confirmationReceived: true, privacyConsequence: null, assistanceEvents: 0 }]),
    "non-boolean task completion is rejected");
  throws(() => h.summariseOutcomes([{ id: "A", outcome: "independent", taskCompleted: true,
    confirmationReceived: true, privacyConsequence: "", assistanceEvents: 0 }]),
    "empty privacy consequence is rejected");
  throws(() => h.summariseOutcomes([{ id: "A", outcome: "independent", taskCompleted: true,
    confirmationReceived: true, privacyConsequence: null, assistanceEvents: -1 }]),
    "negative assistance events are rejected");

  /* ---- 4. Rendered outcome, effort and history tables ---- */
  const outcomeBody = doc.getElementById("phase3OutcomeBody");
  const effortBody = doc.getElementById("phase3EffortBody");
  ok(outcomeBody && outcomeBody.querySelectorAll("tr").length === 9,
     "outcome table renders all nine synthetic examples");
  ok(effortBody && effortBody.querySelectorAll("tr").length === 9,
     "effort table renders all nine synthetic examples");
  const outcomeText = outcomeBody ? outcomeBody.textContent.replace(/\s+/g, " ") : "";
  for (const label of ["Independent completion", "Assisted completion", "Blocked",
    "Voluntary abandonment", "Unknown"]) {
    ok(outcomeText.includes(label), `outcome table includes ${label}`);
  }
  ok(/420/.test(effortBody.textContent) && /600/.test(effortBody.textContent),
     "effort table shows the equal-completion difference and the repeated-defect 600 seconds");
  const outcomeSummary = doc.getElementById("phase3OutcomeSummary");
  ok(outcomeSummary && /5 independent/.test(outcomeSummary.textContent) &&
     /1 assisted/.test(outcomeSummary.textContent) &&
     /1 blocked/.test(outcomeSummary.textContent) &&
     /1 voluntary abandonment/.test(outcomeSummary.textContent) &&
     /1 unknown/.test(outcomeSummary.textContent),
     "outcome summary reports every outcome category separately");
  ok(outcomeSummary && /6 task completions/.test(outcomeSummary.textContent) &&
     /5 confirmations received/.test(outcomeSummary.textContent),
     "outcome summary distinguishes task completion from confirmation");

  const scenario = doc.getElementById("phase3Scenario");
  const historyBody = doc.getElementById("phase3HistoryBody");
  const totals = doc.getElementById("phase3Totals");
  const scenarioSummary = doc.getElementById("phase3ScenarioSummary");
  ok(scenario && scenario.tagName === "SELECT", "Phase 3 scenario control is a native select");
  ok(!!doc.querySelector('label[for="phase3Scenario"]'), "scenario select has a visible label");
  ok(historyBody && historyBody.querySelectorAll("tr").length === 8,
     "default blocked history shows 8 rows");
  ok(historyBody && /D-07/.test(historyBody.textContent) &&
     /no effect/.test(historyBody.textContent),
     "the history shows the no-effect defect separately");
  ok(historyBody && /D-02/.test(historyBody.textContent) &&
     /blocked/.test(historyBody.textContent),
     "the history shows the stopping blocker");
  ok(totals && /8 encounters counted/.test(totals.textContent) &&
     /Later steps after termination are not counted/.test(totals.textContent),
     "default totals record the stopped history and state that later steps are excluded");
  ok(totals && totals.getAttribute("role") === "status",
     "history totals are announced through a status region");
  ok(scenarioSummary && scenarioSummary.getAttribute("role") === "status",
     "scenario outcome summary is announced through a status region");
  const reset = doc.getElementById("phase3Reset");
  ok(reset && reset.tagName === "BUTTON" && reset.type === "button",
     "Phase 3 reset is a native button");

  if (scenario) {
    scenario.value = "repeated";
    scenario.dispatchEvent(new window.Event("change"));
    ok(historyBody.querySelectorAll("tr").length === 30,
       "selecting the repeated defect renders all 30 encounters");
    ok(/600 seconds/.test(totals.textContent) && /10\.0 minutes/.test(totals.textContent),
       "repeated totals show 600 seconds and 10.0 minutes");
    ok(/1 unique defect/.test(totals.textContent), "repeated totals show one unique defect");
    ok(/Independent completion/.test(scenarioSummary.textContent) &&
       /Task completed: Yes/.test(scenarioSummary.textContent),
       "repeated defect summary records independent completion");
    scenario.value = "retry";
    scenario.dispatchEvent(new window.Event("change"));
    ok(historyBody.querySelectorAll("tr").length === 7,
       "retry scenario renders 7 encounters");
    const retryStep4 = [...historyBody.querySelectorAll("tr")].filter(tr =>
      tr.children[1] && tr.children[1].textContent === "4").length;
    ok(retryStep4 === 2, "retry history shows two encounters at step 4");
    ok(/40 seconds/.test(totals.textContent) && /2 recovery attempts/.test(totals.textContent),
       "retry totals show 40 seconds and two recovery attempts");
    scenario.value = "equal-high";
    scenario.dispatchEvent(new window.Event("change"));
    ok(/420 seconds/.test(totals.textContent), "equal-completion B totals show 420 seconds");
    ok(/Confirmation received: No/.test(scenarioSummary.textContent),
       "equal-completion B separates task completion from confirmation");
    scenario.value = "equal-low";
    scenario.dispatchEvent(new window.Event("change"));
    ok(/0 seconds/.test(totals.textContent), "equal-completion A totals show 0 seconds");
    scenario.value = "assisted";
    scenario.dispatchEvent(new window.Event("change"));
    ok(/Assisted completion/.test(scenarioSummary.textContent) &&
       /Assistance events: 1/.test(scenarioSummary.textContent),
       "assisted scenario records assistance separately");
    scenario.value = "blocked";
    scenario.dispatchEvent(new window.Event("change"));
    if (reset) reset.click();
    ok(scenario.value === "blocked" && historyBody.querySelectorAll("tr").length === 8,
       "Phase 3 reset returns to the default blocked scenario");
    ok(/8 encounters counted/.test(totals.textContent),
       "reset restores the blocked totals");
  }

  /* ---- 5. Illustrative fatigue/capacity can be disabled ---- */
  const fatigue = doc.getElementById("fatigueSelect");
  ok(fatigue && fatigue.tagName === "SELECT", "fatigue/capacity control is a native select");
  ok(!!doc.querySelector('label[for="fatigueSelect"]'), "fatigue select has a visible label");
  ok(fatigue && fatigue.value === "on", "illustrative fatigue costs are enabled by default");
  ok(/spoons.*confidence.*minutes/i.test(fatigue ? fatigue.closest("fieldset").textContent : ""),
     "fatigue select labels the illustrative costs it controls");
  if (fatigue) {
    const realRandom = window.Math.random;
    window.Math.random = function () { return 0; };
    // With the realistic persona draw, a zero roll is vision-only. Pin a
    // motor constraint so this fatigue-toggle test still reaches the
    // scripted terminal drag-only step at step 18.
    const motorOverride = doc.getElementById("ovMotor");
    motorOverride.value = "Permanent";
    motorOverride.dispatchEvent(new window.Event("change"));
    fatigue.value = "off";
    fatigue.dispatchEvent(new window.Event("change"));
    doc.getElementById("startBtn").click();
    h.getState().barriers = [];
    doc.getElementById("runAllBtn").click();
    ok(doc.getElementById("mSpoons").textContent.trim() === "20 / 20",
       "with fatigue disabled, no spoons are deducted");
    ok(!doc.getElementById("endBanner").classList.contains("spent"),
       "with fatigue disabled, the scripted journey does not end from exhaustion");
    ok(doc.getElementById("endBanner").classList.contains("blocked"),
       "with fatigue disabled, an unavoidable terminal blocker still ends the journey");

    fatigue.value = "on";
    fatigue.dispatchEvent(new window.Event("change"));
    doc.getElementById("resetBtn").click();
    doc.getElementById("startBtn").click();
    h.getState().barriers = [];
    doc.getElementById("runAllBtn").click();
    ok(doc.getElementById("endBanner").classList.contains("spent"),
       "with fatigue enabled, the same draws can exhaust the capacity pool (banner: " +
       doc.getElementById("endBannerText").textContent + "; spoons: " +
       doc.getElementById("mSpoons").textContent + ")");
    ok(parseInt(doc.getElementById("mSpoons").textContent, 10) < 20,
       "with fatigue enabled, spoons are deducted");
    window.Math.random = realRandom;
  }
}

console.log("=== Phase 3 exposure, recovery, effort and completion ===");
console.log("repeated: 30 encounters x 20 s = 600 s, 1 defect, independent completion");
console.log("outcomes: 5 independent, 1 assisted, 1 blocked, 1 voluntary, 1 unknown");
console.log(fails === 0 ? "ALL PHASE 3 ASSERTIONS PASSED" : fails + " FAILURES:");
[...msgs].forEach(m => console.log("  -", m));
if (fails) process.exitCode = 1;
