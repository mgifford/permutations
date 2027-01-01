# Permutations & Digital Accessibility

> A 99 % score does not mean 99 % of people can complete a service. The score covers what a tool
> can test on one page. Whether an error stops a person is learned from people, not from the score.

**Live site: <https://mgifford.github.io/permutations/>**

---

## The vision of this project

Most accessibility communication fails for one of two reasons.

**It assumes the audience already thinks in systems.** We say "a journey is a serial system, so
component reliabilities multiply" to people who have never been taught that independent
probabilities combine by multiplication. The sentence is true and it lands on nothing.

**It assumes the audience already accepts the premise.** We say "99 % is not good enough" to
people whose entire mental model of accessibility is a Lighthouse score, a green badge, and a
press release. Without the arithmetic behind the claim, it reads as an opinion — and opinions
about accessibility are cheap.

This project addresses both, in that order. It teaches the arithmetic. It also states what the
arithmetic does **not** tell us about people.

### The argument, in five steps

1. **Counting multiplies.** Two coins give four ordered outcomes. Thirty coins give
   `2³⁰ = 1,073,741,824` ordered binary sequences. This is the counting principle, and it is
   teachable with no accessibility content at all. A permutation is an arrangement in a particular
   order.

2. **Independence means probabilities multiply.** If each of two independent things succeeds with
   probability `p`, both succeed with probability `p²`. If they are not independent, that rule does
   not apply.

3. **A public-service task can require a sequence of steps.** Applying for an Emergency Heating
   Assistance Benefit is modelled as 30 interactions across 4 stages. A required step with no
   usable path stops that route for that person. A page score does not test that path.

4. **A tool score is not an error rate.** A Lighthouse or axe score is not a measured chance that a
   required step contains an error. The teaching example instead **assumes** a 1 % chance of an
   error at each of 30 independent required steps. Then `0.99³⁰ = 73.97 %` of such journeys are
   free of error and **26.03 %** meet at least one error. That is a chance of meeting an error. It is
   not the share of people blocked, abandoned a task, or failed WCAG.

5. **Disability is common, and one diagnosis is not a capability test.** Roughly 1 in 4 US adults
   reports a disability (CDC, 28.7 %). Census measures more narrowly and finds 13.6 % of all ages.
   Prevalence rises with age. None of those figures tells us whether a particular person can use a
   particular control, and the project no longer turns them into a population prediction.

### What we are trying to change

The project's target is not a bad vendor. It is a **measurement failure**.

Component-level monitoring answers *"is this page broken?"* It is a good question and it is not
the question that matters. The question that matters is *"can this person finish the task?"* —
and that question cannot be answered by a per-page score, because the task has an exponent in it.

The other half of the failure is that a tool score is not an error rate. Automated tools check a
narrow part of the problem. Manual testing and people with disabilities bring evidence that no
scanner can produce. People with disabilities are experts on where a journey breaks, what it
costs, which workarounds are used, and what matters most.

Quality improvement cannot reach a person who has no path through a required step. A drag-only
upload with no keyboard or single-pointer alternative is not a lower score for that person. It is
a full stop on that route, and no amount of contrast fixing addresses it.

---

## What changed in Phase 0

