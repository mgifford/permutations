# RESOURCES.md

Sources, standards, prior art and withdrawal records behind the claims in this repository.

**Read this before adding or changing a factual claim.** Every number that appears in
`index.html` or `cumulative-accessibility-risk-simulator.html` should be traceable to an entry
here. If it is not a source, it must be visibly labelled as a **modelling assumption** with a
stated range or as **derived arithmetic** from stated inputs, in the artefact itself.

> **Scope note.** This file records where figures come from and what they actually say. It does
> not assert that any figure is the right figure to use. Several sources are contested, and the
> disagreements are shown rather than resolved. See
> [ACCESSIBILITY.md §13](ACCESSIBILITY.md#13-known-limitations) for how the artefacts handle them.

---

## 1. How to use this file

| Kind of claim | Where it must be recorded | How it appears in the artefact |
|---|---|---|
| Published statistic | Here, with source, figure, year and scope | Cited inline, tagged **Published** |
| Standards requirement | Here, with the clause or criterion | Cited by SC number, ACT rule ID, or FPC code |
| Modelling assumption | Here, **and** labelled as an assumption in the interface | Tagged **Assumption**, with a stated range |
| Derived arithmetic | Recomputed from the above | Shown as a formula with its inputs |
| Unknown or withdrawn | Here, with the old claim and the reason | Stated as a limit, or absent from the active model |

If you cannot fill the source column, you have an assumption, not a finding. Label it.

---

## 2. Disability prevalence

The project still uses published prevalence figures to show that disability is common and to
present the disagreement between definitions. **It no longer uses them to predict task completion
or to weight a population model.**

| Figure | Value | Source | Definition and scope | Year | Kind |
|---|---|---|---|---|---|
| Any disability, US adults | **28.7 %** (1 in 4) | CDC, *Disability Impacts All of Us* / Disability and Health Data System (DHDS) | Self-reported functional difficulty, adults 18+. Broader behavioural definition. | BRFSS 2022 | Published |
| Any disability, all ages | **13.6 %** — 45,846,700 people | US Census Bureau, American Community Survey (ACS), 1-year estimates | Six-question ACS disability screener: hearing, vision, cognition, ambulation, self-care, independent living. Narrower definition. | 2024 | Published |
| Disability by age band | **12 %** (18–64), **24 %** (65–74), **46 %** (75+) | Census ACS 1-year estimates, reported by Pew Research | Same ACS screener, disaggregated by age. | 2023 | Published |
| Difficulty seeing | **18.0 %** | CDC, National Health Interview Survey (NHIS), via FastStats | Adults 18+ reporting *any* difficulty seeing. Note: "any difficulty", not blindness. | 2024 | Published |
| Difficulty hearing | **15.7 %** | CDC, NHIS, via FastStats | Adults 18+ reporting *any* difficulty hearing. | 2024 | Published |
| Difficulty walking or climbing steps | **18.2 %** | CDC, NHIS, via FastStats | Adults 18+. This is a mobility measure. It is **not** a measure of keyboard dependence. | 2024 | Published |

### Why the 28.7 % / 13.6 % disagreement matters

It is not an error and not a rounding difference. Two defensible measurements, more than a factor
of two apart, because they ask different questions. The disagreement is presented on page one as
the first lesson in reading a statistic rather than in resolving it silently.

**Withdrawn use:** an earlier version partitioned these overlapping categories and combined their
prevalences into a population-weighted completion figure. The groups overlap, the weights are not a
partition, and prevalence does not say whether a person can use a specific control. That model is
withdrawn; see §12.

---

## 3. The standards the model cites

### 3.1 WCAG 2.2

| Reference | Where used |
|---|---|
| [WCAG 2.2](https://www.w3.org/TR/WCAG22/) | The target standard for both artefacts, and the source of every SC citation in the defect registry. |
| [Complete processes, SC 5.2.3](https://www.w3.org/TR/WCAG22/#cc3) | Page one links to it: if a sequence of pages is needed to complete an activity, every page in that process must conform. A single-page score cannot establish that. |
| [EN 301 549](https://www.etsi.org/deliver/etsi_en/301500_301599/301549/) | The European standard that adopts WCAG for public-sector and regulated procurement. Named in page one's five-layer section as the layer a standard defines. Not modelled directly. |
| SC 1.1.1 Non-text Content | Image alternatives; discussed in the defects. |
| SC 1.3.1 Info and Relationships | Fieldset/legend, table headers, structure. |
| SC 1.4.3 Contrast (Minimum) | The archetypal **degrader** — real, reportable, stops nobody by itself. |
| SC 1.4.11 Non-text Contrast | UI component contrast. |
| SC 2.1.1 Keyboard | Keyboard paths; the drag-only upload. |
| SC 2.2.1 Timing Adjustable | Session expiry mid-form. |
| SC 2.4.7 Focus Visible | Focus indication; also a project requirement for itself. |
| SC 2.4.11 Focus Not Obscured (Minimum) | WCAG 2.2 AA. The earlier list wrongly called this "Focus Appearance"; Focus Appearance is SC 2.4.13, Level AAA. |
| SC 2.5.1 Pointer Gestures | The signature canvas with no non-drawing equivalent. |
| SC 2.5.7 Dragging Movements | Drag-only upload. **No published ACT rule.** |
| SC 2.5.8 Target Size (Minimum) | 20×20 px control. **No published ACT rule.** |
| SC 3.2.2 On Input | Unexpected context change on input. |
| SC 3.3.1 Error Identification | Error messages. |
| SC 3.3.3 Error Suggestion | Error recovery advice. |
| SC 3.3.7 Redundant Entry | Re-entering information across steps. |
| SC 4.1.2 Name, Role, Value | Accessible names; the non-empty-but-useless name. |
| [Understanding Conformance](https://www.w3.org/WAI/WCAG22/Understanding/conformance) | Why a score is not a conformance claim. |

### 3.2 W3C ACT Rules

[ACT Rules](https://www.w3.org/WAI/standards-guidelines/act/rules/) provide the standardised test
surface. The defect registry cites real rule IDs — `c487ae`, `97a4e1`, `e086e5`, `cc0f0a`,
`2779a5`, `c4a8a4`, `d0f69e`, `80af7b`, `bc4a75`, `ff89c9`, `b4f0c3`, `23a2a8`, `2t702h`,
`efbfc7` — chiefly to show where a rule **passes on an element that still fails a person**.

> ### The structural gap this project centres on
>
> **SC 2.5.7 Dragging Movements and SC 2.5.8 Target Size (Minimum) have no published ACT rule.**
>
> These are two criteria most relevant to the project's *terminal* (no-path) defects, and they are
> among the least machine-testable of the criteria cited. A drag-only upload can pass every
> available automated rule while being a full stop for anyone who cannot drag.
>
> This gap is not worked around. It is cited throughout, because it is evidence for the project's
> argument rather than an inconvenience to it.

### 3.3 Section 508 / EN 301 549 Functional Performance Criteria

The FPC describes the *person* rather than the *code*. The project cites it as the framework in
which the simulated defect records name functional needs. **It no longer uses the FPC or CDC
condition groups as a population partition for probability calculations.**

| FPC | Clause | Used for |
|---|---|---|
| [302.1 Without Vision](https://www.ecfr.gov/current/title-36/chapter-XI/part-1194/appendix-Appendix%20C%20to%20Part%201194) | EN 301 549 4.2.1 | Blind users; semantic and structural defects |
| 302.2 With Limited Vision | 4.2.2 | Low vision; contrast, magnification, keyboard preference |
| 302.3 Without Perception of Colour | 4.2.3 | Colour-independence defects |
| 302.4 Without Hearing | 4.2.4 | Deaf users; audio-only authentication |
| 302.5 With Limited Hearing | 4.2.5 | Partial hearing |
| 302.6 Without Speech | 4.2.6 | Speech-impaired users; speech-only interfaces |
| 302.7 Limited Manipulation | 4.2.7 | Motor/touch; target size, drag, keyboard |
| 302.8 Limited Reach and Strength | 4.2.8 | Physical reach |
| 302.9 Limited Language, Cognitive, and Learning Abilities | 4.2.10 | Cognitive load, timing, error handling |

Sources: [eCFR Appendix C to Part 1194](https://www.ecfr.gov/current/title-36/chapter-XI/part-1194/appendix-Appendix%20C%20to%20Part%201194);
[Accessibility Standards Canada, CAN-ASC-EN 301 549 Clause 4](https://accessible.canada.ca/standards-and-technical-guides/standards-and-technical-guides-database/can-asc-en-301-5492024-accessibility-requirements-ict-products-and-services-en-301-5492021-idt/4-functional-performance).

### 3.4 Microsoft Inclusive Design — the Persona Spectrum

| Reference | Where used |
|---|---|
| [Microsoft Inclusive Design](https://inclusive.microsoft.design/) | The permanent / temporary / situational framing used throughout page one and by the simulation. |

The spectrum shows that a barrier met permanently by some people is also met temporarily or
situationally by others. The simulation's personas are **fictional teaching cases**, not research
participants and not input from people with disabilities.

The current persona draw uses a curated set of single and combined teaching situations. Its mix
favours single, temporary and situational examples and includes multiple permanent constraints
rarely. The weights and combinations are invented teaching choices. They are not prevalence
estimates and do not claim how common any combination, diagnosis or support need is in the
population.

### 3.5 Plain-language, numeracy and cognitive-accessibility guidance

These references inform editorial review. They do not create a conformance claim.

| Reference | Status | Use here |
|---|---|---|
| [W3C, *Making Content Usable for People with Cognitive and Learning Disabilities*](https://www.w3.org/TR/coga-usable/) | W3C guidance, supplemental to WCAG | Plain-language, cognitive-load and comprehension design considerations. Not a numbered success criterion in the project’s WCAG 2.2 AA target. |
| [W3C, Understanding SC 3.1.5 Reading Level](https://www.w3.org/WAI/WCAG22/Understanding/reading-level.html) | Understanding document is informative; SC 3.1.5 itself is Level AAA in WCAG 2.2 | Explains that supplemental content can help when text is complex. The project targets Level AA and makes no AAA claim. Readability formulas are diagnostic, not proof of understanding. |
| [W3C WAI, *Involving Users in Evaluating Web Accessibility*](https://www.w3.org/WAI/test-evaluate/involving-users/) | Evaluation guidance, not a conformance requirement | Supports the voluntary, compensated participant-review protocol in `docs/research/comprehension-testing.md` and issue #12. |
| [Canada.ca Content Style Guide](https://design.canada.ca/style-guide/) | Government of Canada style guidance | Plain-language, structure and terminology reference. Not a normative requirement for this repository. |
| [GOV.UK, Writing for GOV.UK](https://www.gov.uk/guidance/content-design/writing-for-gov-uk) | UK government content guidance | Plain-language, active-voice and structure reference. Not a normative requirement for this repository. |
| [AGENTS.md §5](AGENTS.md#5-plain-language-numeracy-and-comprehension) and `.verify/readability.mjs` | Project-specific editorial preferences and diagnostics | Approximate quantities before precise ones, explicit denominators, short explanations, hard length limits and advisory review prompts. |

These sources are guidance for the writing. They do not establish that readers understand the
material. The project has not completed participant comprehension testing or expert accessibility
evaluation; see `ACCESSIBILITY.md` §17 and issue #17.

---

## 4. Automated coverage — different questions, different denominators

The project's claim is that a green tool score is not a task-completion measurement. Sources
report different quantities and must not be combined into one "detection rate".

| Figure | Value | Source | What it counts | Kind |
|---|---|---|---|---|
| Accessibility requirements automated scanning tools cover | **30–35 % at most** | [US Section 508 programme, *Track and Report Conformance*](https://www.section508.gov/manage/track-report-conformance/) (reviewed July 2026) | Share of **accessibility requirements** that automated scanning can cover. The page warns results should not be represented as compliance results. | Published |
| Issues found by automated tools in first-time audits | **57.38 %** | [Deque, *Automated Accessibility Coverage Report*](https://www.deque.com/automated-accessibility-coverage-report/) (2021) | Share of **issues** by volume, from a sample of first-time audits, using Deque's automated tooling (axe-core rules). This is not a share of criteria and not a per-step probability. | Published |
| Planted barriers fully detected by a tool | **13 % to 40 %** | [UK Government Digital Service, *Accessibility tools audit*](https://alphagov.github.io/accessibility-tool-audit/) (2018) | Share of **142 deliberately introduced barriers** fully detected on a pass/fail basis by 13 automated tools. The best tool found 40 %, the worst 13 %; aXe found 29 %. Counting potential barriers raised the best to 50 %. | Published |
| Rules in a scanner's rule set | **A tool-specific list** | [axe-core](https://github.com/dequelabs/axe-core) 4.14, used by `.verify/a11y-gate.mjs` | A count of rules is not a share of success criteria, a detection rate or a task-completion measure. The rule set changes between versions. | Tool-specific, measured by its own tests |
| Task completion by people | **Not measured by tools** | Requires testing with people, including people with disabilities | Whether an error stops, slows or does not affect a person, and whether they finish the task | Unknown from automated tools |

**What the project no longer does:**

- It does not attribute "about 40 % of issues" to Deque. The cited Deque report gives **57.38 %**
  of issues. The 40 % figure belongs to the best tool in the 2018 GDS audit.
- It does not combine 30 % and 40 % into one range.
- It does not carry a **catch-rate** parameter, does not compute `componentP / catchRate`, and does
  not label the result a "true" defect rate. Those were the project's own construction, not a
  formula from any source. The active model contains no replacement adjustment factor.
- It does not convert a tool score into `p = 0.01`. Google documents the Lighthouse accessibility
  score as a [weighted average of pass or fail audits](https://developer.chrome.com/docs/lighthouse/accessibility/scoring).
  Axe-core returns rule results, not a percentage. Any "99 %" from a tool is a different quantity.

---

## 5. Measured defect density on the web

| Figure | Value | Source | Notes |
|---|---|---|---|
| Errors per home page | **51** (2025) → **56.1** (2026) | [WebAIM Million 2026](https://webaim.org/projects/million/) | February crawl each year, top 1,000,000 home pages, WAVE API on rendered DOM. Both years carried deliberately: the 2026 report reversed six years of small annual improvements. |
| Home pages with detectable WCAG 2 failures | **94.8 %** (2025) → **95.9 %** (2026) | WebAIM Million 2026 | Only the errors automation *can* see. The report states full conformance is "certainly lower than 4.1 %". |
| Average page elements per home page | **1,437** (2026), up 14.3 % in one year | WebAIM Million 2026 | Nearly doubled in seven years. This is the complexity signal. |
| Elements carrying a detected error | **3.9 %** (2026) | WebAIM Million 2026 | One detected error in every 26 elements. This is not a per-step error probability. |
| Errors on pages using ARIA vs not | **59.1 vs 42.0** (2026) | WebAIM Million 2026 | Correlation, not causation — the report says these pages "were also more complex". Do not present as ARIA *causing* errors. |
| Errors concentrated in six categories | **96 %** (2025); contrast 83.9 %, alt 53.1 %, labels 51 %, empty links 46.3 %, empty buttons 30.6 %, language 13.5 % (2026) | WebAIM Million 2026 | The six categories have been stable for seven years. |

**Why this is cited:** it establishes that the *detectable* failures are already near-universal,
and that they cluster in the categories automation handles. It is evidence that a green dashboard
is reporting on the easy half.

**It also establishes the complexity claim directly.** The 2026 report attributes the worsening to
rising page complexity and ARIA use. This is the published source for the page-one statement that a
longer, richer journey carries more error opportunities per step, not merely more steps.

**What it does not establish:** the top four categories (contrast, alt text, labels, empty links)
are predominantly **degraders** in this project's taxonomy. WebAIM measures what tools can see, by
construction. A count of detected errors per page is not a tool score and not an error probability
for a required step.

---

## 6. Keyboard preference, functional need and removal rates

| Figure | Value | Source | Definition | Kind |
|---|---|---|---|---|
| Keyboard use among low-vision respondents | **60.4 %** "always or often use a keyboard for web page navigation" | [WebAIM Survey of Users with Low Vision #2](https://webaim.org/blog/low-vision-survey2-results/) | Self-reported navigation method, respondents with low vision | Published |
| High-contrast mode use | **51.4 %** use some type of high contrast mode | WebAIM Low Vision Survey #2 | Same survey | Published |
| Multiple visual impairments | **75 %** report multiple types; 61.3 % light/glare sensitivity; 46.8 % contrast sensitivity | WebAIM Low Vision Survey #2 | Same survey | Published |
| Screen reader use, mobile | **91.8 %** use a screen reader on a mobile device | [WebAIM Screen Reader User Survey #11](https://webaim.org/projects/screenreadersurvey11/) | Respondents who use screen readers | Published |

> ### The honest gap
>
> **No standards body publishes partial-blocker fractions.** No source found states what share of
> a group has no alternative route to a specific control. The project does not fill that gap with
> an invented percentage. If a source is found, it can be added with its definition and scope.

**Withdrawn conversions:**

- The 60.4 % low-vision keyboard figure is **not** a removal rate. It was previously applied to the
  mobility group for a pointer-only date-picker. That conflated keyboard preference with difficulty
  walking. The CDC mobility question asks about serious difficulty walking or climbing stairs; it
  does not measure keyboard dependence.
- The 91.8 % screen-reader-on-mobile figure is **not** a share of blind people with no alternative
  path. An earlier draft treated it as a 0.95 dependence factor. That conversion is withdrawn.
- No diagnosis or capability label determines whether a person is blocked by a particular control.
  That is learned from people on the path.

---

## 7. Dependence, shared elements and capacity

### 7.1 Fixed 30-step arithmetic

All figures are **derived arithmetic** from stated inputs, not measurements.

| Input or result | Value | Unit | Status |
|---|---|---|---|
| Required interactions | 30 | count | Stipulated teaching model |
| Chance of an error at each step | 1 % | probability per step | **Teaching assumption**, not a tool score and not a measured error rate |
| Independence between steps | assumed for the baseline | assumption | Explicit. Not the best or worst case |
| All 30 free of error | `0.99³⁰ = 73.97 %` | probability | Derived |
| At least one error | `1 − 0.99³⁰ = 26.03 %` | probability | Derived |
| Lower bound, 1 % marginal at each step | `1 %` | probability | Derived (Fréchet inequality) |
| Upper bound, 1 % marginal at each step | `30 %` | probability | Derived (Boole's inequality; disjoint events) |
| One perfectly correlated block of 10 plus 20 independent steps | `1 − 0.99²¹ = 19.03 %` | probability | Derived |
| All 30 steps independent, shared element counted once | `26.03 %` (30 distinct risks) | probability | Derived |
| 10 steps share one element, 20 unique, counted once | `19.03 %` (21 distinct risks) | probability | Derived |
| All 30 steps share one element, counted once | `1.00 %` (1 distinct risk) | probability | Derived |
| Per-step success for 99 % overall over 30 independent steps | `0.99^(1/30) = 99.966504 %` | probability per step | Derived |
| Per-step success guaranteeing 99 % overall under any dependence (Boole) | `1 − 0.01/30 = 99.966667 %` | probability per step | Derived |

`26.03 %` is the chance of **meeting at least one error** in the model. It is not the chance that a
person is blocked, not the share of journeys abandoned, and not a WCAG score.

The two per-step targets differ by less than 0.0002 percentage points. The independent target
assumes equal independent steps; the Boole target uses only the union bound and does not assume
independence. Both are arithmetic, not measurements of a service. The functions are implemented in
the marked `RELIABILITY CORE` block shared by both HTML files; API examples and validation rules
are in [README.md](README.md#the-reliability-core-api).

### 7.1a Phase 2 illustrative counts

| Example | Inputs or fixture | Result | Kind |
|---|---|---|---|
| 1,000 synthetic people, 30 steps, 10 affected per step | Same 10 people every step | 10 distinct people affected; 300 step encounters | Constructed |
| Same population and step marginals | A different 10 people at each step | 300 distinct people affected | Constructed |
| Same population and step marginals | Independent 1 % chance per person at each step | 260.3 expected distinct people (26.03 %) | Expected |
| Conditional completion | 1,000 entrants; 90 % then 80 % among those reaching stage 2 | 900 then 720 expected successes; 72 % overall | Derived (chain rule, no independence assumption) |
| Conditional completion with zero entrants | 1,000 entrants; 0 % then 80 % | Stage 2 has 0 entrants; its rate is undefined; overall 0 % | Derived |
| Overlapping synthetic cohort | 11 fictional people with needs recorded separately from diagnosis, input method, technology and environment | 10 people with at least one need, 1 with none, 15 need memberships | Hand-counted fixture, not observed |

The 1 % marginal and 10 affected people per step are inputs chosen for illustration, not a measured
error rate or prevalence estimate. Exposure assumes every step can be evaluated for every person.
Perfect dependence and independence are shown as the two dependence cases; intermediate dependence
is not estimated. The cohort fixture is not a sample, and no population total is inferred from
marginal need percentages alone.

### 7.1b Phase 3 illustrative effort and outcome counts

| Example | Inputs or fixture | Result | Kind |
|---|---|---|---|
| Repeated defect | One defect D-01, 30 encounters, 20 seconds per encounter, recovery succeeds each time | 30 encounters, 1 unique defect, 30 recovery attempts, 600 seconds (10 minutes), independent completion | Constructed illustrative example; 20 seconds is an assumed cost |
| Unavoidable blocker | 10-step task, blocker at step 8 | 8 encounters counted, 2 unique defects, 20 seconds, blocked; steps 9 and 10 not counted | Constructed illustrative example |
| Accessible alternative | Barrier at step 3, alternative route used | 6 encounters, 1 unique defect, 15 seconds, independent completion | Constructed illustrative example |
| Retry | Two encounters at step 4, second attempt succeeds | 7 encounters across 6 task steps, 1 unique defect, 2 recovery attempts, 40 seconds, independent completion | Constructed illustrative example |
| Equal completion A and B | Both complete the 10-step task independently | A: 0 seconds, 0 recovery attempts; B: 420 seconds, 6 recovery attempts | Constructed illustrative example |
| Outcome fixture | 9 synthetic examples | 5 independent, 1 assisted, 1 blocked, 1 voluntary abandonment, 1 unknown; 6 task completions; 5 confirmations; 2 privacy consequences | Hand-specified synthetic fixture, not observed |

The 20 seconds per encounter and the other time and effort values are illustrative assumptions, not
measurements. They are not inferred from a diagnosis. The simulation's fatigue and capacity costs
can be disabled with the native control; when disabled, no spoons, confidence or minutes are
deducted and a terminal blocker still ends the scripted journey. Task completion and confirmation
are separate fields, and privacy consequences are recorded only on the synthetic records where
stated.

### 7.1c Phase 4 branching fixture and seeded runs

| Item | Value | Kind |
|---|---|---|
| Journey format | `permutations-journey` version `1.0` | Versioned format |
| Branching fixture | `auth-recovery-v1` | Synthetic teaching fixture |
| Fixture coverage | Authentication recovery, optional evidence upload, validation retry, expiry, save and resume, submission and confirmation | Constructed steps and conditions |
| Sampling transition probabilities | Authentication recovery 15 %; evidence upload/skip 50/50; validation pass/retry 80/20; save/resume 50/50; session expiry 10/90; confirmation failure/success 20/80 | **Assumed probabilities**, not measured rates |
| Seeded draw | Stable hash of the seed plus journey ID, step ID and visit number | Deterministic method |
| Pair variants | The after variant removes the confirmation failure; unchanged step/visit IDs keep the same seeded draw | Constructed comparison |
| Export allow-list | Format/version, journey ID/version, mode, seed, six synthetic settings | No personal data fields |
| Original example | The 30-step journey remains separate from this fixture | Retained |

The transition probabilities and step times are illustrative teaching assumptions. They are not
measurements of any service or population. Teaching mode uses explicit conditional routes;
sampling mode ignores those conditions and uses the seeded probabilities without re-aiming a
persona at a defect. Deterministic validation and summaries do not use a seed. Scenario exports
contain no names, contact details, health information or other personal data; unexpected fields
are rejected on restore.

### 7.2 Shared versus unique elements — a question with no source

**There is no published figure for what proportion of a real service's interaction steps are
served by shared elements** (a footer, a navigation block, a template, a component library). This
project searched and did not find one. It is listed as an **unresolved assumption**.

The question matters because it changes the arithmetic materially. If every step is its own
independent draw, 30 steps at 1 % give **26.03 %**. If a shared element is counted once, the same
service gives **1.00 %** when all 30 steps are shared, because there is one distinct thing that can
fail instead of thirty. Both are computed by `sharedElementModel`.

**The old "conservative" claim is withdrawn.** Independence is not the worst case. With a 1 %
marginal chance at each step, the chance of meeting at least one error is at least 1 % and at most
30 %. Positive association (errors occur together) pushes it below the independent baseline;
negative association (errors fall on different steps) pushes it above. The baseline's independence
assumption is one case in that range, not a bound.

**A claim that was made and then withdrawn.** An earlier draft of this section asserted a third
reading: that a shared element was *worse than independent*, failing on every use and pushing the
all-shared case to 100 %. That is wrong. "Counted once" and "the same coin used repeatedly" are the
**same algebra** — both give `1 − 0.99^(N − g + 1)` for g shared steps among N — and a 200,000-trial
internal simulation agreed with the closed form to within 0.17 percentage points at every level of
sharing. The withdrawn claim came from applying a per-use probability to a single element, which
measures a different quantity. It never reached a public artefact; it is recorded here because a
number that cannot be derived is the failure mode this project exists to argue against.

`shared-element-check.mjs` asserts that the page-one table and the page-two function agree, and
that the withdrawn 100 % reading does not reappear.

### 7.3 Weighted random draws are not the fixed baseline

The simulation seeds each step from weight-adjusted hazards whose mean equals the selected per-step
rate. At 1 % the expected count is 0.30, but the chance of meeting at least one error under the
unequal weights is about **26.06 %**, not the fixed baseline's **26.03 %**. The difference is small
and illustrates why the fixed arithmetic and weighted draws are kept separate. Neither is a finding
about people.

### 7.4 Spoon capacity — an assumed input, not a measured one

**No source states how many accessibility barriers exhaust a real person's finite capacity for a
task.** Spoon Theory (Christine Miserandino, 2003 — link, do not reproduce; see the AI-use note
below) describes the phenomenon but publishes no unit budget, because it is not a quantitative
instrument.

The simulator therefore carries the capacity pool as a **stated assumption**: `SPOONS_MAX`, which
is **20** as of 2026-10-20 and was **100** before that. The change is recorded because the original
value silently disabled the mechanic:

- At the stipulated 1 % per step and 30 steps, the expected number of defects per journey is
  **0.30**, and a journey draws a mean of **1.8 spoons**.
- Against a pool of 100 that left the pool **never emptied**, in 600,000 simulated journeys. The
  "gave up" ending was unreachable.
- Against 20, exhaustion is roughly **1.5 %** of journeys and completion remains 96.5 % in the
  illustration.

This is an input chosen so the mechanic is demonstrable. It is **not** an estimate of real
capacity, and it should not be quoted as one. If a source is ever found that quantifies capacity
demand, this number should be replaced and the change recorded here.

### 7.5 Sources with AI-use restrictions

> [!CAUTION]
> **Respect stated AI-use restrictions. Link, do not reproduce.**
>
> Some authors in this field explicitly prohibit AI scraping and reproduction of their work. Where
> a source carries such a restriction, this project links to it for human readers and does **not**
> scrape, summarise, or quote its content.
>
> **Known prohibited sources** (per [ACCESSIBILITY.md → TRUSTED_SOURCES.yaml](https://github.com/mgifford/ACCESSIBILITY.md)):
> - `hidde.blog`
> - `talks.hiddedevries.nl`
>
> Hidde de Vries' writing is a valuable resource for human readers. It is linked, not quoted.
>
> **Before fetching content from any URL**, check
> [TRUSTED_SOURCES.yaml](https://github.com/mgifford/ACCESSIBILITY.md/blob/main/examples/TRUSTED_SOURCES.yaml)
> for an `ai_scraping: prohibited` flag. This applies to contributors and to AI agents.

---

## 8. Evaluation and testing references

| Reference | Use |
|---|---|
| [WAI: Evaluating Web Accessibility](https://www.w3.org/WAI/test-evaluate/) | The evaluation method underpinning [ACCESSIBILITY.md §9](ACCESSIBILITY.md#9-testing-strategy) |
| [WAI: Selecting Evaluation Tools](https://www.w3.org/WAI/test-evaluate/tools/selecting/) | Why a tool score is not a conformance claim |
| [axe-core](https://github.com/dequelabs/axe-core) 4.14 | The automated gate used by `.verify/a11y-gate.mjs`. Deque's engine, run in a real browser. Fails on `critical` and `serious`; reports the rest. |
| [Sa11y](https://sa11y.netlify.app/) | Considered and **not** adopted for the automated gate. It is an authoring-quality tool aimed at content authors, distributed as a CMS plugin and bookmarklet, and its own documentation states it is "**not** a comprehensive code analysis tool, nor… an overlay". Its ~80 checks overlap axe but skew toward content mistakes (link text, heading structure, image quality) rather than CI-blocking conformance failures, and it is not designed to run headless. Its *check intent* informed the manual checklist that `a11y-gate.mjs` prints after each run. Worth revisiting if the project later wants a human-facing authoring check on its own prose. |
| [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/) | Patterns for any interactive component |
| [Manual Accessibility Testing Guide](https://github.com/mgifford/ACCESSIBILITY.md) | The human testing this project has not yet completed |
| [Behavioural Accessibility Automation](https://github.com/mgifford/ACCESSIBILITY.md) | Reflow and focus-visible behavioural checks |

### 8.1 Phase 5 journey-validation fixture

| Item | Value | Use and limits |
|---|---|---|
| [Record a Goose Sighting](https://github.com/mgifford/record-a-goose-sighting) | MIT licence; pinned commit `7f78923ec5c593bf96dbe1d16519850295bafabd`; journey `JRN-001`, six steps, 19 unique declared defect references | A public controlled fixture for separating technical verification from participant evidence. The snapshot in `docs/research/goose-phase5-snapshot.json` is a subset of that commit; the source repository remains authoritative. |
| Scenario `SCN-BASELINE-CHROMIUM-001` | Chromium, light, no forced colours, no reduced-motion preference, 1280×800, pointer and keyboard | Reproducible reference conditions. An emulated browser condition is not a real assistive-technology session. |
| Scenario `SCN-KEYBOARD-GOOSE-001` | Chromium, keyboard-only input | Records the intended input condition; it does not establish that a person can complete the journey. |
| [W3C Involving Users in Evaluating Web Accessibility](https://www.w3.org/WAI/test-evaluate/involving-users/) | Evaluation guidance, not a conformance requirement | Supports the voluntary, compensated participant protocol. |

The project does not modify the Goose repository. The seven conditions in
`docs/research/goose-conditions.json` are protocol specifications; most do not yet have isolated
Goose fixtures. The 2026-12-31 technical checks record browser versions, route-level axe results
and fixture gaps. They record no participant outcomes and no human validation.

### 8.2 Phase 6 downstream evidence sources

| Source | Version and licence | Use and limits |
|---|---|---|
| [Open Scans](https://github.com/mgifford/open-scans) | Commit `c5280f58788031d4912e6d138dc470a9d045f087`; AGPL-3.0 | Observation shape (`a11y-observation/1`) used by the offline importer. The import example is synthetic; no Open Scans code was modified. |
| [Vital Core](https://github.com/mgifford/vital-core) | Commit `28b1c6138c18f41afe07bbed04dc20bc35fae715`; AGPL-3.0 | Target of the documented mapping only. No adapter is implemented. Its snapshot lacks per-page browser, OS, input, assistive-technology and task-outcome evidence, so those stay unknown. |
| [Design System Lab PR #12](https://github.com/mgifford/design-system-lab/pull/12) | Commit `e68aad73e7e9c2f4f3f62ae797e6f27afe477cb2`; MIT | Shared accordion icon remediation example. Evidence is the PR's focused automated check and stated verification limits, not a participant study or conformance claim. |
| [Drupal Core Lab](https://github.com/mgifford/drupal-core-lab) | Commit `1abcf0e160c5ef2c6c925cef08ab151e6081b56c`; GPL-3.0 | Related before/after evidence infrastructure; cited in downstream adoption instructions. No Drupal Core Lab file was changed. |

The Phase 6 examples keep scan outcomes separate from measured task outcomes. They preserve
unknown, untested and manual-review states. Phase 5 participant validation is outstanding, so none
of these sources establishes that a person can complete a task.

---

## 9. Machine-readable and structured standards

| Resource | Use |
|---|---|
| [wai-yaml-ld](https://github.com/mgifford/wai-yaml-ld) | Machine-readable WCAG, for tooling that needs criteria as data |
| [axe-rules coverage](https://github.com/mgifford/ACCESSIBILITY.md) | Which axe rule covers which criterion — useful for checking whether a defect is auto-detectable |

---

## 10. Related and prior work

| Resource | Relationship |
|---|---|
| [ACCESSIBILITY.md](https://github.com/mgifford/ACCESSIBILITY.md) | The framework this repository's commitment file follows |
| [accessibility-skills](https://github.com/mgifford/accessibility-skills) | Installable agent skills for accessibility work |
| [Upstream First](https://github.com/mgifford/upstream-first) | Decision framework for where a fix belongs |
| [SUSTAINABILITY.md](https://github.com/mgifford/SUSTAINABILITY.md) | Companion framework on sustainability |
| [CivicActions open practice — accessibility requirements](https://github.com/mgifford/open-practice/blob/main/open-requirements-library/accessibility.md) | Procurement-language equivalent of these requirements |

### Prior art this project is aware of

The idea that per-page conformance does not equal task success is well established in the field —
WCAG's own **"complete processes"** conformance requirement implies it, and long-standing
practice in inclusive design treats a *task* as the unit of analysis rather than a page.

This project's specific contribution is narrower: expressing the gap as **serial arithmetic over a
stated number of required steps**, with its assumptions and bounds made visible, so that the claim
"99 % is not enough" can be attacked at the inputs rather than accepted or rejected as an opinion.

**If you know of prior work that makes this argument more rigorously, say so in the issue queue.**
The project would rather cite it than restate it.

---

## 11. AI disclosure

The artefacts, tests and documentation have been developed with substantial AI assistance. The
`ACCESSIBILITY.md` file records the tools and scope. AI-generated persona scripts in the simulator
are fictional teaching illustrations. They are **not** input from people with disabilities and must
never be presented as such. No assistive-technology testing or participant research has been
performed by an AI tool.

---

## 12. Withdrawal record: Phase 0

Recorded on 2026-12-30, implementing
[issue #4](https://github.com/mgifford/permutations/issues/4) and the corrections in
[issue #11](https://github.com/mgifford/permutations/issues/11). Old claims are kept here so the
change is reviewable.

| Old claim or construct | Old unit | New position | Status | Source or reason |
|---|---|---|---|---|
| "A service reporting 99 % accessibility can fail a quarter of the people who try to use it." | Share of people | "A 99 % score does not mean 99 % of people can complete a service." The arithmetic figure is a 26.03 % chance of meeting at least one error under stated assumptions. | Withdrawn and replaced | A tool score is not an error rate; a chance of meeting an error is not a share of people blocked. |
| 30 independent interactions at 99 % each give 73.97 % all-success and 26.03 % at least one failure | Probability under assumptions | Same arithmetic, described as a chance of meeting at least one error. | Retained with corrected wording | Derived from `0.99³⁰`; independence and 1 % are assumptions. |
| "Independence is conservative" / "the more conservative reading" | Claim about worst case | Independence is neither the best nor the worst case. With 1 % marginal risk at 30 steps, the chance ranges from 1 % to 30 %. | Withdrawn | Fréchet and Boole bounds. Positive association lowers the chance; disjoint risks raise it to 30 %. |
| "Correlation narrows the variance around the mean." | Variance of failed-step count | Positive correlation **widens** the variance while leaving the mean unchanged. | Corrected | The old statement was backwards. |
| Shared code guarantees identical outcomes | Causal claim | Shared code can make errors occur together but does not guarantee identical outcomes for every person. | Corrected | The mechanism and the person's path both matter. |
| Population-weighted completion 45.2 % to 46.0 % at 99 % quality | Population probability | Withdrawn. Useful group examples remain as hypothetical scenarios with no population total. | Removed from active model | Overlapping categories; assumed removal rates; diagnosis does not determine control usability. |
| Per-group completion from total blockers, partial blockers and degraders | Population probability | Withdrawn. The simulation still uses mechanics as illustration; no population total is computed. | Removed | Total blockers do not remove a known share of a group; partial-blocker fractions have no source. |
| `trueP = componentP / catchRate` and population completion by 30 %, 40 %, 50 % catch rate | Probability | Removed from active calculations and output. No replacement adjustment factor. | Withdrawn | The quotient was the project's own construction, not from any source. A tool score is not an error rate. |
| Deque: "about 40 % of issues" | Share of issues | Deque (2021) reports 57.38 % of issues in first-time audits using its tooling. The 40 % figure is the best tool result in the 2018 UK GDS audit. | Corrected | Misattribution and mixed denominators. |
| Automated tools find "30–40 %" or "30–50 %" of problems | Combined range | Report separately: US Section 508 30–35 % of requirements; Deque 57.38 % of issues; GDS 13–40 % of 142 planted barriers. None is task completion. | Withdrawn and separated | Different counts, different denominators. |
| 60.4 % low-vision keyboard use applied as a removal rate to the mobility group | Removal probability | Withdrawn. It is a published keyboard-preference figure for low-vision respondents, not a mobility measure or a removal rate. | Removed | Walking difficulty is not keyboard dependence. |
| 91.8 % screen-reader-on-mobile treated as 0.95 dependence for semantic defects | Removal probability | Withdrawn. Not a share with no alternative path. | Removed | The source does not support that conversion. |
| "The catch-rate range is the widest lever" | Sensitivity claim | Removed with the catch-rate model. The remaining limits are stated explicitly. | Withdrawn | It described a withdrawn construct. |
| `computePopulationModel` union logic protects against non-additive removal | Model rule | Removed with the population model. The union rule is no longer protected guidance. | Withdrawn | The model it protected is withdrawn. |
| `P_BASE = 0.01` as "99 % component-level accessibility" | Probability | 1 % assumed chance that a required part has an error. Not a tool score or a share of people blocked. | Reworded | Maintainer direction recorded in issue #11. |
| Population model "has no spoon pool and no seed" | Architecture note | The fixed 30-step arithmetic has no seed or spoon pool; the illustrative simulation has both. | Reworded | The population model was removed. |
| Weighted draws described as matching 26.03 % "exactly" | Probability | Only the expected count (0.30) matches. The weighted chance of at least one error is about 26.06 %. | Corrected | Fixed baseline and weighted draws are kept separate. |
| "The journey is 26 % of households" / "a quarter of the users" | Count of people | Removed. 26.03 % is a chance of meeting an error under assumptions, not a count of people. | Withdrawn | Arithmetic about errors does not measure people or households. |
| SC 2.4.11 called "Focus Appearance" in AGENTS.md | WCAG criterion name | SC 2.4.11 is Focus Not Obscured (Minimum), Level AA. Focus Appearance is SC 2.4.13, Level AAA. | Corrected | [WCAG 2.2](https://www.w3.org/TR/WCAG22/) |
| "Focus Appearance" cited as an AA target in AGENTS.md | Conformance level | Corrected to Focus Not Obscured (Minimum), AA. | Corrected | Same. |

**What remains unknown and is stated as such:** the fraction of real steps that share components;
the share of a group with no alternative path to a given control; the real chance of an error at a
required step; whether errors are independent; how much effort a barrier costs a person; and
whether any of this predicts completion without testing with people. None of these gaps is filled
by a new invented number.

---

## 13. Adding a source

1. Add a row with: **value, source, definition and scope, year, kind**.
2. State the **definition**, not just the number — the prevalence disagreement in §2 exists
   because two sources with different definitions were compared as if they were the same.
3. Check the source's **AI-use and licence conditions**. Link rather than quote if restricted.
4. If the figure changes a model input, update the artefact *and* the
   [ACCESSIBILITY.md §13](ACCESSIBILITY.md#13-known-limitations) limitations table.
5. If the figure is an assumption rather than a measurement, **say so here and in the
   interface**. Never let an assumption acquire a citation it did not earn.
6. If a previous claim is corrected or withdrawn, add it to the withdrawal record with the old
   unit and the reason. Do not silently delete it.
