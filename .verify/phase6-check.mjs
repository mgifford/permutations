import fs from "node:fs";
import path from "node:path";
import { JSDOM } from "jsdom";
import { importOpenScans } from "../docs/integrations/import-open-scans.mjs";
import { validateJourneyEvidence, validateSchema } from "../docs/integrations/validate-journey-evidence.mjs";

/* Phase 6 pilot checks: versioned journey-evidence schema, offline Open Scans
   import, deduplicated root defects, preserved states, Design System Lab
   before/after example, procurement exercise and accessible HTML. */

let fails = 0;
const msgs = new Set();
function ok(cond, msg) { if (!cond) { fails++; msgs.add(msg); } }
const readJson = file => JSON.parse(fs.readFileSync(file, "utf8"));
const root = path.resolve(import.meta.dirname, "..");
const integ = path.join(root, "docs", "integrations");
const examples = path.join(integ, "examples");

const schema = readJson(path.join(integ, "journey-evidence.schema.json"));
const good = readJson(path.join(examples, "design-system-lab-accordion.json"));
const imported = readJson(path.join(examples, "open-scans-imported.json"));

/* ---- 1. Schema, good fixtures and bad fixtures ---- */
ok(schema.$schema === "https://json-schema.org/draft/2020-12/schema",
   "the schema declares JSON Schema draft 2020-12");
ok(schema.properties.schemaVersion.const === "permutations-journey-evidence/1",
   "the schema version is explicit and fixed");
for (const key of ["journey", "steps", "components", "defects", "occurrences",
  "testingContexts", "runs", "remediation", "provenance", "validationLimits"]) {
  ok(schema.properties[key], `schema includes ${key}`);
}
ok(schema.$defs.occurrence.properties.outcome.enum.includes("unknown") &&
   schema.$defs.occurrence.properties.outcome.enum.includes("untested") &&
   schema.$defs.occurrence.properties.outcome.enum.includes("manual-review"),
   "schema preserves unknown, untested and manual-review outcomes");

const goodResult = validateJourneyEvidence(good);
ok(goodResult.valid, "the Design System Lab good fixture validates: " + goodResult.errors.join("; "));
const importedResult = validateJourneyEvidence(imported);
ok(importedResult.valid, "the imported Open Scans fixture validates: " + importedResult.errors.join("; "));

const badVersion = readJson(path.join(examples, "invalid-unsupported-version.json"));
const badVersionResult = validateJourneyEvidence(badVersion);
ok(!badVersionResult.valid && badVersionResult.errors.some(e => e.includes("permutations-journey-evidence/1")),
   "an unsupported schema version is rejected");
const badProv = readJson(path.join(examples, "invalid-missing-provenance.json"));
const badProvResult = validateJourneyEvidence(badProv);
ok(!badProvResult.valid && badProvResult.errors.some(e => e.includes("provenance reference does not resolve")),
   "missing provenance is rejected");
const badOutcome = readJson(path.join(examples, "invalid-unknown-outcome.json"));
const badOutcomeResult = validateJourneyEvidence(badOutcome);
ok(!badOutcomeResult.valid && badOutcomeResult.errors.some(e => e.includes("must be one of")),
   "an unknown occurrence outcome is rejected");

/* Round trip through JSON and schema validation. */
const roundTrip = JSON.parse(JSON.stringify(good));
ok(JSON.stringify(roundTrip) === JSON.stringify(good),
   "the good fixture round-trips through JSON unchanged");
ok(validateJourneyEvidence(roundTrip).valid,
   "the round-tripped good fixture remains valid");

/* ---- 2. Offline Open Scans import ---- */
const input = readJson(path.join(examples, "open-scans-input.json"));
const base = readJson(path.join(examples, "open-scans-base.json"));
const mapping = readJson(path.join(examples, "open-scans-step-map.json"));
const fresh = importOpenScans(input, base, mapping);
ok(JSON.stringify(fresh) === JSON.stringify(imported),
   "the committed Open Scans import matches a fresh offline import");
ok(validateJourneyEvidence(fresh).valid, "a fresh offline import validates");
ok(fresh.defects.length === 3 && fresh.occurrences.length === 6,
   "the import groups six encounters under three root defects");
const headerDefect = fresh.defects.find(d => d.id === "A11Y-PAT-HEADERCONTRAST");
const headerOccurrences = fresh.occurrences.filter(o => o.defectId === "A11Y-PAT-HEADERCONTRAST");
ok(!!headerDefect && headerOccurrences.length === 2 &&
   headerOccurrences.map(o => o.stepId).sort().join(",") === "IMP-S01,IMP-S02",
   "two encounters of one root defect retain both affected steps");
const outcomes = new Set(fresh.occurrences.map(o => o.outcome));
for (const state of ["reported-failure", "needs-review", "manual-review", "untested", "unknown"]) {
  ok(outcomes.has(state), `the import preserves the ${state} state`);
}
ok(fresh.occurrences.filter(o => o.outcome === "manual-review")
   .every(o => o.manualReviewStatus === "pending"),
   "manual review keeps its pending status");
ok(fresh.runs.every(run => run.taskOutcome.status === "not-measured" &&
   run.taskOutcome.independentCompletion === null &&
   run.taskOutcome.assistedCompletion === null &&
   run.taskOutcome.blocked === null &&
   run.taskOutcome.voluntaryAbandonment === null &&
   run.taskOutcome.unknown === null),
   "the scan import does not invent human task outcomes");
