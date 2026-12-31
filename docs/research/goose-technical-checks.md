# Record a Goose Sighting: technical checks

**Run date:** 2026-12-31. **Status:** technical verification only. No participant outcomes were
observed. This is not a human accessibility evaluation and not a conformance result.

## Fixture and environment

| Item | Value |
|---|---|
| Source repository | <https://github.com/mgifford/record-a-goose-sighting> |
| Pinned commit | `7f78923ec5c593bf96dbe1d16519850295bafabd` |
| Snapshot file | [`goose-phase5-snapshot.json`](goose-phase5-snapshot.json) |
| Journey | `JRN-001`, “Report a goose sighting”, six steps |
| Declared defects referenced by JRN-001 | 19 unique IDs |
| Scenario | `SCN-BASELINE-CHROMIUM-001` (conditions in snapshot); `SCN-KEYBOARD-GOOSE-001` records keyboard-only input |
| Browser | Google Chrome 159.0.8154.113, headless |
| Operating system | macOS 27.3, build 26C62 |
| Viewport | 1280 × 800 CSS px |
| Colour scheme | light |
| Forced colours | none |
| Reduced motion | no-preference |
| Input method | Chrome DevTools Protocol: programmatic navigation, pointer activation for one radio, and Tab/Enter/Space key events |
| Assistive technology | none used; no screen reader, magnification, switch or other AT was evaluated |
| Axe version | axe-core 4.14 from this repository, tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `best-practice` |

The deployed site under `https://mgifford.github.io/record-a-goose-sighting/` was used. The
snapshot records the data commit, not a deployed build identifier; the deployed manifests were not
independently hashed. This is a limitation of the technical run.

The exact route results and browser environment are recorded in
[`goose-technical-results.json`](goose-technical-results.json).

## Reproducible commands

The deterministic fixture/condition check is part of this repository's suite:

```bash
cd .verify
node goose-fixture-check.mjs
```

The browser checks used a temporary Chrome DevTools Protocol script with the axe-core file already
installed in `.verify/node_modules`. They are reproducible with a Chrome binary on the path and a
local checkout of Goose at the pinned commit, but were not added to `npm run all` because they
require the public Goose site and network access. A future harness should accept a local built
fixture so it can run offline.

## Automated scan on the available JRN-001 routes

These are axe results on each route as loaded. They are not findings about a complete journey, and
they do not include keyboard reachability or most assistive-technology behaviour.

| Route | axe violations (impact, nodes) | Declared JRN-001 reference present? |
|---|---|---|
| `steps/start/` | `region` (moderate, 2) | Not in the JRN-001 step references; likely shared-shell or an unreferenced page defect |
| `steps/geese-liked/` | `color-contrast` (serious, 1); `document-title` (serious, 1) | Yes: `geese-low-contrast`, `geese-empty-title` |
| `steps/goose-type/` | `meta-viewport` (moderate, 1) | Not in the JRN-001 step references; a `goose-type-viewport-blocks-zoom` record exists outside this step's reference list |
| `steps/date-saw-goose/` | none | No JRN-001 defects declared for this step |
| `steps/check-your-answers/` | `heading-order` (moderate, 1); `image-alt` (critical, 1) | `check-heading-order` is referenced. The image-alt finding corresponds to a decorative-image record not in this step's reference list |
| `steps/end/` | `image-alt` (critical, 2); `link-name` (serious, 1) | `end-gif-alt` is referenced. The additional findings are not all in the JRN-001 reference list |

**Observation:** the automated scan did not detect the keyboard blocker at
`JRN-001-S02` (`geese-tabindex`), which removes the Continue button from the sequential tab order.
This is consistent with the project's distinction between what automated tools can detect and
what a keyboard user meets on the path.

## Keyboard checks

At `steps/geese-liked/`:

- The Continue control is a native `<button>` with `tabindex="-1"`.
- A Chrome DevTools Protocol Tab walk from the top of the page visited the shared navigation,
  the radio input and the related-link area. Continue was not reached in the first 20 Tab stops.
- Activating the “Yes” radio with a pointer and then focusing it and sending Enter did not submit
  the form. Sending Space selected or confirmed the radio and also did not submit. The URL stayed
  at `steps/geese-liked/`.
- The claim in the earlier review that Enter on a radio still submits the form was **not
  reproduced** in Chrome 159 under these conditions. It remains a disputed alternative, not an
  established accessible route.

These are browser-level technical observations. They do not establish whether a particular person
would recover, ask for help, use another device or stop trying.

## Seven controlled conditions: fixture availability

The full condition definitions and illustrative predictions are in
[`goose-conditions.json`](goose-conditions.json). The current availability is:

| Condition | Fixture status | Available evidence / missing work |
|---|---|---|
| Baseline, no declared barriers | **Missing clean baseline** | `JRN-001` and `SCN-BASELINE-CHROMIUM-001` exist, but JRN-001 contains 19 declared defects. A clean control route is not published. |
| One blocker | **Partial existing barrier** | `geese-tabindex` exists at `JRN-001-S02`. It is not isolated: the page also declares missing title, missing legend and low contrast. |
| Five recoverable barriers | **Missing controlled variant** | Five named non-terminal JRN-001 barriers exist, but no controlled route contains exactly those five and no other barrier. |
| One barrier repeated five times | **Missing controlled variant** | `geese-low-contrast` exists once; no same-objective five-repeat fixture is published. |
| Five distinct recoverable barriers | **Missing controlled variant** | The five barrier IDs exist across the journey, but there is no equivalent route with exactly those five and no others. |
| Accessible alternative | **Contested / not reproduced** | `geese-tabindex` is available. The suggested Enter-on-radio alternative did not reproduce in this Chrome run, and no complete alternative route was published. |
| Shortened three-step route | **Missing controlled variant** | No shortened route of the same objective is published. Three steps is a protocol specification, not a fixture. |

The missing fixture work is real work in the Goose repository and must be reviewed there. This
repository does not modify Goose or claim the missing conditions exist.

## Limits of this run

- The automated scan covers one browser, one operating system, one viewport, one colour scheme and
  no assistive technology.
- It does not test human effort, recovery, assistance, abandonment or time.
- Axe findings are not a WCAG conformance result; axe checks only the rules it can evaluate.
- The deployed build is not cryptographically tied to the pinned data commit.
- The keyboard walk used synthetic browser key events, not a person using a keyboard.
- No screen reader, magnification, switch, voice-control, forced-colours, dark-mode or reduced-motion
  user session was performed.
- The condition fixtures needed to compare predictions with observations are mostly missing.

These limits are also recorded in the protocol and discrepancy log.
