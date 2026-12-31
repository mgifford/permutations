# Journey validation protocol: Record a Goose Sighting

**Phase 5 protocol for issue #9. Status: protocol and technical fixture checks only. No participant
sessions have been run, no human outcomes have been observed, and no participant data exist.**

This protocol separates technical verification of a fixture from participant evidence. A passing
automated check cannot establish that a person can finish a journey, and a participant’s report
cannot establish conformance for every page. The two evidence streams are analysed separately and
then compared only where their definitions match.

## 1. Sources and versions

| Item | Value |
|---|---|
| Candidate task | Record a Goose Sighting, journey `JRN-001`, “Report a goose sighting” |
| Task objective | Successfully submit a fictional goose sighting and receive a confirmation. |
| Source repository | <https://github.com/mgifford/record-a-goose-sighting> |
| Pinned commit | `7f78923ec5c593bf96dbe1d16519850295bafabd` |
| Source licence | MIT |
| Local data snapshot | [`goose-phase5-snapshot.json`](goose-phase5-snapshot.json) |
| Condition specification | [`goose-conditions.json`](goose-conditions.json) |
| Technical check record | [`goose-technical-checks.md`](goose-technical-checks.md) |
| Baseline scenario | `SCN-BASELINE-CHROMIUM-001` |
| Keyboard scenario | `SCN-KEYBOARD-GOOSE-001` |
| Protocol date | 2026-12-31 |

The snapshot is a subset of Goose data, not a modified copy of the Goose application. The source
repository remains authoritative. Any change to the task, pinned commit, barrier IDs or condition
fixtures requires a new protocol version.

## 2. Hypotheses and predictions

These are hypotheses to test, not findings. Numerical predictions use the project's stated
illustrative assumptions: a 1% error chance per independent step and a 20-second illustrative
encounter cost. The actual Goose journey has declared defects rather than a measured 1% per-step
rate, so the 1% arithmetic is a comparison point, not a prediction about Goose users.

| ID | Hypothesis | Model prediction | What would challenge it |
|---|---|---|---|
| H1 | A clean six-step baseline has higher independent completion than an otherwise comparable route with one blocker | Baseline: completion expected with no declared barrier. One blocker: the affected route cannot complete at the barrier. | A participant completes unaided despite the declared blocker, or the clean baseline is not completed unaided. |
| H2 | Repeating one recoverable barrier five times creates five encounters but one unique defect | 5 encounters, 1 unique defect; no terminal stop merely because the barrier repeats. Extra time is 5 × the assumed encounter cost (100 s in the illustration). | Repetition produces a terminal stop without a modelled capacity rule, or a single unique defect is counted as five independent defects. |
| H3 | Five distinct recoverable barriers and one repeated five times can have the same encounter count but different effort and abandonment patterns | Both: 5 encounters. Distinct: 5 unique defects. Repeated: 1 unique defect. Time illustration: 100 s for each. | Observed time, assistance or abandonment is identical despite different barrier diversity, or diversity has no effect in a larger sample. |
| H4 | An accessible alternative can preserve completion while the original route remains blocked for someone | Alternative route: completion is possible; the barrier still counts. No guarantee for every person. | No participant can use the alternative, or the alternative removes the original barrier instead of providing a route. |
| H5 | A shortened clean route has a lower illustrative chance of meeting an error than a longer clean route | Six steps at 1% per independent step: about 5.85%. Three steps: about 2.97%. | The shortened route produces more observed errors or lower completion, or the route is not comparable in objective and required information. |
| H6 | Automated checks miss keyboard and effort barriers that participants meet | The keyboard blocker at `JRN-001-S02` is not reported by an axe scan; the same scan reports other declared barriers. | A scan detects the keyboard blocker, or a clean scan corresponds to all participants completing unaided. |

**Model assumptions that must be visible in every comparison:** the 1% rate is invented for
teaching; the 20-second cost is invented; independence is an assumption; the capacity and effort
rules are illustrative; “meeting an error” is not “being blocked”. If a predicted direction is
not observed, the discrepancy is recorded rather than explained away.

## 3. Seven comparable conditions

Every condition asks for the same objective, uses the same entry point when available, and records
the same outcome fields. The full machine-readable definitions are in
[`goose-conditions.json`](goose-conditions.json). The conditions are specifications, not claims
that the Goose repository already contains equivalent fixtures.

