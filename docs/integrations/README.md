# Phase 6 integration pilot

**Phase 5 validation limit:** human participant validation is outstanding. Most controlled Goose
fixtures are missing and no measured task-completion outcome exists. This pilot does not convert a
scheduled scan or an automated pass into a probability that someone will be excluded.

## Start here

- [Accessible HTML pilot](phase-6-pilot.html) — the overview, tables and links to the examples.
- [Journey evidence schema](journey-evidence.schema.json) — the versioned JSON Schema, version
  `permutations-journey-evidence/1`.
- [Example Design System Lab accordion evidence](examples/design-system-lab-accordion.json) —
  shared component before/after remediation, with affected steps and residual risks.
- [Open Scans input](examples/open-scans-input.json),
  [mapping](examples/open-scans-step-map.json), and
  [imported output](examples/open-scans-imported.json) — an offline import example.
- [Procurement teaching exercise](procurement-teaching-exercise.md) — required task, alternative
  route, manual checks, evidence expectations and review rubric.
- [Vital Core mapping](vital-core-mapping.md) — documented mapping; no adapter is implemented.
- [Downstream adoption](downstream-adoption.md) — instructions and remaining work for each related
  repository.
- [Local validator](validate-journey-evidence.mjs) and [offline importer](import-open-scans.mjs).

## What the examples preserve

The format keeps separate records for journeys, steps, shared components, root defects, encounters,
testing contexts, tool versions, provenance and remediation status. It accepts reported failure,
reported pass, needs review, manual review, untested, unknown, not applicable and advisory outcomes.
Unknown evidence is not converted into a pass.

The Open Scans import example contains three root defects and six occurrences. Two occurrences of
one shared-header defect stay separate encounters under one root defect. The example preserves
needs-review, manual-review, untested and unknown states and leaves task outcomes not measured.

The Design System Lab example records three before failures, three after passes, one pending manual
review and one untested residual check. Every run has a `not-measured` task outcome. Passing icon
assertions are not treated as task completion or as a WCAG conformance claim.

## Validation

- `node docs/integrations/validate-journey-evidence.mjs <file.json>` validates the schema subset and
  cross-references.
- Bad fixtures cover an unsupported version, a missing provenance reference and an unknown outcome.
- The Phase 6 harness is part of `cd .verify && npm run all`.
- A Chrome 159 / axe-core 4.14 scan of the static HTML pilot page reported no violations on
  2026-12-31. That is an automated check, not a conformance or user-understanding claim.

## Downstream work

No repository outside `permutations` was modified. The pilot links to existing public evidence and
records proposed adoption work for Open Scans, Vital Core, Drupal Core Lab and Design System Lab in
[downstream-adoption.md](downstream-adoption.md). No downstream issue or pull request was filed for
this Phase 6 pilot.
