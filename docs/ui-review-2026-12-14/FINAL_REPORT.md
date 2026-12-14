# Independent UI/UX audit — 14 December 2026

## 1. Executive summary

A fresh source and browser review of the actual Hopkins Care Partner Connect repository found **five actionable issue groups: two high and three medium**. All five were implemented and locally verified. The work improves calendar controls, narrow admin table actions, query-specific loading/error recovery, short-screen access and font delivery. Historical audit conclusions and scores were not used as acceptance evidence. Baseline: `a523df53d2ad0779ed0096cd07af0955e9f140c1`.

## 2–3. Initial and final assessment

The baseline already had a coherent institutional palette, useful serif/sans hierarchy, role-scoped navigation, care-partner anonymity and staff moderation. Its main deficiencies were specific interactions: Today split midword, admin actions became letter columns, failed filters displayed obsolete editable results, and short landscape chrome obstructed calendar navigation. Thirty-five mislabeled raw TrueType files added avoidable font bytes.

Final layouts preserve the existing brand and workflows. Calendar controls wrap in readable groups with larger targets; admin row actions remain single-line inside a named scroll region. Pending/failed queries cannot expose obsolete row actions, selections or export. Loading, failure, retry and empty feedback are distinct. Short screens scroll the header and place the existing Companion launcher in its toolbar. Real WOFF2 retains decoded glyph/layout data. Final comparison and functional passes found no remaining material regression within the tested scope.

## 4. Evidence-based quality scores

Scores are heuristic 0–10 judgments of the inspected implementation, not measured usability outcomes or certification. Unchanged scores are intentional. The 9/10 aspiration is not treated as evidence or a reason to inflate results.

| Category                 | Before | After | Basis / remaining deduction                                                      |
| ------------------------ | -----: | ----: | -------------------------------------------------------------------------------- |
| Visual design            |    8.5 |   8.5 | Coherent existing brand; dense staff tools remain visually utilitarian           |
| Typography               |    8.0 |   8.5 | Calendar/table words remain intact; unchanged glyph metrics                      |
| Visual hierarchy         |    8.5 |   8.5 | Clear headings/actions; no evidence justified wholesale redesign                 |
| Layout and spacing       |    8.0 |   8.5 | Short-screen obstruction and row inflation resolved                              |
| Desktop experience       |    8.5 |   8.5 | Workflows and spacious layouts retained                                          |
| Laptop experience        |    8.0 |   8.5 | Zoom/short-height controls verified                                              |
| Tablet experience        |    8.0 |   8.5 | Grouped controls and preserved table scrolling                                   |
| Mobile experience        |    7.5 |   8.5 | 320px labels and landscape interaction improved; physical keyboards unverified   |
| Responsive behavior      |    7.5 |   8.5 | Ten sizes, three engines, short screens and native zoom; emulation limits remain |
| Navigation               |    8.0 |   8.5 | Companion reachable without covering content on short screens                    |
| Information architecture |    8.5 |   8.5 | Existing role-scoped task structure retained                                     |
| Workflow usability       |    7.5 |   8.5 | Stale editable results removed and recovery exercised                            |
| Accessibility            |    7.5 |   8.5 | Targets, keyboard scroll/focus, zoom and axe; real AT remains unverified         |
| Form usability           |    8.5 |   8.5 | Labels/validation/retry verified; no new form redesign needed                    |
| Design consistency       |    8.0 |   8.5 | Consistent readable actions and query feedback                                   |
| Interaction design       |    7.5 |   8.5 | Month targets and launcher placement/focus verified                              |
| Error handling           |    7.0 |   8.5 | Failed Data read no longer looks actionable; retry and empty state               |
| Performance              |    7.5 |   8.0 | Major font-byte reduction; timing does not show a speed win                      |
| Perceived quality        |    8.0 |   8.5 | Removes visible wrapping/obstruction and misleading stale content                |
| Overall user experience  |    8.0 |   8.5 | Five concrete groups resolved; hardware/AT/mail/field validation outstanding     |

## 5–8. Discovery and audited coverage

**12 page families discovered, 12 reviewed locally**, with **21 repeated role/route combinations** and **27 representative workflow groups**. See [PAGE_INVENTORY](PAGE_INVENTORY.md) and [TEST_RESULTS](TEST_RESULTS.md) for definitions. Details/dialogs are states, not inflated page counts. Coverage includes public authentication/invitation, care-partner community tasks, clinician moderation/audit and optional system administration. All six admin sections were visited. Representative guarded operations cover the generic console; not every administrative command or combinatorial branch was executed.

The ten required viewport dimensions were exercised for every repeated route in Chromium, Firefox and Linux WebKit, with 210 screenshots/231 records per engine. Supplemental revealed states, seven-size dialog checks, actual Chromium zoom at 125/150/200%, 130% app text/dark mode and short landscape were exercised. This is local emulation and headless browser testing, not physical-device certification.

## 9–12. Findings and severity

