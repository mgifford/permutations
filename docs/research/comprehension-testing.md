# Comprehension testing protocol

**Status: protocol prepared, not conducted.** This document coordinates with issues #12 and #17.
No participants have been recruited or contacted, no compensation has been agreed, and no findings
exist yet. Human comprehension evidence remains outstanding until people have taken part and their
anonymized findings have been recorded.

## Purpose

The project tests whether readers can explain the central argument in their own words. It does not
test intelligence, memory, arithmetic ability or knowledge of accessibility standards. The
communication is the subject of the review.

The review asks whether a reader can explain:

1. what the site is trying to show;
2. what an automated accessibility score does and does not measure;
3. why a longer application can introduce more chances for a barrier;
4. whether meeting an error always stops someone;
5. what the “one in four” example refers to;
6. what can happen when the same feature causes trouble repeatedly;
7. what they would change in a government application;
8. how they would explain the site to a colleague.

## Coordination and ownership

- **Issue #12:** disability expertise, accessible participation, payment and wording review.
- **Issue #17:** plain language, numeracy and cognitive accessibility of both pages.
- **Maintainer:** decides recruitment, budget, privacy, retention and whether a finding is
  published. The maintainer, not an AI agent, contacts and compensates participants.
- **AI agents:** may draft invitations, note templates and plain-language changes. They must not
  recruit, simulate, invent or report participant feedback.
- **Issue #9:** later technical and participant validation of the journey model. This protocol is
  about understanding the communication, not calibrating the probability model.
- **Phase 5 journey protocol:** [`journey-validation-protocol.md`](journey-validation-protocol.md)
  applies the same consent, compensation, access and privacy principles to controlled Goose tasks
  and records technical and participant evidence separately.

## Participation and access

Recruit a small, varied group through accessible routes. Aim to include:

- people with cognitive and learning disabilities, including people who identify as having
  dyslexia or dyscalculia;
- people with different levels of confidence with mathematics;
- people with different levels of familiarity with accessibility standards or software;
- people who read English as an additional language;
- people who use screen readers, magnification, keyboard-only input or other assistive technology;
- people with different ages, devices and amounts of time available.

Record who was not represented. Do not describe the group as representative of all disabled people
or use the number of participants to estimate a population rate.

Participation is voluntary and can stop at any time without giving a reason. Offer compensation
for the participant’s time and any access costs, with an amount agreed by the maintainer before
recruitment. Offer payment for the agreed session even if the participant stops early. Do not make
payment conditional on giving positive feedback.

Use an accessible format chosen by the participant:

- remote or in-person conversation;
- written answers;
- voice or video recording with consent;
- a screen-sharing walkthrough;
- a document with large text or high contrast;
- an interpreter, relay service or other communication support where available and agreed.

Allow breaks. Do not impose a time limit that prevents completion. Share the questions in advance
if the participant prefers. Let the participant refer to the page throughout. They do not have to
look away or answer from memory.

## Consent and privacy

Before the session, explain in plain language:

- what the project is trying to learn;
- what will happen during the session;
- that participation and every question are optional;
- how notes or recordings will be used, stored and deleted;
- how anonymity and credit will work;
- how to withdraw during or after the session;
- how to ask for a different format or communication support.

Obtain consent before recording. Do not collect medical information, diagnoses, account details,
authentication details or other personal information that is not needed. Use a participant code,
not a name, in the findings record. Keep recordings and identifiable notes outside GitHub and
delete them on the agreed schedule. Publish a quote only with explicit consent.

## Session method

1. **Welcome and access check.** Confirm language, format, breaks, compensation and whether the
   participant has any questions. Confirm consent.
2. **Free explanation first.** Show the site and ask the participant to explore it as they would
   normally. Do not explain the argument first or point to the correct answer.
3. **Teach-back.** Ask the participant to explain, in their own words and preferred format, what
   the site is saying. Use the questions in the next section only after the open explanation.
4. **Follow-up.** Ask what helped, what was confusing, what they would change and what they would
   tell a colleague.
5. **Close.** Ask whether anything should not be recorded, confirm compensation and deletion
   arrangements, and thank the participant.

Do not correct an interpretation during the teach-back. Record it as observed. If a participant
asks what a term means, note that they needed to ask and answer in a way that does not test their
memory.

## Questions

Ask the participant to explain in their preferred format. They may refer to the page.

1. What is this website trying to explain?
2. What does an automated score of 99% tell you?
3. Why might a longer application introduce more problems?
4. Does encountering an error always stop someone?
5. What does the one-in-four example represent?
6. What happens when the same feature causes trouble repeatedly?
7. How would you improve a government application?
8. How would you explain this website to a colleague?

Useful optional prompts, only where they do not supply the answer:

- “Can you point to the part that made you say that?”
- “What would a reader need to know to understand that?”
- “Which words were unclear?”

Do not ask arithmetic questions, ask the participant to reproduce a formula, or treat a wrong
calculation as a failed explanation.

## Analysis and retest

Code each response against the intended understanding, not against a preferred sentence. Record
the observed interpretation, the wording that may have caused confusion, the change considered
and the change made. Keep disagreements visible. If readers infer that “one in four” people are
blocked, or that a 99% score predicts an error rate, revise the wording and retest the revised
version with a new participant or with the participant’s agreement.

Do not turn a small number of responses into a percentage claim. Report findings as observations
from the sessions and state the contexts not represented.

If a reader understands the central argument but asks for more technical detail, record that as a
successful explanation plus a request for optional depth. If a reader can repeat a formula without
explaining what it measures, do not count that as understanding the argument.

## Anonymized findings template

Use one row per observed interpretation or wording problem. Do not include names, contact details,
diagnoses, medical information or recordings in this repository.

| Field | Entry |
|---|---|
| Participant code | P01 |
| Session or round | R1 |
| Task or question | e.g. “What does the score tell you?” |
| Intended understanding | What the page is meant to convey |
| Observed interpretation | What the participant actually said or showed |
| Confusing wording | Exact phrase, if any |
| Suggested improvement | Participant’s suggestion or reviewer’s candidate |
| Change implemented | Link to the text change or “none” |
| Retest result | What a later participant understood, or “not retested” |
| Representation or context note | Relevant access method or language context; no personal data |

Leave cells blank if the session has not happened. Do not fill them with invented observations.

## Current evidence status

- Automated readability and editorial diagnostics: available from `.verify/readability.mjs`.
- Automated accessibility checks: available from `.verify/a11y-gate.mjs`; not a conformance claim.
- Editorial review: `docs/content/plain-language-review.md`.
- Expert accessibility evaluation: outstanding; see `ACCESSIBILITY.md`.
- Comprehension testing with participants: **not conducted**. No findings, quotes or claims of
  understanding are recorded here.

This protocol can be revised after the maintainer agrees the budget, recruitment route, consent
process and privacy arrangements with the people and organizations involved.