| Condition ID | Label | Required route | Stable barrier IDs | Predicted encounters / unique defects | Predicted completion or stop | Fixture availability |
|---|---|---|---|---|---|---|
| `GOOSE-COND-BASELINE` | Baseline, no declared barriers | 6 steps | none | 0 / 0 | Completion expected with no barrier | **Missing clean baseline** |
| `GOOSE-COND-ONE-BLOCKER` | One blocker | 6 steps | `geese-tabindex` | 1 / 1 | Route stops at `JRN-001-S02` for the affected keyboard user | **Partial**: barrier exists, not isolated |
| `GOOSE-COND-FIVE-RECOVERABLE` | Five recoverable barriers | 6 steps | `start-focus-style`, `start-ambiguous-link`, `start-new-tab`, `geese-low-contrast`, `goose-type-placeholder` | 5 / 5 | Completion possible if recovery succeeds; 100 s illustrative extra time | **Missing controlled variant** |
| `GOOSE-COND-ONE-REPEATED-FIVE` | One recoverable barrier repeated five times | 6 steps | `geese-low-contrast` repeated five times | 5 / 1 | Completion possible if recovery succeeds; 5 encounters, 1 unique defect; 100 s illustrative extra time | **Missing controlled variant** |
| `GOOSE-COND-FIVE-DISTINCT` | Five distinct recoverable barriers | 6 steps | same five IDs as the five-recoverable condition | 5 / 5 | Completion possible if recovery succeeds; 100 s illustrative extra time | **Missing controlled variant** |
| `GOOSE-COND-ACCESSIBLE-ALTERNATIVE` | Accessible alternative for the same objective | 6 steps | `geese-tabindex`; alternative route required | 1 / 1 | Completion possible via the alternative; the barrier still counts | **Contested / not reproduced** |
| `GOOSE-COND-SHORTENED` | Shortened route, no declared barriers | 3 steps | none | 0 / 0 | Completion expected with no barrier; fixed independent chance about 2.97% vs 5.85% for six steps | **Missing controlled variant** |

The three-step shortened route is a protocol specification for a future fixture, not an existing
Goose route. The five recoverable barrier IDs are all declared in Goose data; the fact that they
exist somewhere in the journey does not make them an isolated controlled condition.

The accessible-alternative claim is deliberately marked contested. A review comment on issue #11
said that pressing Enter on a radio button still submits the form. The Chrome 159 technical check
did not reproduce that behaviour; it remains an open fixture question, not a known workaround.

## 4. Task definition and outcome fields

**Task instruction for every condition:** “Start at the supplied entry point. Using the fictional
information in the condition pack, try to submit a goose sighting and reach the confirmation. Stop
when you have finished, when you choose to stop, or when you cannot continue. You may use your own
assistive technology and any access method you normally use. You do not have to finish.”

Record separately for each participant and condition:

- independent completion (finished without another person’s help);
- assisted completion (another person intervened);
- blocked (no usable path could be found);
- voluntary abandonment (chose to stop without being blocked);
- unknown (evidence insufficient or session interrupted);
- elapsed time and extra attempts, labelled as observed time and attempts;
- assistance events and who provided help;
- barrier ID(s) encountered, using the Goose stable IDs;
- whether the participant noticed a barrier, ignored it, recovered, changed device, asked for help,
  or stopped;
- browser, operating system, input method, assistive technology, versions and relevant settings;
- evidence completeness and any missing fields.

Do not turn these fields into a single pass/fail or an accessibility score.

## 5. Participant protocol

This protocol is coordinated with issue #12 and the comprehension protocol in
[`../comprehension-testing.md`](../comprehension-testing.md). It must be reviewed for accessibility,
consent and payment before recruitment. No recruitment has started.

### Participation, consent and payment

- Include people with a range of disabilities and access methods, including keyboard-only, screen
  reader, magnification, switch or voice-control users where available; include people with
  cognitive or learning disabilities and people with different levels of technical experience.
- Participation is voluntary. A participant may skip any condition or stop at any time without a
  reason and still receive the agreed payment.
- Explain the purpose, time, conditions, data handling, retention, anonymity, credit options and
  withdrawal route in plain language before consent. Provide the information in the participant’s
  preferred format.
