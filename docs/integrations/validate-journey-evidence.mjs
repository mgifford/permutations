/*
 * Local validator for the Permutations journey evidence format.
 *
 * It implements the JSON Schema keywords used by journey-evidence.schema.json
 * rather than pulling in a general-purpose validator. That keeps the pilot
 * offline and dependency-free. The additional checks enforce cross-references
 * and distinguish scan outcomes from measured task outcomes.
 */

import fs from "node:fs";
import path from "node:path";

function typeOf(value) {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  if (Number.isInteger(value)) return "integer";
  return typeof value;
}

function matchesType(value, expected) {
  const actual = typeOf(value);
  if (expected === "number") return actual === "number" || actual === "integer";
  return actual === expected;
}

function resolveRef(root, ref) {
  if (!ref.startsWith("#/")) throw new Error("unsupported $ref: " + ref);
  return ref.slice(2).split("/").reduce((node, key) => {
    if (!node || !Object.prototype.hasOwnProperty.call(node, key)) {
      throw new Error("missing $ref: " + ref);
    }
    return node[key];
  }, root);
}

function checkSchemaNode(node, value, pointer, root, errors) {
  if (!node || typeof node !== "object") return;
  if (node.$ref) {
    checkSchemaNode(resolveRef(root, node.$ref), value, pointer, root, errors);
    return;
  }
  if (Object.prototype.hasOwnProperty.call(node, "const") && value !== node.const) {
    errors.push(`${pointer || "$"}: must equal ${JSON.stringify(node.const)}`);
    return;
  }
  if (node.enum && !node.enum.includes(value)) {
    errors.push(`${pointer || "$"}: must be one of ${node.enum.map(x => JSON.stringify(x)).join(", ")}`);
  }
  if (node.type) {
    const allowed = Array.isArray(node.type) ? node.type : [node.type];
    if (!allowed.some(type => matchesType(value, type))) {
      errors.push(`${pointer || "$"}: expected ${allowed.join(" or ")}, got ${typeOf(value)}`);
      return;
    }
  }
  if (typeof value === "string" && node.minLength !== undefined && value.length < node.minLength) {
    errors.push(`${pointer || "$"}: must contain at least ${node.minLength} character(s)`);
  }
  if (typeof value === "number" && node.minimum !== undefined && value < node.minimum) {
    errors.push(`${pointer || "$"}: must be at least ${node.minimum}`);
  }
  if (Array.isArray(value)) {
    if (node.minItems !== undefined && value.length < node.minItems) {
      errors.push(`${pointer || "$"}: must contain at least ${node.minItems} item(s)`);
    }
    if (node.items) {
      value.forEach((item, index) => {
        checkSchemaNode(node.items, item, `${pointer}[${index}]`, root, errors);
      });
    }
  }
  if (value && typeof value === "object" && !Array.isArray(value)) {
    if (node.required) {
      node.required.forEach(key => {
        if (!Object.prototype.hasOwnProperty.call(value, key)) {
          errors.push(`${pointer || "$"}: missing required property ${key}`);
        }
      });
    }
    if (node.properties) {
      Object.entries(node.properties).forEach(([key, child]) => {
        if (Object.prototype.hasOwnProperty.call(value, key)) {
          checkSchemaNode(child, value[key], `${pointer}.${key}`, root, errors);
        }
      });
    }
    if (node.additionalProperties === false && node.properties) {
      Object.keys(value).forEach(key => {
        if (!Object.prototype.hasOwnProperty.call(node.properties, key)) {
          errors.push(`${pointer || "$"}: unexpected property ${key}`);
        }
      });
    }
  }
}

export function validateSchema(schema, data) {
  const errors = [];
  checkSchemaNode(schema, data, "$", schema, errors);
  return errors;
}

function collectIds(items, label, errors) {
  const ids = new Set();
  (items || []).forEach((item, index) => {
    if (!item || typeof item.id !== "string") return;
    if (ids.has(item.id)) errors.push(`$.${label}[${index}]: duplicate id ${item.id}`);
    ids.add(item.id);
  });
  return ids;
}

