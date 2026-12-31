# Procurement teaching exercise: can people finish the task?

**Phase 5 validation limit, stated first:** Phase 5 has not completed participant research. Most
controlled Goose fixtures are missing, most technical results are automated or synthetic, and no
human completion, effort, assistance or abandonment claim is validated. Do not use this exercise to
claim that a real service works for disabled people. Use it to ask bidders for the evidence that
would let a reviewer decide.

## Purpose

A procurement panel often receives an automated accessibility score and a claim that a service is
accessible. This exercise separates:

- **WCAG conformance evidence** — whether a defined scope meets cited requirements, as assessed by
  manual and tool evidence;
- **task outcome evidence** — whether people, including disabled people using their own access
  methods, can complete the required task unaided, with assistance, with extra effort, or not at
  all.

Neither one replaces the other. A tool score is not a completion rate, and a participant report
about one journey does not establish conformance for every page.

## Scenario

An agency is buying a public-benefit application. The required task is:

> Create an account, enter fictional income and household information, upload fictional evidence,
> review the answers, submit the application and receive a confirmation.

A bidder claims **99% automated accessibility**. The panel must decide what evidence to request and
how to review it.

## Required task and alternative route

The bidder must define one required task with a stable objective and outcome. It must include:

- an entry point and every required step, using stable step IDs;
- the information a person must have to complete the task;
- at least one documented alternative route, such as assisted completion, a save-and-resume path,
  a non-drawing signature method, or a telephone/in-person route where one genuinely exists;
- the difference between reaching a confirmation and actually completing the task;
- what happens when an alternative route is blocked, unavailable or requires another person.

Alternative routes are part of the task definition. A route that only helps some people must say
who it helps and what it assumes.

## Evidence the bidder must provide

Use the `permutations-journey-evidence/1` format where possible.

1. A machine-readable journey record: objective, steps, required information, alternative routes
   and version.
2. Shared components used by more than one step, with version, source and affected step IDs.
3. Root defects and separate encounters. Repeated uses of the same root defect remain separate
   occurrences but are not counted as separate root causes.
4. Testing contexts: browser, OS, viewport, input method, assistive technology and versions,
   conditions and date. Unknown values stay unknown.
5. Tool versions and rule IDs for every automated observation.
6. Provenance for every claim: repository commit, report path or URL, pull request, manual test
   record or research record.
7. Remediation status for each root defect: open, in progress, remediated pending human review,
   verified, deferred or unknown. Include before/after evidence and residual risks. A verified
   remediation needs both a before and an after run, not only a passing after scan.
8. Manual checks: keyboard, screen reader or other assistive technology, focus, reflow, text
   enlargement, colour independence, forced colours, reduced motion where relevant, errors and
   recovery, and a complete journey.
9. Participant evidence, separately labelled. If none exists, say so. Do not fill the gap with
   persona simulation or an automated scan.
10. A plain-language public summary that states what was tested, what was not, and what remains
    unknown.

## Manual checks the panel should require

- Complete the required task by keyboard only.
- Complete it with at least one participant-selected assistive technology and record the versions.
- Repeat a required step when it is used more than once and record whether the same barrier
  recurs.
- Try every documented alternative route and record where it stops.
- Check focus, visible focus, reading order, error identification and recovery.
- Check narrow width, enlarged text, forced colours and reduced motion where they apply.
- Inspect a shared component before and after its remediation. Record affected steps and residual
  risk.
- Separate WCAG failures from things that stop a person. A drag-only control may be a conformance
  failure and a terminal barrier; low contrast may be a conformance failure and not stop anyone.

## Sample shared-component finding

The public Design System Lab PR #12 is a small teaching example. The laboratory's themed accordion
lost its plus and minus background icon because a shared rule overrode the background image. The fix
used `background-color` and the bundled white icon only in dark appearance. The PR reports focused
Playwright icon checks passed after the fix.

What the panel should notice:

- **Affected steps:** find the collapsed control; expand with Enter; collapse with Space.
- **Before:** the same root defect produced three occurrences.
- **After:** the focused check reported passes for the three steps.
- **Residual risks:** human review was pending, and the full build and suite, Firefox, WebKit, MCP,
  Guidepup and human assistive-technology checks were not run.
- **Not established:** task completion, WCAG conformance or how a person experiences the change.
- **Evidence location:** Design System Lab PR #12 and the fixture JSON in
  [`examples/design-system-lab-accordion.json`](examples/design-system-lab-accordion.json).

The bidder should provide the same kind of before/after evidence for every shared component that
affects more than one required step.

## Review rubric

Use one row per criterion. Record the evidence and the reviewer's judgement. Do not collapse all
rows into a single procurement score, and do not let a scan result satisfy a task-outcome row.

| Dimension | 0 — absent | 1 — claim only | 2 — partial or reproducible evidence | 3 — independently reviewable evidence |
|---|---|---|---|---|
| Scope and version | No journey or version | A claim without stable IDs | Stable steps, version and some context | Versioned journey, steps, entry point, required information and scope differences stated |
| WCAG conformance evidence | No evidence | Score only | Some manual and tool evidence, gaps declared | Defined scope, cited requirements, manual checks, tool versions, provenance and unresolved findings stated |
| Shared-component comparison | None | “Fixed everywhere” | A screenshot or single after scan | Root defect, before/after runs, affected steps, versions, residual risks and review status |
| Task outcome evidence | None | Completion inferred from a scan | Some observed tasks, unclear denominators | Disabled participants, own access methods, required task, alternative routes, outcomes by category, denominator and limitations |
| Manual checks | None | A checklist marked complete | Some checks and environments | Repeatable checks, contexts, findings, gaps and retest status |
| Error recovery and assistance | None | Success messages only | Some errors tested | Errors, recovery, assistance and abandonment recorded separately |
| Remediation and residual risk | None | “All fixed” | Some defects fixed | Defects deduplicated, occurrences retained, after-run evidence, residual risks and owner |
| Provenance and reproducibility | None | Unlinked assertion | Report or repository link | Pinned versions, hashes or commits, testing contexts and an offline import path |
| Plain-language reporting | None | Jargon and scores only | Some explanation | Clear statement of what was tested, what it means, what it does not establish and how to report a problem |
| Phase 5 participant-validation status | Claimed complete | Claim without evidence | Registered protocol | Protocol, ethics/consent, compensation, missing fixtures, no participant results until they exist |

## Recommended award conditions

If participant evidence is absent, the panel should not award points for it. It may require a
contract condition to complete the validation, publish the protocol and report the results, but
must not describe the service as validated in the meantime. A passing scan is a starting point for
review, not evidence of task completion.

## Teaching-use notes

Use synthetic or public data. Do not ask bidders to disclose a person’s diagnosis, health details,
assistive-technology account or private service data. Do not include identifiable participant
records in a tender response. If a live service is used, follow its rules for fictional
information and authorised access.

This exercise is a teaching artefact in `permutations`. It does not modify a downstream
remediation or procurement system and does not claim a validated standard. Link adoption proposals
separately; see [`downstream-adoption.md`](downstream-adoption.md).