| ID       | Severity | Outcome                                                                                          |
| -------- | -------- | ------------------------------------------------------------------------------------------------ |
| FRESH-01 | Medium   | Calendar label no longer splits; navigation controls have 44px targets                           |
| FRESH-02 | Medium   | Admin row action no longer wraps vertically at 320–390px                                         |
| FRESH-03 | High     | Changed/failed Data queries hide obsolete editable results/selection/export and provide recovery |
| FRESH-04 | Medium   | 35 real WOFF2 font assets with matching CSS metadata                                             |
| FRESH-05 | High     | Short-height header/launcher no longer obstructs calendar activation                             |

**Five identified, five resolved and verified, zero unresolved locally actionable findings on this checklist.** No critical issue was reproduced. External validation gaps below remain unverified; zero open findings does not mean every possible website state is certified. [MASTER_CHECKLIST](MASTER_CHECKLIST.md) records reproductions, acceptance and source map.

## 13–16. Design, responsive, accessibility and usability changes

Readable words and grouped controls take precedence over squeezing actions into narrow columns. Wide admin data intentionally stays keyboard-scrollable. Pending data is identified as pending, failure offers a local retry, and empty success has explicit feedback. Existing masking, permission, reason, exact table confirmation and reauthentication safeguards are retained.

On screens at most 500px high, the existing header scrolls and the same Companion launcher moves into a header slot through a portal. Its dialog/fullscreen behavior remains available; Escape returns focus and portrait resize restores floating placement. All three engines exercised this change. Existing palette, typography, reduced-motion conventions and content hierarchy remain consistent. See [DESIGN_SYSTEM](DESIGN_SYSTEM.md).

## 17. Performance measurements

The 35 converted font files total **1,606,840 →602,304 bytes**, a **62.5% reduction**. Glyph order, Unicode maps, every recorded outline, horizontal advances and vertical ascent/descent were compared after decoding. Existing font licenses remain in place; no runtime dependency was added.

Production cold-login lab samples used three fresh Chromium contexts per desktop/mobile viewport, disabled cache, 4× CPU, 150ms network latency, 204,800 bytes/s down and 96,000 up. Resource transfer **447,102 →247,223 bytes**; font transfer **319,940 →119,968 bytes**. Desktop median FCP/LCP: **1140/1488 →1176/1504ms**. Mobile: **1100/1416 →1200/1520ms**. Maximum CLS stayed approximately **0.00070 desktop /0.00123 mobile**. Payload improved; these timing samples are slightly slower and support **no load-time improvement claim**. They are not Lighthouse or field Core Web Vitals. [Measurements](evidence/performance.json).

## 18–19. Screenshots and verification

[SCREENSHOT_INDEX](SCREENSHOT_INDEX.md) links eight retained before/after images, font integrity and checksums. Full local route/state/workflow images and scripts remain external to Git; exact locations and counts are recorded there. New synthetic data changed fixture counts during exercises, so comparisons are not identical-data pixel tests.

Frontend tests: **124 passing, 34 files**; isolated loading tests: **8 passing**; production frontend/API build passed. New regressions cover the changed-query failure and short-screen portal/focus lifecycle. Final lint/typecheck/format/release packaging status and repository delivery are recorded in [PROGRESS](PROGRESS.md). Three-engine route sweeps and final dialog/zoom/state/targeted checks report no configured axe or geometry findings. Keyboard activation, focus restoration, table scrolling, fault recovery, protected uploads and normal role behavior were exercised. Automated axe results are not full WCAG conformance.

## 20. Limits and blockers

- Physical iOS/Android hardware, on-screen keyboards and VoiceOver/TalkBack/NVDA sessions were unavailable. Linux WebKit is not Safari certification. Human assistive-technology/usability validation is unfinished external work.
- Real SMTP was not configured. Invitation creation and one-use reset/login were exercised locally; mail delivery was not. Reset fixtures used only synthetic users in the isolated development database.
- Production telemetry, CDN behavior, real patient data, production permissions/configuration and field Core Web Vitals were not accessed. Local results do not assert production parity.
- Generic admin command families were reviewed in source and through representative protected actions, not every destructive command. Exhaustive data/state combinations and real native PDF-reader integration are not claimed.

These limits do not block implementing the five source fixes. No credential or production access is required to review them.

## 21. Modified files

`CalendarPage.tsx`; `AdminDataPanel.tsx` and its test; `Header.tsx`; `FloatingChatbotAssistant.tsx` and its test; `useFooterClearance.ts`; `src/index.css`; `public/fonts/font-2.woff2` through `font-36.woff2`; the dialog audit runner's resize-settling wait; this eight-document audit package and selected evidence. No server permission logic, API contracts, production databases or dependency manifests changed.

## 22–23. Delivery, deployment and next steps

Push/PR/merge follows the user's existing explicit authorization and passing required CI; delivery state is recorded in PROGRESS. **No production deployment was performed.** A normal authorized release should include the new static assets and CSS together and then smoke-test short-height Companion placement, calendar, admin query failure/retry and font loading. External hardware/AT, mail and field-performance validation remain recommended release follow-ups. There is no unfinished local implementation item on the five-finding checklist.