Issue #4 withdrew several claims that the earlier versions of the pages made. The full record,
with old and new wording, units and source gaps, is in
[RESOURCES.md § Withdrawal record](RESOURCES.md#12-withdrawal-record-phase-0).

In summary:

- The old headline said a 99 % service "fails a quarter of the people". It now states a 26.03 %
  **chance of meeting at least one error** under stated assumptions. It does not infer a share of
  people blocked.
- The population-weighted completion model was **withdrawn**. It combined overlapping disability
  categories, assumed removal rates and a tool-coverage quotient that had no source. A selection of
  group examples remains as explicitly hypothetical scenarios.
- The quotient `componentP / catchRate` and its derived "true" risk were removed. No replacement
  adjustment factor was added.
- The "automated tools find 30–40 % of problems" claim was withdrawn. Sources count different
  things: success criteria or requirements, issues, planted barriers, or task completion. They are
  reported separately.
- Independence is no longer described as the conservative reading. With a 1 % marginal chance of an
  error at each of 30 steps, the chance of meeting at least one ranges from **1 % to 30 %**,
  depending on dependence. Independence gives 26.03 %. One perfectly correlated block of ten plus
  20 independent steps gives **19.03 %**.

### What changed in Phase 0B

Issue #17 reviewed plain language, numeracy and cognitive accessibility across both pages.

- Page one now opens with a benefit-application example and the consequence of meeting an
  inaccessible button. The project title and “just arithmetic” framing are no longer the first
  thing a reader meets.
- Lessons use familiar language first. Approximate quantities such as “about a 1 in 4 chance”
  precede precise figures such as 26.03%. Exact calculations remain available in optional
  disclosures.
- The six beats are presented as six short lessons in the interface. “Beat”, “persona” and other
  internal terms remain in code and labelled technical explanations where they are useful.
- Simulator controls, outcomes and summaries distinguish an error, a barrier, a recoverable cost,
  an energy stop and successful completion more plainly.
- `.verify/readability.mjs` now reuses shared helper functions, scans both pages and representative
  generated/error states, keeps the hard lesson/orientation limits, and reports advisory
  terminology and numeracy diagnostics separately.
- `docs/content/plain-language-review.md` records significant before/after decisions and unresolved
  issues. `docs/research/comprehension-testing.md` is a protocol only: no participants, findings or
  claims of understanding exist yet.

### What changed in Phase 5

Issue #9 asks the project to compare journey predictions with controlled tasks in
[Record a Goose Sighting](https://github.com/mgifford/record-a-goose-sighting), while keeping
technical checks separate from participant evidence.

- The protocol pins Goose commit `7f78923ec5c593bf96dbe1d16519850295bafabd` and defines seven
  comparable conditions: clean baseline, one blocker, five recoverable barriers, one repeated five
  times, five distinct barriers, accessible alternative and shortened route.
- The conditions name stable Goose barrier IDs and predictions from the project’s illustrative
  assumptions. Missing controlled fixtures are recorded as missing, not treated as available.
- A 2026-12-31 Chrome 159 technical run records axe results for the six JRN-001 routes, the
  `tabindex="-1"` keyboard blocker and a Tab walk that did not reach Continue.
- The suggested Enter-on-radio alternative did not reproduce in Chrome 159 and is marked contested.
- No participant sessions have been run. All observed human outcome fields remain blank, and
  issue #9 stays open.
- `.verify/goose-fixture-check.mjs` validates the pinned snapshot, the seven condition definitions,
  the stable barrier IDs and the illustrative arithmetic. It does not claim human validation.

### What changed in Phase 6

Issue #10 asks for a pilot integrating journey evidence with scanners, design systems and
procurement without converting scores into probabilities of exclusion.

- Added the versioned `permutations-journey-evidence/1` JSON Schema and a local validator.
- Added good and bad fixtures, including unsupported versions, missing provenance and unknown
  outcomes.
- Added an offline Open Scans observations importer. It deduplicates root defects by source pattern,
  retains every encounter and preserves needs-review, manual-review, untested and unknown states.
- Documented the equivalent Vital Core mapping without implementing an adapter.
- Added a shared-component before/after example from Design System Lab PR #12: three before
  failures, three after passes, pending human review and untested cross-browser and
  assistive-technology work.
- Added a procurement teaching exercise with a required task, alternative route, manual checks,
  evidence expectations and a review rubric that keeps WCAG conformance separate from measured task
  outcomes.
- Added an accessible static HTML pilot and a Phase 6 harness. No downstream repository was modified.
- Phase 5 human validation remains outstanding; no task-completion outcome is inferred from a
  passing scan.

---

## What is in this repository

| File | What it is |
|---|---|
| **[index.html](index.html)** | **The front door — page one.** Teaches counting, permutations and digital accessibility side by side, beat by beat. Each row is the same idea seen twice. With JavaScript disabled, all six beats are static and readable. |
| **[cumulative-accessibility-risk-simulator.html](cumulative-accessibility-risk-simulator.html)** | **Page two.** An explicitly illustrative 30-step, 4-stage journey simulation with selectable persona and costs, four defect mechanics, and first-class non-WCAG systemic barriers. It also carries the fixed 30-step arithmetic, the dependence bounds, the shared-element calculation, hypothetical group scenarios and the limits. |
| [README.md](README.md) | This file — the vision and the argument. |
| [AGENTS.md](AGENTS.md) | Instructions for AI coding agents working in this repository. |
| [ACCESSIBILITY.md](ACCESSIBILITY.md) | The project's accessibility commitment: scope, conformance status, testing strategy, known limitations. |
| [RESOURCES.md](RESOURCES.md) | Sources, standards references, prior art, and the withdrawal record behind the claims. |
| [docs/content/plain-language-review.md](docs/content/plain-language-review.md) | Phase 0B editorial audit, before/after decisions, and unresolved wording or model issues. |
| [docs/research/comprehension-testing.md](docs/research/comprehension-testing.md) | Protocol for voluntary, compensated comprehension testing with participants. No findings yet. |
| [docs/research/journey-validation-protocol.md](docs/research/journey-validation-protocol.md) | Phase 5 protocol for comparing journey predictions with Record a Goose Sighting fixtures. |
| [docs/research/goose-technical-checks.md](docs/research/goose-technical-checks.md) | Pinned Goose technical checks, browser versions and fixture gaps. No human outcomes. |
| [docs/research/goose-discrepancy-log.md](docs/research/goose-discrepancy-log.md) | Predicted-versus-observed comparison template and current technical discrepancies. |
| [docs/integrations/README.md](docs/integrations/README.md) | Phase 6 journey-evidence schema, offline import examples, shared-component comparison and procurement exercise. |
| [docs/retrospectives/2026-12-31-session.md](docs/retrospectives/2026-12-31-session.md) | Session lessons learned, cleanup record and recommended next steps. |
| [.verify/](.verify/) | Node + jsdom and real-browser harnesses asserting the pages, the arithmetic and the absence of withdrawn claims. |

Both HTML files are **self-contained**: no build step, no external requests, no server, no
framework. Open them directly from disk, or from the published site. Nothing about them depends
on GitHub Pages being available.

---

## Reading the two pages

### Page one — `index.html` (the conceptual page)

Six beats, revealed one at a time, with a "reveal everything" control. **Nothing is withheld** —
the content follows in order whether or not you press anything. With JavaScript disabled the beats
are all rendered by a `<noscript>` style; the slide deck and the interactive example are hidden
because they need JavaScript.

The beats can also present as a **full-screen slide deck**, one beat per screen, with a click
prompt and three ways out (Next/Back, "Skip to the full page", "Skip the intro"). The deck is
progressive enhancement: the beats exist once in the markup and are moved into it and back, so the
deck and the page cannot drift apart.

**One idea per column, per beat.** Each beat is deliberately small and written for a reader with
no maths background. Depth lives in the running example and the simulation, both optional. This is
enforced by harnesses, not by intention (see `.verify/readability.mjs`).

| Beat | The mathematics | Digital accessibility |
|---|---|---|
| 1 | Counting principle: choices multiply. 30 coins give `2³⁰` ordered sequences. A permutation is an arrangement in order. | Accessibility is about people, not checkboxes. Disability is common, not a fixed minority. |
| 2 | Independence: `½ × ½ = ¼` | POUR names four logical requirements, not four scores to average. |
| 3 | `0.99³⁰ = 0.7397`, so 26.03 % of such journeys meet at least one error | A benefit form is a sequence of required steps. |
| 4 | The rule scales; 99.9 % per step raises all-clear from 73.97 % to 97.04 % | Disability is permanent, temporary, or situational. |
| 5 | Not every error is a wall: three kinds of harm | Automated tools cover different things, and none measures task completion. |
| 6 | Both columns are the same arithmetic | A 99 % score is not a completion rate. |

Below the beats:

- **A running example with eight steps.** Each step has a 1 % chance of containing an error in
  this illustration. Flags and log entries say "chance of meeting at least one error", not "risk
  of failing". The example is labelled as illustrative, and it states that the 1 % and the eight
  steps are teaching inputs rather than an audit. It also states that WCAG's
  [complete processes requirement](https://www.w3.org/TR/WCAG22/#cc3) covers a sequence of pages,
  which a single-page score cannot test.
- **"99 % accessible" — 99 % of what?** Five layers are separated: actual accessible outcomes,
  best practice, standards requirements, what automated testing can find at all, and what axe
  returns. Their bar widths are labelled as illustration, not measurement.
- **What dependence does.** The table shows the lower bound (1.00 %), a perfectly correlated block
  of ten plus twenty independent steps (19.03 %), the independent baseline (26.03 %) and the upper
  bound from disjoint risks (30.00 %). A section below explains why neither independence nor shared
  code settles what a real service does.
- **Sources and limits.** Every figure is traceable to
  [RESOURCES.md](RESOURCES.md), or is labelled as an assumption in the page itself.

### Page two — `cumulative-accessibility-risk-simulator.html`

Page two separates two kinds of calculation.

**The simulation — the illustration.** Persona, component quality and recovery difficulty are
selectable and random by default. The simulation draws defects at stipulated rates and resolves
them through four mechanics:

| Mechanic | What it does | Example |
|---|---|---|
| **Terminal** | Pass or fail. The scripted journey ends. | Drag-only upload with no single-pointer or keyboard alternative |
| **Spoon** | Drains a finite capacity pool. Enough of them and the persona stops. | An unannounced radio-group question that must be re-derived several times |
| **Effort** | Recoverable, at a cost in time, attempts and confidence. | A retryable validation failure with a poor error message |
| **Friction** | A genuine violation that stops nobody. | Low contrast |

The persona is fictional. The underlying teaching draw contains one or two active constraints,
using single and combined situations from the four Persona Spectrum domains. It favours single,
temporary and situational situations and includes multiple permanent constraints rarely; manual
pinning can add further constraints. The scenario mix, weights, spoon costs, minutes, confidence
and difficulty multipliers are invented to make the mechanics visible, not prevalence estimates.
Pinning a persona chooses **who meets** the build's defects; it does not change which defects the
build has. The simulation's random draw is not a sample of people and is never presented as input
from people with disabilities.

**The fixed arithmetic — the part a reader can check.** Section 3 of the page contains static
tables:

- the fixed 30-step baseline: all 30 clear 73.97 %, at least one error 26.03 %;
- the dependence bounds: 1.00 % to 30.00 %, including the 19.03 % correlated-block case;
- the shared-element illustration: 26.03 %, 19.03 %, 1.00 %;
- hypothetical group scenarios, with no population totals, presented as possible effects on one
  person;
- a list of assumptions that remain in the illustrative simulation.

Section 4 adds the Phase 2 worked examples: 1,000 synthetic people across 30 steps (10 distinct
people with perfect overlap, 300 with disjoint sets, 260.3 expected under independent 1 % draws);
conditional completion at each stage (90 % then 80 % = 72 %); perfect dependence versus
independence; and an 11-person overlapping cohort counted once per person across 15 functional-need
memberships. The examples use native controls and static table fallbacks.

Section 5 adds the Phase 3 examples: synthetic step histories that record defect ID, encounter,
functional requirement, impact, recovery attempt, outcome and time separately; independent,
assisted, blocked, voluntary-abandonment and unknown outcomes; task completion kept separate from
confirmation and privacy consequences; 30 repeated encounters at 20 seconds each = 600 seconds with
one unique defect and no forced failure; an unavoidable blocker whose later steps are not counted;
an accessible alternative; a retry; and two equal-completion users with different time and effort.
The illustrative fatigue/capacity costs in the simulation can be disabled with the native control.

Section 6 adds the Phase 4 branching fixture: `permutations-journey` format version 1.0 with stable
step IDs, conditions, alternatives, terminal states and bounded visits. The separate
`auth-recovery-v1` fixture covers authentication recovery, optional evidence upload, validation
retry, expiry, save and resume, submission and confirmation. Teaching mode selects conditional
routes deliberately; sampling mode uses stable seeded draws keyed by journey, step and visit ID
and never re-aims a persona at a defect. Before/after variants use the same seed and keep draws
stable for unchanged events. Scenario JSON exports only format/version, journey ID/version, mode,
seed and the six synthetic settings; unexpected fields are rejected on restore. The original
30-step example remains separate.

Section 11 separates sources that count different things: US Section 508 programme guidance on
automated coverage of accessibility requirements, Deque's 57.38 % of issues in first-time audits,
the UK GDS 13 % to 40 % of 142 planted barriers, and task completion measured with people. None is
converted into a per-step error probability.

The spoon pool is **20**, and was **100** until 2026-10-20. At the stipulated 1 % per step the
expected number of defects per 30-step journey is 0.30, so the old pool was never exhausted across
600,000 simulated journeys. At 20, exhaustion is about 1.5 % of journeys while completion stays the
normal outcome in the illustration.

Barriers that sit entirely outside WCAG 2.2 are first-class citizens in the simulation, tagged
`SYSTEMIC`: a phone-only service channel, a mandatory online account, English-only content, a
service that presumes a smartphone, no authorised-proxy path, a utility bill that must be in the
applicant's name, a deadline with no extension.

---

## Fixed arithmetic at a glance

These are derived from the stated assumptions. They are not findings about any service or group.

| Quantity | Inputs and assumptions | Result |
|---|---|---|
| All 30 steps free of error | `0.99³⁰`, 30 independent steps, 1 % error chance each | **73.97 %** |
| At least one error | `1 − 0.99³⁰`, same assumptions | **26.03 %** |
| Lower bound | 30 steps share one 1 % risk | **1.00 %** |
| One correlated block of 10 plus 20 independent steps | `1 − 0.99²¹` | **19.03 %** |
| Upper bound | 30 disjoint 1 % risks | **30.00 %** |
| All 30 steps share one risk and are counted once | `1 − 0.99¹` | **1.00 %** |

**Reading the table:** 26.03 % is the chance of meeting at least one error under the independence
assumption. It is not a share of people blocked, and it is not a tool score. With a 1 % marginal
chance at each step, the chance can be as low as 1 % or as high as 30 % depending on dependence.

---

## The reliability core API

Both HTML files carry the same marked `RELIABILITY CORE` block. It is pure arithmetic with no DOM,
narration or random draws. `.verify/arithmetic-check.mjs` extracts the block from both files,
checks that the two blocks are byte-for-byte identical, and tests every function. There is no build
step and no external request.

Units: probabilities are numbers in `[0, 1]`, not percentages. Step counts are non-negative
integers. Invalid input throws instead of being coerced, clamped, rounded or turned into zero.

```js
// Chance of meeting at least one error, equal independent risks.
chanceOfAtLeastOneErrorEqual(0.01, 30)       // 0.2602996266 (26.03 %)
allClearProbabilityEqual(0.01, 30)           // 0.7397003734 (73.97 %)

// Unequal independent risks. The four-system example from issue #11:
chanceOfAtLeastOneErrorUnequal([
  0.005, 0.005, 0.005, 0.005, 0.005,        // 5 eligibility steps at 0.5 %
  0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01, // 8 identity steps at 1 %
  0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, 0.05, // 12 upload steps at 5 %
  0.02, 0.02, 0.02, 0.02, 0.02              // 5 declaration steps at 2 %
])                                           // 0.5604476539 (56.04 %)

// Conditional success among people who reached each step. Exact by the chain rule;
// no independence assumption. These rates must come from research with people,
// not from an error rate or a tool score.
completionFromConditionalSuccess([0.9, 0.8]) // 0.72

// Shared block. Shared steps are one perfectly dependent risk; independent steps stay separate.
chanceSharedBlock([0.01, 0.05], [])          // 0.05
sharedElementModel(0.01, 30, 10)             // independentRisks: 21, chanceSharedCountedOnce: 0.1902721318
sharedElementModel(0.01, 30, 30)             // independentRisks: 1,  chanceSharedCountedOnce: 0.01

// Bounds with fixed marginal risks.
errorRiskBoundsEqual(0.01, 30)               // { lower: 0.01, upper: 0.30 }
errorRiskBoundsUnequal([0.1, 0.2])           // { lower: 0.2, upper: 0.3 }

// Inverse target reliability for equal independent steps.
perStepReliabilityForTarget(0.99, 30)        // 0.9996650449 (99.9665 % per step)
perStepReliabilityForTarget(0.99, 0)         // null: a zero-step journey has no per-step target

// Phase 2: overlap among synthetic people, conditional completion and cohort needs.
affectedPeopleModel("identical", 1000, 30, 10)   // distinctPeople: 10, constructed
affectedPeopleModel("disjoint", 1000, 30, 10)    // distinctPeople: 300, constructed
affectedPeopleModel("independent", 1000, 30, 10) // distinctPeople: 260.2996, expected
conditionalCompletionStages(1000, [0.9, 0.8])    // finalPeople: 720, overallCompletionRate: 0.72
conditionalCompletionStages(0, [0.9, 0.8])       // rates and overall completion: null (undefined)
cohortMembershipSummary(cohort, ["vision"])       // totalPeople counted once; memberships can overlap

// Phase 3: encounter history and outcome categories.
summariseEncounters(scenario.records)            // encounters, unique defects, time, recovery, impacts
summariseOutcomes(people)                        // independent, assisted, blocked, voluntary, unknown

// Phase 4: versioned branching fixtures, stable seeded draws and strict export.
validateJourneyFormat(journey)                   // throws on missing destinations, bad probabilities or live loops
runBranchingJourney(journey, { mode: "sampling", seed: 20261231, settings: {} })
exportScenarioJson(scenario)                      // allow-listed synthetic fields only
parseScenarioJson(text)                           // rejects unknown/personal-data-like fields
```

`JOURNEY_STEPS = 30` is the single code source for the 30-step baseline. Page one's running example
is deliberately an eight-step illustration; it uses the same functions with its own step count.
`sharedElementModel` rejects negative, fractional or oversized shared counts rather than clamping
them. A perfectly dependent block with unequal marginal risks uses the largest risk; callers with a
different dependence assumption must not use that function.

---

## Running the verification harnesses

`README` claims are cheap. These harnesses run the pages headlessly and assert the numbers and the
wording.

```bash
cd .verify
npm install
npm run all          # every harness, in order
```

CI runs the same suite on every push to `main` and every pull request using
[`.github/workflows/verify.yml`](.github/workflows/verify.yml), `npm ci`, and the committed
`.verify/package-lock.json`. The lockfile is now tracked; the existing `.gitignore` entry was left
unchanged.

Individually:

```bash
node --expose-gc --max-old-space-size=3000 verify.mjs   # 250 illustrative runs + page-two static arithmetic checks
node calib.mjs                                          # quality / difficulty / pinning controls
node persona-check.mjs                                  # curated persona scenarios and active-domain rates
node goose-fixture-check.mjs                            # pinned Goose snapshot and seven validation conditions
node phase6-check.mjs                                   # journey-evidence schema, Open Scans import and integration examples
node page-one.mjs                                       # page-one reveal mechanics and content
node arithmetic-check.mjs                               # fixed baseline, bounds, shared-element arithmetic
node phase2-check.mjs                                   # conditional completion, overlap and cohort fixture
node phase3-check.mjs                                   # encounter history, outcomes and fatigue toggle
node phase4-check.mjs                                   # branching fixture, seeded pairs and scenario export
node claims-check.mjs                                   # withdrawn claims absent, revised claims present
node readability.mjs                                    # lesson limits plus editorial diagnostics on both pages
node layout-check.mjs                                   # real browser: page-one layout geometry
node nojs-check.mjs                                     # real browser: both pages with JavaScript disabled
node run-example-check.mjs                              # real browser: the running example
node deck-check.mjs                                     # real browser: the full-screen slide deck
node risk-line-check.mjs                                # real browser: chance line at all 8 steps
node shared-element-check.mjs                           # both artefacts agree on shared-element arithmetic
node spoon-pool-check.mjs                               # the shown pool matches the enforced one
node reflow-check.mjs                                   # real browser: page two at 13 widths
node a11y-gate.mjs                                      # real browser: axe-core gate
node live-check.mjs                                     # the DEPLOYED site — needs the network
```

`verify.mjs` drives the page's `boot()` explicitly, because jsdom's `runScripts: "outside-only"`
mode never fires `DOMContentLoaded`.

The browser harnesses drive Chrome through the DevTools protocol. They exit with a clear message
if no Chrome binary is found. Their assertions exist because jsdom has no layout engine.
In a restricted environment where Chrome's own sandbox cannot start, set `CHROME_NO_SANDBOX=1`
for the test run. The harnesses leave Chrome's sandbox in place by default.

`live-check.mjs` is kept out of `npm run all` deliberately, because it needs the network and should
not make the suite fail for reasons unrelated to the change. Run it after a push (`npm run live`).

### Some bugs jsdom cannot catch — use a real browser

- **"Present in the DOM" is not "rendered".** Assert measured size, not existence.
- **"No horizontal scrollbar" is not "nothing overflows".** A parent with `overflow: hidden` can
  clip content silently; compare child rectangles with their container.
- **Grid and flex items default to `min-width: auto`.** Long tokens, wide tables and SVG intrinsic
  widths can set a floor on a track.
- **A `<select>` carries an intrinsic minimum width** from its longest option. The selective fix
  belongs on the select itself.
- **The biggest overflow is not the cause.** A working `.table-scroll` can look like the culprit
  while doing its job.
- **A width-dependent defect needs width-dependent assertions.** `reflow-check.mjs` samples 13
  widths from 320 to 1280 px.

`layout-check.mjs` also guards page-one geometry at 1280, 768, 480, 360 and 320 px and the coin
figure at real size. `deck-check.mjs` presses Tab twenty times with the deck open and requires that
focus never reaches the page behind it.

---

## The honest limits

These are stated in the artefacts themselves, not buried here.

- **The 1 % error chance is a teaching assumption.** It is not a Lighthouse or axe score, not a
  measured error rate, and not a share of people blocked.
- **Independence is not the worst case.** With 1 % marginal risk at each of 30 steps the chance of
  meeting at least one error ranges from 1 % to 30 % depending on dependence. The baseline uses
  independence explicitly.
- **The shared-element calculation is not a claim about real services.** No source states what
  fraction of a service's steps share code. Counting a shared element once answers a different
  question.
- **The population-weighted model is withdrawn.** Overlapping categories, assumed removal rates
  and an unsourced catch-rate quotient do not support a population prediction.
- **The simulation is illustrative and uncalibrated.** Persona weights, spoon costs, minutes and
  difficulty multipliers are stipulated, not measured. Never quote a simulated average as a
  finding.
- **No standards body publishes a share of a disability group with no alternative path to a given
  control.** That is a source gap. The page does not fill it with an invented number.
- **Automated coverage sources count different things.** Reporting 30–35 % of accessibility
  requirements, 57.38 % of issues, 13–40 % of planted barriers and task completion as one
  "detection rate" would repeat the error this project is trying to remove.
- **Prevalence sources disagree by more than 2×** (CDC 28.7 % of adults, Census 13.6 % of all
  ages). Different definitions produce different counts. Neither tells us who can complete a task.
- **The journey is a worked example, not an audit.** The 30 interactions and their defects are
  constructed to be realistic and citable, not the output of testing a live service.
- **SC 2.5.7 Dragging Movements and SC 2.5.8 Target Size (Minimum) have no published ACT rule.**
  This is a structural gap in the standardised test surface.
- **No evaluation with assistive technology has been completed.** The project's accessibility
  commitment records that gap and does not claim conformance.

---

## Contributing

This is currently a solo-maintained public artefact under AGPL-3.0. Contributions, corrections and
— especially — **attacks on the model's inputs and assumptions** are welcome through the issue
queue. If you have evidence from people with disabilities about a journey, or task-completion data
that would let the arithmetic be checked against reality, that is valuable.

Before contributing, read [ACCESSIBILITY.md](ACCESSIBILITY.md) and [AGENTS.md](AGENTS.md).

---

## Roadmap and deliberate deferrals

Ideas that are wanted but **not yet built**, recorded so the reasoning is reviewable rather than
remembered. A deferral here is a decision, not an oversight.

### Planned: Top Tasks presets and a "bureaucracy" toggle

Gerry McGovern's *Top Tasks* framework makes an argument this project's arithmetic can already
demonstrate: auditing thousands of low-impact pages while neglecting the primary journey is a
mathematical error. Adding non-essential interactions to a journey — redundant disclaimers,
pre-survey prompts, duplicate address verification — increases the exponent in
`P = 1 − (1 − p)ⁿ` and therefore the chance of meeting an error, without adding a single new
defect.

Two things are wanted:

- **Presets** across real service archetypes of differing size (micro, low, medium, high
  complexity), to show that the same per-step chance produces very different journey results
  depending on how many steps the service has.
- **A clutter toggle** that injects non-essential steps and moves the curve live.

**Decision: the high-complexity preset uses the existing 30-step model, not 40.** A 40-interaction
preset was proposed, but the project's headline result — a 26.03 % chance of meeting at least one
error at 1 % per step — *is* `1 − 0.99³⁰`. A 40-step version would be about 33.10 % (assuming
independence and the same 1 % step rate), so publishing both would put two competing headline
figures on the same page. `AGENTS.md` §3.3 states that the step count is a published figure rather
than a dial. If the counts change, every harness assertion built on the 30-step model changes with
them, openly and in one commit.

Two citations proposed alongside this work — "Digital Journey Coach" and "Daily DAP" — are **not
yet sourced**. They cannot appear in an artefact until they have a real, citable reference, per
`RESOURCES.md`.

### Deferred: in-browser SLM journey inference

A proposal to distil a page's DOM in the browser and use a small language model (WebLLM, or the
native Prompt API) to infer the primary task and a predicted interaction chain, then feed that step
count into the compounding model.

**Deferred, deliberately.** Three reasons, in order of weight:

1. **It would be self-refuting.** The model would produce an inferred step count and present it
   with the same visual authority as the cited inputs beside it. This project's entire argument is
   that unvalidated inference must not be dressed as measurement. A 1B-parameter model guessing a
   citizen's primary task from a DOM dump has no validation story, and inventing one would violate
   `AGENTS.md` §2.1.
2. **It breaks a load-bearing constraint.** WebLLM downloads model weights on first use, which
   contradicts §2.5 — no external requests, no CDN, each file opens correctly from the local
   filesystem. That property is why a reviewer can open one file and see the whole argument.
3. **The value is unproven.** The presets above deliver the same teaching — that step count drives
   the chance of meeting an error — with cited inputs and no dependency.

Revisit only with a validation plan that says what the inference is and is not, and how a reader
would know which is which.

### Deferred: automated journey testing in CI

A Playwright runner stepping through a real multi-page service flow, firing `axe-core` on each
state transition, exporting completion curves, and publishing reports on a daily schedule.

This is sound but is **infrastructure rather than an educational artefact**, and it needs a real
target service, storage and a schedule. The `axe`-to-FPC mapping portion is the valuable half and
does not need the runner; it can be built against the existing defect registry.

---

## Licence

AGPL-3.0. See [LICENSE](LICENSE).
