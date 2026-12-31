/*
 * Offline Open Scans observations importer for the Permutations journey
 * evidence format.
 *
 * It reads a saved Open Scans observations.json-shaped file and a local
 * journey mapping. No network request runs. The import preserves unknown,
 * untested and manual-review states and groups occurrences under a shared
 * root-defect ID using Open Scans' pattern fingerprint when present.
 */

import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { validateJourneyEvidence } from "./validate-journey-evidence.mjs";

function stableHash(text) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

function mapOutcome(observation) {
  const execution = observation.executionStatus;
  if (observation.manualReview) {
    const status = observation.manualReview.status;
    return {
      outcome: "manual-review",
      manualReviewStatus: ["pending", "completed", "not-needed", "unknown"].includes(status)
        ? status : "unknown",
      sourceOutcome: (observation.outcome ?? "manualReview") + "; manualReview=" + (status ?? "unknown")
    };
  }
  if (execution === "skipped") {
    return { outcome: "untested", manualReviewStatus: null, sourceOutcome: "executionStatus=skipped" };
  }
  if (execution && execution !== "executed") {
    return { outcome: "unknown", manualReviewStatus: null, sourceOutcome: "executionStatus=" + execution };
  }
  const source = observation.outcome ?? observation.normalizedOutcome ?? "missing";
  const map = {
    failed: "reported-failure",
    passed: "reported-pass",
    cantTell: "needs-review",
    advisory: "advisory",
    inapplicable: "not-applicable",
    untested: "untested",
    unknown: "unknown",
    missing: "unknown"
  };
  return {
    outcome: map[source] || "unknown",
    manualReviewStatus: null,
    sourceOutcome: source
  };
}

function contextKey(observation) {
  const context = observation.testContext || {};
  const browser = context.browser || "unknown";
  const viewport = context.viewport || null;
  const colourScheme = context.colorScheme || null;
  const os = context.os || null;
  const inputMethod = context.inputMethod || null;
  const at = context.assistiveTechnology || null;
  return JSON.stringify({
    browser,
    browserVersion: observation.engine?.browserVersion ?? null,
    viewport,
    colourScheme,
    os,
    inputMethod,
    assistiveTechnology: at
  });
}