- Agree compensation and access costs with the maintainer before recruitment. Pay for the agreed
  session even if the participant stops early. Do not make payment depend on positive findings.
- Obtain consent before recording or observing. Do not collect diagnoses, medical information,
  contact details, account credentials or other personal data that the protocol does not need.

### Session and stopping rules

- Offer the session in a remote or in-person format and with communication support as needed.
- Provide the task and fictional information in advance if the participant prefers.
- Let the participant use their own device, browser and assistive technology where possible.
- Do not impose a time limit to earn payment. End a session at the participant’s request, after the
  agreed maximum duration, or if the participant shows distress or difficulty that they do not
  want to continue. The facilitator must not pressure completion.
- A condition may end when the participant reaches confirmation, says they cannot continue, or
  chooses to stop. Record which occurred.
- Allow breaks and a reset between conditions. Use the Goose reset strategy: clear site data for
  the origin or use a fresh private context; clear the `goose-session` storage key.

### Counterbalanced order

Use a pre-agreed balanced order so no condition always appears first or after a particular
condition. A Latin-square or randomized balanced schedule is acceptable; record the assigned order
and any deviations. Do not change the order during a session to obtain a desired result. Report
order and learning effects as possible confounders. The baseline, blocker, repeated, distinct,
alternative and shortened conditions should each appear in more than one position if the sample
allows.

### Privacy and retention

- Use a participant code. Keep the linking key outside GitHub and outside the research record.
- Keep raw notes, recordings and identifiable consent records in an access-controlled location
  agreed with the maintainer. Do not put them in GitHub issues, pull requests or the repository.
- Publish only anonymized, aggregate or consent-approved observations.
- Record the retention date and deletion owner before the first session. Delete identifiable data
  on that schedule. A suggested default is to delete recordings and linking keys 90 days after the
  final report, unless the participant agrees to a different period.
- Do not publish small-cell demographic combinations that could identify a participant.

## 6. Comparison and reporting

For each condition, report:

- the number of participants who started and the denominator for each outcome;
- counts and proportions for independent completion, assisted completion, blocked, voluntary
  abandonment and unknown, with the raw numerator and denominator;
- time and attempts with the unit, median and range rather than only a mean when the sample is
  small;
- assistance events and who supplied help;
- barriers encountered and whether they were recovered;
- missing data, exclusions and reasons;
- participant/context description at the level needed to interpret the result, without identifying
  details.

Do not generalize beyond the tested browser, device, assistive technology, task and participant
contexts. Do not convert a small participant sample into a population rate. Report uncertainty as
a range or a cautious statement of what the small sample does and does not support. Do not claim
statistical significance unless the design and sample support it.

Compare the observed result with the prediction by condition. When a prediction and observation
differ, record the discrepancy in [`goose-discrepancy-log.md`](goose-discrepancy-log.md) with the
observed evidence and a proposed explanation. A difference in browser, fixture, participant access
method or task interpretation is a possible explanation to investigate, not a reason to discard
the observation.

## 7. What the available technical checks establish

The 2026-12-31 technical run is recorded in
[`goose-technical-checks.md`](goose-technical-checks.md). It establishes only that:

- the pinned JRN-001 data has six steps and 19 unique declared defect references;
- the present deployed JRN-001 routes produce the axe results recorded there;
- the Continue control at `JRN-001-S02` has `tabindex="-1"` and was not reached in a Chrome Tab
  walk;
- the Enter-on-radio alternative claimed earlier did not reproduce in that run;
- most of the seven controlled conditions do not yet have comparable fixtures.

It does not establish that any person completed, was blocked, gave up, needed help or spent a
particular amount of time. Human validation remains outstanding.

## 8. Current outstanding work

1. Build or obtain the missing controlled fixtures for the seven conditions, without changing the
   published Goose task or hiding the declared defects.
2. Review the accessible-alternative claim and fix the discrepancy between issue #11 and the
   browser evidence.
3. Obtain review of the participant protocol, compensation and consent materials before recruiting.
4. Run accessible, compensated participant sessions, record anonymized findings, update the
   discrepancy log and revise the model or its stated limits where the evidence requires it.
5. Keep issue #9 open until participant research is completed or explicitly deferred. Do not
   present the technical checks as human validation.
