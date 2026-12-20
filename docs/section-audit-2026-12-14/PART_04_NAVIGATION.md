# Part 4 — Shared navigation: practical verification

Baseline: main `9f98df0` (PR #30). Implementation: `3a387ff`, including its three preceding fix commits. The implemented changes are ready for merge under the user's revised practical scope. This is not a whole-site completion or accessibility-conformance claim.

The user asked to prioritize real workflow frustration and stop exhaustive screen-size/accessibility work. Existing useful fixes and their evidence are retained. Remaining effort moves to sessions, writing/submitting questions, finding discussions, and the other user/staff workflows.

## Implemented fixes

| ID            | Change                                                              | User benefit                                                                               |
| ------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| NAVIGATION-01 | Viewport-anchored text-size panel, close control and keyboard order | Controls stay on screen when the header wraps.                                             |
| NAVIGATION-02 | Bounded, scrollable support card                                    | Contact actions remain reachable.                                                          |
| NAVIGATION-03 | Stronger support action/close colors                                | Actions are easier to see.                                                                 |
| NAVIGATION-04 | Measure mobile navigation height and reserve space for it           | Labels, footer and floating controls avoid overlap.                                        |
| NAVIGATION-05 | Recover from blocked theme storage                                  | Unavailable preferences no longer blank the app.                                           |
| NAVIGATION-06 | Expose selected Light/Dark state                                    | Appearance selection is unambiguous.                                                       |
| NAVIGATION-07 | Correct page/local focus-scrolling margins                          | Keyboard users can reach actions in compact dialogs.                                       |
| NAVIGATION-08 | Active-dialog backdrops and outside-dismissal focus                 | Tapping outside closes the account menu reliably.                                          |
| NAVIGATION-09 | Darker Sign Out text                                                | Its hover contrast improves from 4.12:1 to at least 5.49:1 in the focused Chromium checks. |
| NAVIGATION-10 | Use visible mobile navigation names and describe pending reviews    | Posts/Review names match their labels; the full pending count is available.                |
| NAVIGATION-11 | Wrap appearance groups, emergency text and contact layout           | Enlarged labels and the clinic phone number remain readable.                               |

## Verification

- Final configured touch sweep: 36 passing cases across all roles, two theme/text configurations, Chromium/WebKit and three phone/tablet views.
- Final native zoom sweep: 18 passing cases across all roles and two configurations at 125%, 150% and 200% real browser zoom.
- Real isolated API journeys: all three roles sign in, visit shared destinations, change appearance and sign out. The session cookie is removed, `/users/me` returns 401, and reload stays signed out.
- Focus/hover checks: 36 passing targeted cases across three engines. Storage failures: 18 passing cases across three engines and two system themes.
- Readability: six account cases fail before and pass after; ten shared-region checks pass after the correction.
- Public-flow regression: 28 sign-in checks, six reset zoom cases and six registration zoom cases pass.
- Source checks: type checking, lint, formatting, 150 unit tests in 39 files, four release checks, eight loading tests, and frontend/backend production builds pass.

The final touch/zoom/API sets cover the implementation's practical interactions. Earlier focused checks are supporting regression evidence. The complete exhaustive matrix was not accepted: its strict account/avatar label rule remains deferred under the revised scope. Its raw finding is retained, rather than described as passing. Full accessibility certification, physical-device/assistive-technology checks and production delivery remain outside this local verification.

See [evidence interpretation](evidence/navigation/SCANS.md), [gate results](evidence/navigation/gates.json) and [artifact hashes](evidence/navigation/manifest.json). Parts 5–19 still require their workflow audits.

## Merge-gate maintenance

The current dependency audit identified a critical advisory affecting the previously locked Vite release. Vite is now locked to patched 8.3.7 with a minimum dependency range of ^8.3.7. The moderate-or-higher audit gate passes; source verification and the release/build checks are rerun against the patched toolchain.
