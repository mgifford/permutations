# Downstream adoption instructions

This pilot stays inside `mgifford/permutations`. No downstream repository was modified, and no
downstream issue or pull request was filed for Phase 6. The links below point to existing public
repositories and evidence; they are not adoption claims.

The pilot uses the public data and pull-request evidence it can access. It does not assume that any
downstream project has accepted the schema.

## Open Scans

**Source:** <https://github.com/mgifford/open-scans> at commit
`c5280f58788031d4912e6d138dc470a9d045f087`.

**What this pilot uses:** the `a11y-observation/1` shape of `observations.json`, including engine
name/version/rule, outcome, test context, target, pattern and occurrence fingerprints, and
`rawEvidenceRef`.

**Adoption instructions:**

1. Keep `observations.json` as the input. Do not make the journey pilot require a new scan.
2. Use the pattern fingerprint display ID as the root-defect ID when one is present. Keep every
   occurrence as an encounter under that root defect.
3. Map outcomes explicitly: failed → reported-failure, passed → reported-pass, cantTell →
   needs-review, advisory → advisory, inapplicable → not-applicable, skipped/not-executed →
   untested, missing or failed execution → unknown.
4. Map a manual-review record to `manual-review`; do not silently treat it as failed or passed.
5. Map URLs to journey steps with a reviewed mapping file, not a guess. Keep unmapped URLs unknown.
6. Preserve the scan tool version and rule ID. Do not fill unknown OS, input method or
   assistive-technology context from another run.
7. Link a scan run to a journey run independently. A scan run does not establish a human completion
   outcome.

**Remaining work:** a report-level `report.json` without `observations.json` currently has only
aggregate counts and no per-occurrence detail. A future adapter should publish coverage and
unknowns without inventing occurrences. The local Open Scans import example is synthetic; it has
not been tested against a full public report export. A pinned real export is needed.

**Existing evidence:** Open Scans adapters and observation schema are in the source repository;
this pilot only reads their public shape. No Open Scans code change is proposed here.

## Vital Core

**Source:** <https://github.com/mgifford/vital-core> at commit
`28b1c6138c18f41afe07bbed04dc20bc35fae715`.

**Adoption instructions:** follow [`vital-core-mapping.md`](vital-core-mapping.md). Map
`finding_id`/`finding_ref` to root defects and `occurrence_id`/`observation_id` plus explicit URLs
to occurrences. Map configured shared components, preserve missing per-page contexts as null, and
never turn absence from a findings list into a pass.

**Remaining work:** no Vital Core adapter is implemented. The mapping needs a pinned fixture test
and review of the real weekly findings payload. The source does not supply a per-page browser/OS/
input/AT context, remediation status or task outcome; those must stay unknown or be supplied by a
separate evidence source.

## Drupal Core Lab

**Source:** <https://github.com/mgifford/drupal-core-lab> at commit
`1abcf0e160c5ef2c6c925cef08ab151e6081b56c`.

**Relevant example:** the Lab compares Drupal before/after changes and has issue folders with
paired captures and evidence, for example the public issue #3614747 record at
`reports/issues/3614747/`. That is an in-line form error example, not the component example used
by this pilot. The pilot uses Design System Lab for the shared-component comparison.

**Adoption instructions:** expose a small journey-evidence export beside an issue's summary:

- component IDs and versions, including the CSS/JS files or patch commits;
- affected step IDs and the user action in each step;
- before and after runs, with browser, OS, viewport, input method and assistive-technology status;
- root defect IDs, occurrences, remediation status and residual risks;
- manual and screen-reader evidence as separate records;
- no task-completion claim unless there is participant evidence.

**Remaining work:** no export exists yet and no Drupal Core Lab file was changed. A future
proposal should identify the owning issue/folder schema and test that the export preserves
unknown and untested states. Drupal's existing before/after evidence must not be converted into a
passing score.

## Design System Lab

**Source:** <https://github.com/mgifford/design-system-lab> at commit
`e68aad73e7e9c2f4f3f62ae797e6f27afe477cb2`.

**Example used:** PR #12, “Restore accordion plus and minus icons in the lab theme”. The pilot
models the shared accordion component before and after the icon fix, three before failure
occurrences, three after pass occurrences, a pending manual review and untested cross-browser/AT
work. See [`examples/design-system-lab-accordion.json`](examples/design-system-lab-accordion.json).

**Adoption instructions:**

1. Add a journey-evidence export or link beside the comparison evidence, not inside the rendered
   component.
2. Record the root defect once and retain separate actions/states as occurrences.
3. Include both before and after runs and the residual risks.
4. Keep manual, screen-reader and untested states as explicit rows.
5. Do not equate a passing icon assertion with task completion or conformance.

**Remaining work:** no Design System Lab change is included. The pilot relies on the PR's reported
focused test evidence, not an independent rerun. A downstream proposal should define an exported
JSON artifact and test round trips against the published fixture. The existing manual review,
full build/suite, Firefox/WebKit, MCP, Guidepup and human assistive-technology gaps remain open.

## Shared limits

- Phase 5 participant validation is outstanding. No downstream repository should cite this pilot
  as evidence of human task outcomes.
- The schema's examples are synthetic or derived from public PR evidence. They are not a
  representative sample of services or disabled people.
- No downstream repository has adopted this format. Each proposal needs its own owner, review and
  tests.
