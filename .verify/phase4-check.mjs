import fs from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";

/* Phase 4 checks: versioned branching journey format, bounded loops, optional
   steps, stable seeded pairs, scenario export/restore and accessible controls. */

let fails = 0;
const msgs = new Set();
function ok(cond, msg) { if (!cond) { fails++; msgs.add(msg); } }
function throws(fn, msg) {
  let threw = false;
  try { fn(); } catch (e) { threw = true; }
  ok(threw, msg);
}
const clone = value => JSON.parse(JSON.stringify(value));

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
const h = window.__phase4;
ok(!!h, "page two exposes the Phase 4 harness hooks");

if (h) {
  const before = h.journeys.before;
  const after = h.journeys.after;
  const defaultSettings = h.defaultSettings;
  const defaultSeed = h.defaultSeed;

  /* ---- 1. Format validation ---- */
  ok(h.validateJourneyFormat(before) === before, "the before fixture validates");
  ok(h.validateJourneyFormat(after) === after, "the after fixture validates");
  ok(before.version === "1.0" && before.format === "permutations-journey",
     "journey format and version are explicit");
  throws(() => {
    const bad = clone(before);
    bad.steps[0].transitions[0].to = "nowhere";
    h.validateJourneyFormat(bad);
  }, "a missing destination is rejected");
  throws(() => {
    const bad = clone(before);
    const signIn = bad.steps.find(s => s.id === "sign-in");
    signIn.transitions.find(t => !t.when).probability = -0.1;
    h.validateJourneyFormat(bad);
  }, "a negative probability is rejected");
  throws(() => {
    const bad = clone(before);
    const signIn = bad.steps.find(s => s.id === "sign-in");
    const fallbacks = signIn.transitions.filter(t => !t.when);
    fallbacks[0].probability = 1.2;
    h.validateJourneyFormat(bad);
  }, "a probability above 1 is rejected");
  throws(() => {
    const bad = clone(before);
    const signIn = bad.steps.find(s => s.id === "sign-in");
    const fallbacks = signIn.transitions.filter(t => !t.when);
    fallbacks[0].probability = 0.1;
    fallbacks[1].probability = 0.8;
    h.validateJourneyFormat(bad);
  }, "fallback probabilities that do not sum to 1 are rejected");
  throws(() => {
    const loop = {
      format: "permutations-journey", version: "1.0", id: "loop-v1",
      title: "A loop with no terminal", entry: "a",
      steps: [
        { id: "a", label: "A", maxVisits: 1, timeSeconds: 0, terminal: null,
          transitions: [{ id: "to-b", to: "b" }] },
        { id: "b", label: "B", maxVisits: 1, timeSeconds: 0, terminal: null,
          transitions: [{ id: "to-a", to: "a" }] }
      ]
    };
    h.validateJourneyFormat(loop);
  }, "a reachable loop with no terminal state is rejected");
  throws(() => {
    const bad = clone(before);
    bad.steps[0].maxVisits = Infinity;
    h.validateJourneyFormat(bad);
  }, "an unbounded visit count is rejected");
  throws(() => {
    const bad = clone(before);
    bad.steps[0].maxVisits = 0;
    h.validateJourneyFormat(bad);
  }, "a zero visit limit is rejected");
  throws(() => {
    const bad = clone(before);
    const terminal = bad.steps.find(s => s.id === "confirmed");
    terminal.transitions = [{ id: "leave", to: "start" }];
    h.validateJourneyFormat(bad);
  }, "a terminal step with transitions is rejected");
  throws(() => {
    const bad = clone(before);
    bad.steps.push(clone(bad.steps[0]));
    h.validateJourneyFormat(bad);
  }, "duplicate step IDs are rejected");

  /* ---- 2. Deterministic teaching paths and fixture coverage ---- */
  const baseScenario = { mode: "teaching", seed: defaultSeed, settings: defaultSettings };
  const base = h.runBranchingJourney(before, baseScenario);
  ok(base.outcome === "confirmation-failed", "default teaching route ends with failed confirmation");
  ok(base.taskCompleted === true && base.confirmationReceived === false,
     "failed confirmation can follow successful submission");
  ok(base.totalTimeSeconds === 235, "default teaching route records 235 seconds");
  ok(base.events.length === 12, "default teaching route records 12 events");
  ok(base.skippedOptionalSteps.length === 0, "the uploaded-evidence route skips no optional step");
  const baseIds = base.events.map(e => e.stepId);
  for (const id of ["auth-recovery", "evidence-upload", "validation", "declaration", "save", "resume", "session", "submission"]) {
    ok(baseIds.includes(id), "the fixture covers step " + id);
  }
  const seededTeaching = h.runBranchingJourney(before,
    { mode: "teaching", seed: defaultSeed + 1, settings: defaultSettings });
  ok(JSON.stringify(base.events) === JSON.stringify(seededTeaching.events),
     "teaching routes are seed-free and deterministic");

  const authSuccess = h.runBranchingJourney(before,
    { mode: "teaching", seed: 1, settings: { ...defaultSettings, auth: "success" } });
  ok(!authSuccess.events.some(e => e.stepId === "auth-recovery") &&
     authSuccess.totalTimeSeconds === 175,
     "authentication success skips the recovery step and its 60 seconds");

  const skipped = h.runBranchingJourney(before,
    { mode: "teaching", seed: 1, settings: { ...defaultSettings, evidence: "skip" } });
  ok(skipped.totalTimeSeconds === 190, "skipping optional evidence saves its 45 seconds");
  ok(skipped.events.length === 11 && !skipped.events.some(e => e.stepId === "evidence-upload"),
     "skipped optional evidence adds no event");
  ok(skipped.skippedOptionalSteps.length === 1 && skipped.skippedOptionalSteps[0] === "evidence-upload",
     "the skipped optional step is listed separately");

  const retryLimit = h.runBranchingJourney(before,
    { mode: "teaching", seed: 1, settings: { ...defaultSettings, validation: "retry" } });
  ok(retryLimit.outcome === "visit-limit", "the bounded validation retry terminates at its visit limit");
  ok(retryLimit.events[retryLimit.events.length - 1].kind === "visit-limit",
     "the bounded loop ends with a visit-limit event");
  ok(retryLimit.visits.validation === 2 &&
     retryLimit.visits["validation-retry"] === 1 &&
     retryLimit.events[retryLimit.events.length - 1].visit === 2,
     "both sides of the retry loop respect their visit limits");

  const expired = h.runBranchingJourney(before,
    { mode: "teaching", seed: 1, settings: { ...defaultSettings, expiry: "expire" } });
  ok(expired.outcome === "expired" && expired.taskCompleted === false,
     "session expiry reaches the expired terminal state");

  const noResume = h.runBranchingJourney(before,
    { mode: "teaching", seed: 1, settings: { ...defaultSettings, saveResume: "no" } });
  ok(!noResume.events.some(e => e.stepId === "resume") &&
     noResume.totalTimeSeconds === 220,
     "choosing not to resume skips the resume step and its 15 seconds");

  const received = h.runBranchingJourney(before,
    { mode: "teaching", seed: 1, settings: { ...defaultSettings, confirmation: "received" } });
  ok(received.outcome === "completed" && received.taskCompleted === true &&
     received.confirmationReceived === true && received.privacyConsequence === null,
     "confirmation received reaches the completed terminal state");

  /* ---- 3. Sampling, stable draws and pairs ---- */
  const samplingScenario = { mode: "sampling", seed: defaultSeed, settings: defaultSettings };
  const sampleA = h.runBranchingJourney(before, samplingScenario);
  const sampleB = h.runBranchingJourney(before, samplingScenario);
  ok(JSON.stringify(sampleA.events) === JSON.stringify(sampleB.events),
     "the same seed and settings reproduce the event log");
  const flippedSettings = {
    auth: "success", evidence: "skip", validation: "pass",
    saveResume: "no", expiry: "none", confirmation: "received"
  };
  const sampleDifferentSettings = h.runBranchingJourney(before,
    { mode: "sampling", seed: defaultSeed, settings: flippedSettings });
  ok(JSON.stringify(sampleA.events) === JSON.stringify(sampleDifferentSettings.events),
     "sampling mode ignores teaching settings and does not force a matching route");
  ok(sampleA.events.some(e => e.draw !== null && e.draw !== undefined),
     "sampling uses seeded stable draws");
  ok(h.stableDraw(1, "step:a") === h.stableDraw(1, "step:a"),
     "stableDraw is deterministic for the same seed and key");
  ok(h.stableDraw(1, "step:a") !== h.stableDraw(1, "step:b"),
     "stableDraw uses the stable key");

  const pairScenario = { mode: "sampling", seed: defaultSeed, settings: {} };
  const pairBefore = h.runBranchingJourney(before, pairScenario);
  const pairAfter = h.runBranchingJourney(after, pairScenario);
  ok(pairBefore.outcome === "confirmation-failed" && pairAfter.outcome === "completed",
     "the paired fix turns confirmation failure into completion");
  ok(pairBefore.totalTimeSeconds === pairAfter.totalTimeSeconds,
     "the paired runs keep the same total time");
  let sharedDraws = 0;
  let drawsStable = true;
  for (let i = 0; i < Math.min(pairBefore.events.length, pairAfter.events.length); i++) {
    const b = pairBefore.events[i];
    const a = pairAfter.events[i];
    if (b.stepId === a.stepId && b.visit === a.visit &&
        b.draw !== null && b.draw !== undefined &&
        a.draw !== null && a.draw !== undefined) {
      sharedDraws++;
      if (b.draw !== a.draw) drawsStable = false;
    }
  }
  ok(sharedDraws > 0 && drawsStable,
     "unchanged events in the before/after pair keep the same seeded draw");
  ok(pairBefore.events[pairBefore.events.length - 2].transitionId === "sampled-confirmation-failed" &&
     pairAfter.events[pairAfter.events.length - 2].transitionId === "sampled-confirmed",
     "only the confirmation fixture difference changes the terminal outcome");

  /* Mutually exclusive routes conserve entrants: every run takes exactly one
     evidence-choice branch, and upload + skip counts cover every run. */
  let uploadRoutes = 0, skipRoutes = 0, specialRuns = 0;
  for (let seed = 1; seed <= 120; seed++) {
    const run = h.runBranchingJourney(before, { mode: "sampling", seed, settings: {} });
    const choices = run.events.filter(e => e.stepId === "evidence-choice" && e.kind === "transition");
    if (choices.length !== 1) { specialRuns++; continue; }
    if (choices[0].transitionId === "sampled-upload") uploadRoutes++;
    else if (choices[0].transitionId === "sampled-skip") skipRoutes++;
    else specialRuns++;
  }
  ok(specialRuns === 0, "each run takes exactly one evidence route at the decision step");
  ok(uploadRoutes + skipRoutes === 120,
     "mutually exclusive evidence routes conserve all 120 runs");

  /* ---- 4. Export and restore ---- */
  const exportObject = {
    format: "permutations-journey-scenario", formatVersion: "1.0",
    journeyId: before.id, journeyVersion: before.version,
    mode: "sampling", seed: defaultSeed, settings: defaultSettings
  };
  const json = h.exportScenarioJson(exportObject);
  const parsed = h.parseScenarioJson(json);
  ok(parsed.mode === "sampling" && parsed.seed === defaultSeed &&
     parsed.settings.confirmation === defaultSettings.confirmation,
     "scenario JSON exports and restores mode, seed and settings");
  ok(Object.keys(parsed).sort().join(",") ===
     ["format", "formatVersion", "journeyId", "journeyVersion", "settings", "seed", "mode"].sort().join(","),
     "the export has only the allow-listed scenario fields");
  throws(() => h.exportScenarioJson({ ...exportObject, name: "Alex" }),
         "export rejects unexpected personal-data-like fields");
  throws(() => h.parseScenarioJson(JSON.stringify({ ...exportObject, email: "x@example.com" })),
         "restore rejects unexpected personal-data-like fields");
  throws(() => h.parseScenarioJson("{not json"), "restore rejects invalid JSON");
  throws(() => h.exportScenarioJson({ ...exportObject, seed: -1 }),
         "export rejects a negative seed");
  throws(() => h.exportScenarioJson({ ...exportObject, mode: "guess" }),
         "export rejects an unknown mode");
  throws(() => h.exportScenarioJson({ ...exportObject, settings: { ...defaultSettings, auth: "forced" } }),
         "export rejects an invalid setting value");

  /* ---- 5. UI controls, route summary, pair table and restore ---- */
  const eventBody = doc.getElementById("phase4EventBody");
  const eventTable = doc.getElementById("phase4EventTable");
  const summary = doc.getElementById("phase4Summary");
  const pairBody = doc.getElementById("phase4PairBody");
  const pairSummary = doc.getElementById("phase4PairSummary");
  const exportBox = doc.getElementById("phase4Export");
  const modeSelect = doc.getElementById("phase4Mode");
  const seedInput = doc.getElementById("phase4Seed");
  ok(eventBody && eventBody.querySelectorAll("tr").length === 12,
     "default route summary has 12 events");
  ok(summary && /Outcome: confirmation-failed/.test(summary.textContent) &&
     /Task completed: Yes/.test(summary.textContent) &&
     /Confirmation received: No/.test(summary.textContent),
     "default summary separates task completion from confirmation");
  ok(exportBox && exportBox.value.length > 80, "default scenario export is populated");
  ok(exportBox && h.parseScenarioJson(exportBox.value).journeyId === before.id,
     "the exported scenario restores as valid JSON");
  ok(modeSelect && !!doc.querySelector('label[for="phase4Mode"]'), "mode select is labelled");
  ok(seedInput && !!doc.querySelector('label[for="phase4Seed"]'), "seed input is labelled");
  ok(exportBox && !!doc.querySelector('label[for="phase4Export"]'), "export box is labelled");
  ok(!!doc.getElementById("phase4Run") && !!doc.getElementById("phase4Pair") &&
     !!doc.getElementById("phase4Reset") && !!doc.getElementById("phase4Restore"),
     "Phase 4 run, pair, reset and restore buttons exist");
  for (const id of ["phase4EventTable", "phase4PairTable"]) {
    const table = doc.getElementById(id);
    ok(!!table && !!table.querySelector("caption") && table.querySelectorAll("th[scope]").length > 0,
       id + " has a caption and header scopes");
  }

  // A blocked or retried example still updates the table and summary.
  doc.getElementById("phase4Evidence").value = "skip";
  doc.getElementById("phase4Run").click();
  ok(eventBody.querySelectorAll("tr").length === 11,
     "choosing skip removes the optional upload event from the route");
  ok(/Total time: 190 seconds/.test(summary.textContent),
     "skipping optional evidence reduces total time by 45 seconds");
  ok(/Skipped optional steps: evidence-upload/.test(summary.textContent),
     "the summary names the skipped optional step");
  doc.getElementById("phase4Validation").value = "retry";
  doc.getElementById("phase4Run").click();
  ok(/Outcome: visit-limit/.test(summary.textContent) &&
     /visit-limit/.test(eventBody.textContent),
     "bounded validation retry updates the route summary and terminates");
  doc.getElementById("phase4Validation").value = "pass";
  doc.getElementById("phase4Expiry").value = "expire";
  doc.getElementById("phase4Run").click();
  ok(/Outcome: expired/.test(summary.textContent), "session expiry updates the outcome");
  doc.getElementById("phase4Expiry").value = "none";
  doc.getElementById("phase4Confirmation").value = "received";
  doc.getElementById("phase4Run").click();
  ok(/Outcome: completed/.test(summary.textContent) &&
     /Confirmation received: Yes/.test(summary.textContent),
     "confirmation received updates the outcome");

  // Pair in teaching mode with the default failed confirmation.
  doc.getElementById("phase4Evidence").value = "upload";
  doc.getElementById("phase4Confirmation").value = "failed";
  doc.getElementById("phase4Run").click();
  doc.getElementById("phase4Pair").click();
  ok(pairBody && pairBody.querySelectorAll("tr").length === 12,
     "paired teaching run renders 12 rows");
  ok(/Before outcome: confirmation-failed/.test(pairSummary.textContent) &&
     /After outcome: completed/.test(pairSummary.textContent),
     "paired teaching run shows the confirmation fix");
  ok(/Changed choices: 1 of 12 events/.test(pairSummary.textContent),
     "paired teaching run reports the one changed choice");

  // Sampling mode disables teaching settings and pairs with stable seeded draws.
  modeSelect.value = "sampling";
  modeSelect.dispatchEvent(new window.Event("change"));
  ok(doc.getElementById("phase4Evidence").disabled &&
     doc.getElementById("phase4Confirmation").disabled,
     "sampling mode disables the teaching settings");
  ok(/Repeatable random choices ignore the six teaching settings/.test(doc.getElementById("phase4ModeNote").textContent),
     "repeatable random choices explain that teaching settings are ignored");
  doc.getElementById("phase4Pair").click();
  ok(/Before outcome: confirmation-failed/.test(pairSummary.textContent) &&
     /After outcome: completed/.test(pairSummary.textContent),
     "paired sampling run shows the confirmation fix");
  ok(/stable: Yes/.test(pairSummary.textContent),
     "paired sampling run reports stable draws for unchanged events");
  ok(/Before task completed: Yes, confirmation: No/.test(pairSummary.textContent) &&
     /After task completed: Yes, confirmation: Yes/.test(pairSummary.textContent),
     "paired sampling summary separates completion and confirmation");

  // Reset restores teaching defaults and clears the pair.
  doc.getElementById("phase4Reset").click();
  ok(modeSelect.value === "teaching" && !doc.getElementById("phase4Evidence").disabled,
     "reset returns to teaching mode with enabled settings");
  ok(eventBody.querySelectorAll("tr").length === 12 &&
     /Outcome: confirmation-failed/.test(summary.textContent),
     "reset restores the default teaching route");
  ok(/No before\/after comparison yet/.test(pairSummary.textContent), "reset clears the paired result");

  // Export, alter, then restore.
  doc.getElementById("phase4Evidence").value = "skip";
  doc.getElementById("phase4Run").click();
  const savedJson = exportBox.value;
  doc.getElementById("phase4Evidence").value = "upload";
  doc.getElementById("phase4Run").click();
  ok(eventBody.querySelectorAll("tr").length === 12, "altered state renders the upload route");
  exportBox.value = savedJson;
  doc.getElementById("phase4Restore").click();
  ok(doc.getElementById("phase4Evidence").value === "skip" &&
     eventBody.querySelectorAll("tr").length === 11,
     "restore reapplies the exported settings and route");
  exportBox.value = "{bad json";
  doc.getElementById("phase4Restore").click();
  ok(exportBox.getAttribute("aria-invalid") === "true" &&
     /Scenario error/.test(doc.getElementById("phase4Error").textContent),
     "invalid restore JSON is marked invalid with a plain-language error");
}

console.log("=== Phase 4 branching journeys and reproducible simulations ===");
console.log("format 1.0 | fixture auth-recovery-v1 | 30-step example retained separately");
console.log("teaching default: confirmation-failed after successful submission, 235 s");
console.log(fails === 0 ? "ALL PHASE 4 ASSERTIONS PASSED" : fails + " FAILURES:");
[...msgs].forEach(m => console.log("  -", m));
if (fails) process.exitCode = 1;