export function importOpenScans(input, base, mapping) {
  if (!input || !Array.isArray(input.observations)) {
    throw new TypeError("Open Scans input needs an observations array");
  }
  if (!mapping || typeof mapping.urlToStepId !== "object") {
    throw new TypeError("mapping needs urlToStepId");
  }
  const doc = JSON.parse(JSON.stringify(base || {}));
  doc.defects = Array.isArray(doc.defects) ? doc.defects : [];
  doc.occurrences = Array.isArray(doc.occurrences) ? doc.occurrences : [];
  doc.testingContexts = Array.isArray(doc.testingContexts) ? doc.testingContexts : [];
  const provenance = doc.provenance || [];
  const defaultProvenanceId = mapping.defaultProvenanceId;
  if (!provenance.some(item => item.id === defaultProvenanceId)) {
    throw new RangeError("mapping.defaultProvenanceId does not resolve in the base document");
  }

  const stepIds = new Set((doc.steps || []).map(step => step.id));
  const componentIds = new Set((doc.components || []).map(component => component.id));
  const runIds = new Set((doc.runs || []).map(run => run.id));
  if (!runIds.has(mapping.runId)) {
    throw new RangeError("mapping.runId does not resolve in the base document");
  }

  const contextsByKey = new Map(doc.testingContexts.map(context => [JSON.stringify(context), context]));
  const defectsById = new Map(doc.defects.map(defect => [defect.id, defect]));
  const occurrenceIds = new Set(doc.occurrences.map(occurrence => occurrence.id));

  input.observations.forEach((observation, index) => {
    const url = observation.url;
    if (typeof url !== "string" || !url) {
      throw new TypeError(`observation ${index} has no URL`);
    }
    const stepId = mapping.urlToStepId[url];
    if (!stepId) throw new RangeError(`no step mapping for ${url}`);
    if (!stepIds.has(stepId)) throw new RangeError(`mapped step does not resolve: ${stepId}`);
    const componentId = mapping.urlToComponentId?.[url] ?? null;
    if (componentId !== null && !componentIds.has(componentId)) {
      throw new RangeError("mapped component does not resolve: " + componentId);
    }

    const engine = observation.engine || {};
    const pattern = observation.fingerprints?.pattern;
    const occurrenceFingerprint = observation.fingerprints?.occurrence;
    const defectId = pattern?.displayId || "OS-DEF-" + stableHash(
      `${engine.name || "unknown"}|${engine.ruleId || "unknown"}|${url}|${observation.target?.nativeLocator || ""}`
    );
    if (!defectsById.has(defectId)) {
      const message = engine.originalMessage || observation.message || "Unlabelled engine observation";
      defectsById.set(defectId, {
        id: defectId,
        title: message,
        description: message,
        category: engine.ruleId || "unknown",
        rootCause: pattern?.value || (engine.name || "unknown") + ":" + (engine.ruleId || "unknown"),
        provenanceId: defaultProvenanceId
      });
    }

    const occurrenceId = occurrenceFingerprint?.displayId || observation.observationId
      || "OS-OCC-" + stableHash(`${defectId}|${url}|${index}`);
    if (occurrenceIds.has(occurrenceId)) {
      throw new RangeError("duplicate occurrence id: " + occurrenceId);
    }
    occurrenceIds.add(occurrenceId);

    const mapped = mapOutcome(observation);
    const key = contextKey(observation);
    let context = contextsByKey.get(key);
    if (!context) {
      const contextDoc = observation.testContext || {};
      const at = contextDoc.assistiveTechnology || {
        name: contextDoc.assistiveTechnology === "none" ? "none" : "unknown",
        version: null
      };
      context = {
        id: "CTX-OS-" + stableHash(key),
        browser: {
          name: contextDoc.browser || "unknown",
          version: observation.engine?.browserVersion ?? null
        },
        os: contextDoc.os ?? null,
        viewport: contextDoc.viewport ?? null,
        inputMethod: contextDoc.inputMethod ?? null,
        assistiveTechnology: at,
        conditions: {
          colourScheme: contextDoc.colorScheme ?? null,
          forcedColours: contextDoc.forcedColours ?? null,
          reducedMotion: contextDoc.reducedMotion ?? null
        },
        capturedAt: input.scan?.scannedAt || input.generatedAt || null
      };
      contextsByKey.set(key, context);
      doc.testingContexts.push(context);
    }

    doc.occurrences.push({
      id: occurrenceId,
      defectId,
      stepId,
      componentId,
      runId: mapping.runId,
      testingContextId: context.id,
      tool: {
        name: engine.name || "unknown",
        version: engine.version ?? null,
        ruleId: engine.ruleId ?? null
      },
      outcome: mapped.outcome,
      sourceOutcome: mapped.sourceOutcome,
      manualReviewStatus: mapped.manualReviewStatus,
      notes: "Imported offline from Open Scans-shaped observations. URL: " + url +
        "; executionStatus: " + (observation.executionStatus ?? "unknown") + ".",
      provenanceId: defaultProvenanceId,
      rawEvidenceRef: observation.rawEvidenceRef ?? null
    });
  });

  doc.defects = [...defectsById.values()];
  const validation = validateJourneyEvidence(doc);
  if (!validation.valid) {
    throw new RangeError("imported document is invalid: " + validation.errors.join("; "));
  }
  return doc;
}

export function runCli(argv = process.argv.slice(2)) {
  const [inputFile, baseFile, mappingFile, outputFile] = argv;
  if (!inputFile || !baseFile || !mappingFile) {
    console.error("Usage: node import-open-scans.mjs <observations.json> <base.json> <mapping.json> [output.json]");
    return 2;
  }
  const input = JSON.parse(fs.readFileSync(inputFile, "utf8"));
  const base = JSON.parse(fs.readFileSync(baseFile, "utf8"));
  const mapping = JSON.parse(fs.readFileSync(mappingFile, "utf8"));
  const result = importOpenScans(input, base, mapping);
  const text = JSON.stringify(result, null, 2) + "\n";
  if (outputFile) fs.writeFileSync(outputFile, text);
  else process.stdout.write(text);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    process.exitCode = runCli();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
