# Record a Goose Sighting: discrepancy log

**Status: no participant observations yet.** The “observed” columns are intentionally blank. Do
not fill them with invented results. Technical discrepancies found on 2026-12-31 are recorded
separately below.

This log supports issue #9 and the protocol in
[`journey-validation-protocol.md`](journey-validation-protocol.md). Participants, conditions and
barrier IDs are defined there. The pinned Goose fixture is commit
`7f78923ec5c593bf96dbe1d16519850295bafabd`.

## 1. Participant comparison record

One row per condition. Observed fields remain empty until a participant session is completed and
anonymized. Participant codes must not be linkable to identities in this repository.

| Condition | Predicted completion / stop | Predicted encounters / unique defects | Predicted extra time (illustrative) | Observed participants (N) | Independent completion | Assisted completion | Blocked | Voluntary abandonment | Unknown | Observed time | Observed retries / assistance | Missing data or limitation |
|---|---|---|---:|---:|---|---|---|---|---|---|---|---|---|
| `GOOSE-COND-BASELINE` | Completion expected with no declared barrier | 0 / 0 | 0 s | — | — | — | — | — | — | — | — | Fixture missing |
| `GOOSE-COND-ONE-BLOCKER` | Affected keyboard route stops at `JRN-001-S02` | 1 / 1 | 20 s | — | — | — | — | — | — | — | — | Barrier exists, not isolated |
| `GOOSE-COND-FIVE-RECOVERABLE` | Completion possible if recovery succeeds | 5 / 5 | 100 s | — | — | — | — | — | — | — | — | Fixture missing |
| `GOOSE-COND-ONE-REPEATED-FIVE` | Completion possible if recovery succeeds; one unique defect repeated | 5 / 1 | 100 s | — | — | — | — | — | — | — | — | Fixture missing |
| `GOOSE-COND-FIVE-DISTINCT` | Completion possible if recovery succeeds | 5 / 5 | 100 s | — | — | — | — | — | — | — | — | Fixture missing |
| `GOOSE-COND-ACCESSIBLE-ALTERNATIVE` | Completion possible via a usable alternative | 1 / 1 | 20 s | — | — | — | — | — | — | — | — | Alternative contested / missing |
| `GOOSE-COND-SHORTENED` | Completion expected with no declared barrier | 0 / 0 | 0 s | — | — | — | — | — | — | — | — | Fixture missing |

**Denominators:** report the number who started each condition as the denominator and the number
in each outcome category as the numerator. Report missing responses separately; do not treat
missing as unknown outcome unless the evidence genuinely does not show what happened. With few
participants, report raw counts and the small sample size, not a population percentage.

**Uncertainty:** no participant estimate is published yet. With small samples any percentage would
have wide uncertainty and would not generalise beyond the tested task, access method, browser,
device and context.

**Missing data:** all human outcome cells are missing because no sessions have run. Missing
controlled fixtures are listed in the condition table and the technical check record.

## 2. Technical discrepancies observed on 2026-12-31

These are technical observations, not participant findings. Details, versions and limits are in
[`goose-technical-checks.md`](goose-technical-checks.md).

| ID | Observation | Evidence | Effect on the protocol | Follow-up |
|---|---|---|---|---|
| TD-01 | JRN-001 has six pages and 19 declared defects. An axe scan found additional issues on JRN-001 routes that are not referenced by the JRN-001 step list. | `region` on `steps/start/`; `meta-viewport` on `steps/goose-type/`; `image-alt` on `steps/check-your-answers/`; additional `image-alt` and `link-name` on `steps/end/`. Some have records elsewhere in the Goose registry. | A route-level scan is not the same as the declared journey defect set. Comparisons must use the pinned fixture and a declared condition, not an ad hoc scan. | Ask Goose maintainers to decide whether these are Easter eggs, shared-shell findings or missing journey references. Do not change Goose from this repository. |
| TD-02 | The keyboard blocker at `JRN-001-S02` was not reached by a Chrome Tab walk and was not reported by the axe scan. | Continue has `tabindex="-1"`; 20 Tab stops did not reach it; axe reported only colour contrast and missing title on that route. | Confirms the need to separate automated coverage from keyboard observation. The blocker condition is available only as a partial fixture. | Build a controlled keyboard-only fixture with a clean comparison page. |
| TD-03 | The suggested Enter-on-radio alternative did not reproduce. | Chrome 159 headless, macOS 27.3, selected yes radio focused and sent Enter; URL stayed at `steps/geese-liked/`. Space also did not submit. | The accessible-alternative condition is contested and cannot be treated as a known workaround. | Recheck with human keyboard testing and additional browsers before changing the condition or the Goose fixture. |
| TD-04 | Most of the seven comparable conditions do not have isolated fixtures in the pinned Goose commit. | The availability table in `goose-conditions.json` marks clean baseline, five recoverable, repeated, five distinct and shortened as missing controlled variants. | Only the baseline journey and a partial keyboard blocker are available technically. Participant comparison of the seven conditions cannot start as a controlled design. | Agree controlled fixture work in Goose; keep the protocol version pinned until fixtures exist. |

## 3. Statement of limits

- The technical check is one browser, one operating system, one viewport, one colour scheme and no
  assistive technology. It does not establish human effort, recovery, assistance or abandonment.
- No participant sessions have been conducted. No percentages, significance tests or claims about
  disabled people are derived from this log.
- The accessible-alternative claim is unresolved. The absence of a reproducible alternative is not
  proof that no participant could find one.
- The protocol’s predictions are illustrations from stated assumptions, not forecasts for a real
  service or all disabled people.

## 4. Next entries

Add participant findings only after an approved, accessible, compensated session has been
completed and the data have been anonymized. Each entry should give the condition, participant
code, intended understanding or predicted outcome, observed outcome, evidence, proposed
explanation, change made and retest result. Keep identifiable data out of GitHub.
