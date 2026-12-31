# Vital Core mapping

The pilot's executable offline importer uses **Open Scans** observations. This document records how a future Vital Core adapter should map the same public concepts. No Vital Core adapter is implemented in the pilot.

## Source format

Vital Core publishes a domain snapshot and weekly findings payloads. The fields used here were
checked against the public repository at commit `28b1c6138c18f41afe07bbed04dc20bc35fae715` and the
fixtures under `tests/fixtures/performance-evidence/`. Vital Core is not a task-completion
measurement.

## Mapping to `permutations-journey-evidence/1`

| Our field | Vital Core source | Mapping rule and limit |
|---|---|---|
| `documentId` | `domain` / `key`, `generated_at`, snapshot or week | Generate a stable document ID from the source identifier, payload version and timestamp. Record the source location in provenance. |
| `journey` | `scope_of_analysis.page_families` or the consumer's journey catalogue | Vital Core page families are configured route groups. They are not a measured journey, and a consumer must still supply objectives, steps, required information and alternative routes. |
| `steps` | `reporting.distinct_urls.sample`, page-family `urls`, or a consumer mapping | Map URLs to stable step IDs with an explicit mapping file. An unmapped URL stays an unknown step reference, not a guessed step. Vital Core publishes URL samples, not a complete inventory. |
| `components` | `scope_of_analysis.shared_components.components` and `scope_of_analysis.component_groups.groups` | Map configured component IDs to shared-component records. Normalise a leading `component:` as the Open Scans adapter does. Confidence is a configured/automated signal, not proof that every instance is the same implementation. |
| `defects` | `findings[].finding_id` or `finding_ref` | Use the grouped finding ID as the root defect. Do **not** create one root defect per URL or occurrence. |
| `occurrences` | `findings[].occurrence_id` or `observation_id` plus `reporting.distinct_urls.sample` | Retain one occurrence per explicit URL/observation. If a payload has no occurrence-level URL, record one occurrence with the page family unresolved and mark the step link unknown rather than inventing one occurrence per sampled URL. |
| testing context | No per-page browser, OS, viewport, input method or assistive-technology context in the snapshot payload | Preserve these as `null` or `unknown`. Do not fill them from a different run or assume the environment. |
| tool | `findings[].engine`, `rule_id`, `rule_label` | Record engine and rule. Use `null` for the engine version when the payload does not carry one; do not copy a version from another source. |
| outcome | `findings[]` entry, `reporting`, and any review/observation fields | A finding is an engine observation, not automatically a confirmed failure. Map an explicit engine failure to `reported-failure`; map `cantTell`/manual or unverified records to `needs-review` or `manual-review`; preserve unknown and untested values. Do not convert absence from a findings list into a pass. |
| `provenance` | Snapshot `generated_at`, source location, repository, commit, week | Record the real source URI and retrieval time. A local file path can be recorded as a fixture source; a public URL can be recorded as a network source. |
| `remediation` | Not present in the snapshot/findings payload | Leave remediation `unknown` or omit a remediation claim. A later source must provide the before/after evidence. |
| `runs` | `week` and snapshot/run metadata | Record a run as technical evidence only. `taskOutcome.status` remains `not-measured` unless validated participant evidence exists. |
| `validationLimits` | Source limitations plus this project's Phase 5 status | Always carry the Phase 5 warning: participant validation is outstanding and most controlled fixtures are missing. |

## States that must not be flattened

- A page missing from `reporting.distinct_urls.sample` is **not a pass**; it is unknown or outside
  the sample.
- An absent finding is not an explicit pass unless the source records an explicit pass for that
  target and rule.
- A `cantTell`, an engine failure, a skipped scan or a missing context stays `needs-review`,
  `unknown` or `untested`.
- A shared component identified by a configured signature is not proof that every use is the same
  code or the same experience.
- A scan result never establishes task completion, effort, assistance or abandonment.

## Example status

The pilot does not claim a working Vital Core adapter. The mapping above is a design contract for
a future adapter and should be tested against a pinned Vital Core payload before adoption. The
Open Scans importer and its fixtures are the executable reference for the common model.

## Provenance

- Vital Core repository: <https://github.com/mgifford/vital-core>
- Checked commit: `28b1c6138c18f41afe07bbed04dc20bc35fae715`
- Example payloads examined: `tests/fixtures/performance-evidence/vital-core-snapshot.json` and
  `tests/fixtures/performance-evidence/vital-core-findings.json` in the Open Scans repository at
  commit `c5280f58788031d4912e6d138dc470a9d045f087`.
- The Open Scans adapter at the same commit (`scanner/adapters/vital-core.mjs`) was read as prior
  art. Its evidence model is for performance evidence, not this journey-evidence schema.
