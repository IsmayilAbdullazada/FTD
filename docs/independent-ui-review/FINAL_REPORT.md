# Independent UI/UX review

The fresh local audit is complete: ten reproduced problem groups were fixed (five P1, five P2), with no known actionable finding left open in the tested scope. The most consequential fix prevents an obsolete request's 401 from signing out a successfully renewed password session. Short-height dialogs, account menus and the Care Companion now keep controls reachable; extreme content no longer dominates feed previews or moderation actions.

This reassessment began from main `f673dce` after the user paused the deployed browser. Previous audit conclusions and scores were not used as acceptance evidence. Current source discovery, new captures and newly executed workflows determined the findings. Existing tools/accounts were reused as infrastructure. No production site audit or deployment is implied.

## Scope and outcome

Twelve source-discovered route families, 21 repeated role/route combinations and 27 explicitly enumerated workflow groups were exercised. Chromium, Firefox and WebKit each completed the ten-size route matrix with zero final reported geometry/axe findings. An additional AD care account, native Chrome zoom, keyboard navigation, dark appearance, long/unbroken content, network errors/retries, session expiry and revealed dialog states received targeted checks. See PAGE_INVENTORY for the accounting boundary and TEST_RESULTS for evidence and limitations.

| Finding                                    | Before                                                                | Result                                                                                                                        |
| ------------------------------------------ | --------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| REV-01, P1: clipped dialogs/error feedback | Short screens cut off actions; password error at y=-98.5 after submit | Viewport-bounded scroll regions; visible/focused error at y=114.5 with draft retained                                         |
| REV-02, P1: covered account controls       | Popover below viewport/behind bottom navigation                       | Remaining-height scrolling and corrected stacking; Sign Out and text reset reachable                                          |
| REV-03, P1: companion focus escape         | Mobile fullscreen was non-modal; Tab escaped behind after five steps  | Modal semantics/background isolation only when fullscreen; focus cycle contained; Escape restores launcher                    |
| REV-04, P2: unreadable secondary text      | Light 2.63:1 and dark user timestamp 3.68:1                           | Readable contextual foregrounds; final light/dark message/error scans clear                                                   |
| REV-05, P2: misleading search promise      | “24/7 Peer Support”/“care protocols”                                  | “Guides and community search”; actual guide/discussion search, citations and recovery retained                                |
| REV-06, P1: unusably short companion       | 32px reading area at 640×360                                          | Fullscreen on short heights; 156px reading area, 186px at 844×390; mobile autofocus avoided                                   |
| REV-07, P2: excessive moderation scroll    | 12k original text pushes decisions thousands of pixels down           | All 12,263 characters retained in a named 286px keyboard-scrollable region; actions reachable                                 |
| REV-08, P1: renewal race                   | Password succeeds, old GET 401 hides success through false logout     | Session generation ignores obsolete expiry; stale GET retries once, writes never replay; real current expiry preserved        |
| REV-09, P2: oversized card title           | Unbroken 255-character title takes 660px                              | Three-line 82.5px text preview inside the button in all three engines, full accessible name/title and complete detail heading |
| REV-10, P2: compressed reader action       | Resource detail Close label wraps into three lines at 320px           | Button keeps intrinsic width and a 44px minimum height; adjacent links wrap in remaining space                                |

No wholesale aesthetic replacement was justified by the fresh baseline. The existing brand, typography hierarchy, responsive grids and navigation were coherent across the inspected route matrix. Changes address measured failures and preserve established workflows. DESIGN_SYSTEM records the resulting overlay, contrast, focus and long-content rules.

## Fresh quality assessment

These are reviewer judgments on a 10-point scale, not usability-study results or computed compliance scores. Unchanged values mean no new defect was established in that area; they do not certify all possible states. An 8–8.5 reflects a strong inspected local experience with remaining external validation, not a claim of universal 9/10 quality.

| Category                      | Baseline |   After | Basis                                                            |
| ----------------------------- | -------: | ------: | ---------------------------------------------------------------- |
| Visual hierarchy              |        8 |       8 | Consistent page headings and primary actions                     |
| Brand consistency             |        8 |       8 | Existing coherent institutional palette preserved                |
| Typography                    |        8 |       8 | Readable scaling in inspected layouts                            |
| Spacing/layout                |        7 |     8.5 | Short-screen bounds and extreme-content containment              |
| Navigation                    |      7.5 |     8.5 | Account controls remain above mobile navigation                  |
| Information architecture      |        8 |       8 | Clear role routes and content sections                           |
| Mobile usability              |        7 |     8.5 | Modal containment and short-height companion                     |
| Tablet/desktop responsiveness |      7.5 |     8.5 | Ten-size and landscape verification                              |
| Zoom/reflow                   |        7 |     8.5 | Real 125–200% browser zoom plus bounded overlays                 |
| Keyboard interaction          |        7 |     8.5 | Focus containment/restoration and scrollable regions             |
| Accessible semantics          |        7 |     8.5 | Modal state and named companion input/regions                    |
| Contrast                      |        7 |     8.5 | Reproduced companion contrast failures corrected                 |
| Form usability                |        7 |     8.5 | Visible failed-password summary with retained fields             |
| Error recovery                |        7 |     8.5 | Renewal race fixed; retries and drafts exercised                 |
| Status feedback               |        7 |     8.5 | Password success remains visible after renewal                   |
| Content clarity               |      7.5 |     8.5 | Search wording matches delivered capability                      |
| Long-content resilience       |      6.5 |     8.5 | Feed preview clamp and complete moderation text                  |
| Role workflow completeness    |        8 |     8.5 | Fresh representative normal UI lifecycles                        |
| Cross-engine consistency      |        8 |     8.5 | Final Chromium/Firefox/WebKit matrices clear                     |
| Performance                   |  Unrated | Unrated | Current-only synthetic sample; no comparable baseline/field data |

## Validation and limits

Source verification passed 122 frontend tests, four packaging tests, typecheck, lint, formatting and frontend/backend builds. Eight lazy-loading tests passed separately. Five new tests protect the important behavioral changes; the renewal regression failed before the fix. Browser proof uses normal local authenticated UI and synthetic data. SCREENSHOT_INDEX distinguishes untouched baselines, intermediate captures, final runs and contact-sheet visual review.

Local cold-login lab medians were desktop FCP/LCP 1,264/1,588ms and mobile 1,112/1,432ms under the documented throttling. There is no before/after speed claim. No new runtime dependency, database migration or server authorization/session policy change was introduced. The transport retries obsolete reads at most once and does not replay writes.

Physical device keyboards, actual screen readers, Windows high contrast, real SMTP delivery, human usability research and field performance require devices/services outside this environment. Production browser work remains paused. These limits are explicitly unverified; passing automated scans does not establish complete WCAG conformance. No known local P0/P1/P2 finding from this reassessment is deferred behind them.

## Delivery contents

Product changes touch UpdatesPage, Header, SessionTimeoutModal, FontSizeSelector, ChangePasswordModal, CreateCohortDialog, FeedPostList, FloatingChatbotAssistant, GuideUploadDialog, RejectPostDialog, ReviewQueuePanel, shared HTTP transport and short-height CSS. Behavioral tests cover password error focus, companion breakpoints and transport renewal. Audit infrastructure adds `scripts/ui-dialog-audit.mjs`, a package command/ignored output directory and reliable route capture readiness. Eight documents in this directory hold the checklist, inventory, design rules, progress, test results, evidence index, report and handoff.

The delivery branch is `feat/independent-ui-review`. GitHub PR status and required CI checks determine merge readiness; this report does not substitute for those checks. No deployment was performed.