let missingMappingThrows = false;
try { importOpenScans(input, base, { ...mapping, urlToStepId: {} }); }
catch (e) { missingMappingThrows = /step mapping/.test(e.message); }
ok(missingMappingThrows, "an unmapped URL is rejected rather than guessed");

/* ---- 3. Design System Lab shared-component example ---- */
ok(good.journey.id === "DSL-JOURNEY-ACCORDION-001",
   "the shared-component example has a stable journey ID");
const accordion = good.components.find(c => c.id === "cmp-accordion");
ok(accordion && accordion.shared === true &&
   accordion.usedByStepIds.length === 5,
   "the shared accordion records every affected review step");
const beforeFailures = good.occurrences.filter(o => o.runId === "before" &&
   o.defectId === "DEF-DSL-ACCORDION-ICON" && o.outcome === "reported-failure");
ok(beforeFailures.length === 3 &&
   beforeFailures.map(o => o.stepId).sort().join(",") === "DSL-S02,DSL-S03,DSL-S04",
   "the before run keeps three failures under one root defect");
const afterPasses = good.occurrences.filter(o => o.runId === "after" &&
   o.defectId === "DEF-DSL-ACCORDION-ICON" && o.outcome === "reported-pass");
ok(afterPasses.length === 3,
   "the after run keeps three reported passes for the same affected steps");
ok(good.occurrences.some(o => o.outcome === "manual-review" &&
   o.manualReviewStatus === "pending"),
   "pending manual review is preserved");
ok(good.occurrences.some(o => o.outcome === "untested"),
   "unrun cross-browser and assistive-technology checks remain untested");
const rem = good.remediation.find(r => r.id === "REM-DSL-ACCORDION-ICON");
ok(rem && rem.status === "remediated-pending-human-review" &&
   rem.beforeRunId === "before" && rem.afterRunId === "after" &&
   rem.residualRisks.length >= 3,
   "the remediation records before/after evidence and residual risk");
ok(good.runs.every(run => run.taskOutcome.status === "not-measured"),
   "passing scanned evidence is not turned into a task-completion outcome");

/* ---- 4. Procurement, mapping and adoption documents ---- */
const procurement = fs.readFileSync(path.join(integ, "procurement-teaching-exercise.md"), "utf8");
for (const phrase of [/Phase 5 validation limit/i, /Required task and alternative route/i,
  /Manual checks/i, /Evidence the bidder must provide/i, /Review rubric/i,
  /WCAG conformance evidence/i, /task outcome evidence/i,
  /passing scan is a starting point/i]) {
  ok(phrase.test(procurement), `procurement exercise includes ${phrase}`);
}
const vital = fs.readFileSync(path.join(integ, "vital-core-mapping.md"), "utf8");
ok(/Vital Core mapping/i.test(vital) && /no Vital Core adapter/i.test(vital) &&
   /must not be flattened/i.test(vital),
   "Vital Core mapping documents the mapping and its limits");
const adoption = fs.readFileSync(path.join(integ, "downstream-adoption.md"), "utf8");
for (const name of ["Open Scans", "Vital Core", "Drupal Core Lab", "Design System Lab"]) {
  ok(adoption.includes(name), `downstream adoption covers ${name}`);
}
ok(/No downstream repository was modified/i.test(adoption),
   "downstream adoption states that no downstream repository was modified");

/* ---- 5. Accessible HTML example ---- */
const htmlPath = path.join(integ, "phase-6-pilot.html");
const html = fs.readFileSync(htmlPath, "utf8");
const dom = new JSDOM(html);
const doc = dom.window.document;
ok(doc.documentElement.getAttribute("lang") === "en", "the HTML example declares its language");
ok(!!doc.title && doc.title.length > 10, "the HTML example has a descriptive title");
ok(doc.querySelectorAll("h1").length === 1, "the HTML example has one h1");
ok(!!doc.querySelector('a.skip[href="#main"]') && !!doc.getElementById("main"),
   "the HTML example has a working skip link and main target");
const tables = [...doc.querySelectorAll("table")];
ok(tables.length >= 3, "the HTML example includes the comparison tables");
tables.forEach(table => {
  ok(!!table.querySelector("caption"), "every HTML table has a caption");
  ok(table.querySelectorAll('th[scope="col"]').length > 0 &&
     table.querySelectorAll('th[scope="row"]').length > 0,
     "every HTML table has column and row headers");
});
ok(doc.querySelectorAll("script").length === 0, "the HTML example does not need script");
ok(!/<link[^>]+stylesheet|<img[^>]+src=/i.test(html), "the HTML example has no external resource dependency");
const localLinks = [...doc.querySelectorAll("a[href]")]
  .map(a => a.getAttribute("href"))
  .filter(href => !/^https?:|^#/.test(href));
localLinks.forEach(href => {
  ok(fs.existsSync(path.resolve(integ, href)), `HTML example link resolves: ${href}`);
});
for (const phrase of ["Phase 5 validation limit", "does not establish task completion",
  "unknown, untested and manual-review", "A passing scan"]) {
  ok(new RegExp(phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(html),
     `HTML example states: ${phrase}`);
}

console.log("=== Phase 6 journey evidence pilot ===");
console.log("schema version 1 | Open Scans import: 3 root defects, 6 encounters, 5 non-pass states preserved");
console.log("Design System Lab accordion: 3 before failures, 3 after passes, remediation pending human review");
console.log("procurement exercise | Vital Core mapping | downstream adoption | accessible HTML");
console.log(fails === 0 ? "ALL PHASE 6 ASSERTIONS PASSED" : fails + " FAILURES:");
[...msgs].forEach(m => console.log("  -", m));
if (fails) process.exitCode = 1;