export function validateReferences(doc) {
  const errors = [];
  const provenanceIds = collectIds(doc.provenance, "provenance", errors);
  const stepIds = collectIds(doc.steps, "steps", errors);
  const componentIds = collectIds(doc.components, "components", errors);
  const defectIds = collectIds(doc.defects, "defects", errors);
  const occurrenceIds = collectIds(doc.occurrences, "occurrences", errors);
  const contextIds = collectIds(doc.testingContexts, "testingContexts", errors);
  const runIds = collectIds(doc.runs, "runs", errors);
  collectIds(doc.remediation, "remediation", errors);

  function requireRef(value, set, label, pointer, nullable = false) {
    if (nullable && value === null) return;
    if (typeof value !== "string" || !set.has(value)) {
      errors.push(`${pointer}: ${label} reference does not resolve (${JSON.stringify(value)})`);
    }
  }

  requireRef(doc.journey.provenanceId, provenanceIds, "provenance", "$.journey.provenanceId");
  doc.steps.forEach((step, i) => {
    requireRef(step.provenanceId, provenanceIds, "provenance", `$.steps[${i}].provenanceId`);
    step.componentIds.forEach((id, j) => requireRef(id, componentIds, "component", `$.steps[${i}].componentIds[${j}]`));
  });
  doc.components.forEach((component, i) => {
    requireRef(component.provenanceId, provenanceIds, "provenance", `$.components[${i}].provenanceId`);
    component.usedByStepIds.forEach((id, j) => requireRef(id, stepIds, "step", `$.components[${i}].usedByStepIds[${j}]`));
  });
  doc.defects.forEach((defect, i) => {
    requireRef(defect.provenanceId, provenanceIds, "provenance", `$.defects[${i}].provenanceId`);
  });
  doc.occurrences.forEach((occ, i) => {
    requireRef(occ.defectId, defectIds, "defect", `$.occurrences[${i}].defectId`);
    requireRef(occ.stepId, stepIds, "step", `$.occurrences[${i}].stepId`);
    requireRef(occ.componentId, componentIds, "component", `$.occurrences[${i}].componentId`, true);
    requireRef(occ.runId, runIds, "run", `$.occurrences[${i}].runId`);
    requireRef(occ.testingContextId, contextIds, "testing context", `$.occurrences[${i}].testingContextId`);
    requireRef(occ.provenanceId, provenanceIds, "provenance", `$.occurrences[${i}].provenanceId`);
    if (occ.outcome === "manual-review" && occ.manualReviewStatus === null) {
      errors.push(`$.occurrences[${i}]: manual-review outcome needs a manualReviewStatus`);
    }
  });
  doc.runs.forEach((run, i) => {
    run.provenanceIds.forEach((id, j) => requireRef(id, provenanceIds, "provenance", `$.runs[${i}].provenanceIds[${j}]`));
    const task = run.taskOutcome;
    if (task.status === "not-measured") {
      ["denominator", "independentCompletion", "assistedCompletion", "blocked", "voluntaryAbandonment", "unknown"]
        .forEach(key => {
          if (task[key] !== null) errors.push(`$.runs[${i}].taskOutcome.${key}: not-measured runs must keep this null`);
        });
    }
    if (task.status === "measured") {
      if (!Number.isInteger(task.denominator) || task.denominator <= 0) {
        errors.push(`$.runs[${i}].taskOutcome.denominator: measured runs need a positive denominator`);
      }
      ["independentCompletion", "assistedCompletion", "blocked", "voluntaryAbandonment", "unknown"]
        .forEach(key => {
          if (!Number.isInteger(task[key]) || task[key] < 0) {
            errors.push(`$.runs[${i}].taskOutcome.${key}: measured runs need non-negative counts`);
          }
        });
    }
  });
  doc.remediation.forEach((rem, i) => {
    rem.defectIds.forEach((id, j) => requireRef(id, defectIds, "defect", `$.remediation[${i}].defectIds[${j}]`));
    requireRef(rem.beforeRunId, runIds, "run", `$.remediation[${i}].beforeRunId`, true);
    requireRef(rem.afterRunId, runIds, "run", `$.remediation[${i}].afterRunId`, true);
    rem.evidenceProvenanceIds.forEach((id, j) => requireRef(id, provenanceIds, "provenance", `$.remediation[${i}].evidenceProvenanceIds[${j}]`));
    if (rem.status === "verified" && (!rem.beforeRunId || !rem.afterRunId)) {
      errors.push(`$.remediation[${i}]: verified remediation needs both before and after runs`);
    }
  });

  return errors;
}

export function validateJourneyEvidence(doc, schemaPath = path.join(import.meta.dirname, "journey-evidence.schema.json")) {
  let schema;
  try {
    schema = JSON.parse(fs.readFileSync(schemaPath, "utf8"));
  } catch (error) {
    return { valid: false, errors: ["schema could not be read: " + error.message] };
  }
  const errors = validateSchema(schema, doc);
  if (errors.length === 0) errors.push(...validateReferences(doc));
  return { valid: errors.length === 0, errors };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const file = process.argv[2];
  if (!file) {
    console.error("Usage: node validate-journey-evidence.mjs <document.json>");
    process.exit(2);
  }
  const doc = JSON.parse(fs.readFileSync(file, "utf8"));
  const result = validateJourneyEvidence(doc);
  console.log(result.valid ? "VALID" : "INVALID");
  result.errors.forEach(error => console.log("  -", error));
  if (!result.valid) process.exitCode = 1;
}
