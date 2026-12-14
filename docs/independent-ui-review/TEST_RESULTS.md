# Independent verification results

All results below were executed for this reassessment; previous reports are not acceptance evidence.

## Source and build gates

- `npm run verify`: passed typecheck, ESLint, repository Prettier, 122 frontend tests in 34 files and four release-packaging tests.
- `npm run build`: passed frontend and backend builds. Entry JS 337.82 kB (95.64 kB gzip); CSS 126.57 kB (18.58 kB gzip). These are current build sizes, not a measured speed improvement.
- `npm run test:app-loading`: eight slow/lazy-loading tests passed.
- Added five regression tests: failed-password error focus/draft retention; companion breakpoint/modal/Escape behavior; three session transport tests covering renewal, logout identity and no automatic write replay.
- The renewal test failed before its fix and passed after. Normal password change and restoration each returned 200, displayed success and retained authentication. Obsolete GET 401s retry once; current-session 401 still expires. Original local test password was restored and verified.
- `git diff --check`: clean.

## Browser matrix

Chromium, Firefox and WebKit each completed 21 public/role route combinations at ten exact sizes: 1920×1080, 1440×900, 1366×768, 1280×720, 1024×768, 768×1024, 430×932, 390×844, 360×800 and 320×568. Each engine produced 210 screenshots and 231 geometry/accessibility records, with zero reported findings in the final sweep. An additional AD care account completed five routes at ten sizes (50 screenshots, 55 records), also clear. WebKit on Linux is engine coverage, not a physical Safari/iOS certification.

Native Chrome zoom uses `chrome.tabs.setZoom`, rather than a CSS transform: 125%, 150%, 200% at 1280×720 across the same 21 combinations, 63 screenshots and 84 geometry/axe records. Short-height cases additionally cover 844×390, 568×320, 1024×400 and 640×360. The reusable care-dialog runner produced 33 records and 28 screenshots without out-of-viewport dialogs, axe violations or focus escape.

Keyboard checks covered modal entry, Tab cycles, Escape/launcher restoration, account Sign Out, font reset, password submit/error focus, and PageDown inside named original-text regions. Automated axe scans target WCAG A/AA tags; a clear scan is not a complete accessibility conformance claim.

## Fresh representative workflows

The 27 accounting groups in PAGE_INVENTORY include normal authenticated UI operations, not only mocked render tests. Targeted runs cover invitation registration and one-use reset; feed search/filter/empty states; post creation/error/retry/edit/withdraw/close/reopen; attachment validation/replacement/upload retry/download; replies; PDF extraction/error/retry/protected download; guide editing/publication; moderation publish/private/reject; group creation/member movement; event/resource creation/deletion; notifications/preferences; admin typed mutation safeguards; read-only preview with zero write requests; companion result/error/reset/draft retention; warning/stay/timeout/missing-cookie/current-401 session lifecycle.

Regression output directories record 7 PDF, 8 reply, 6 admin mutation, 7 attachment, 13 completion-state, 10 deep, 7 post-lifecycle, 2 admin-action, 2 preview-guard and 4 functional records. The admin-action harness completed its action preview/commit checks but then used a New Post selector in an offscreen iframe; that unrelated step was not counted as passing. A separate preview-guard run used the actual main-page navigation and verified blocked writes before any POST. Other harness corrections included accessible-name assumptions, audit entry-button navigation, focus timing and waiting for lazy content. These were not classified as product defects.

## Current-only performance sample

Production build preview on localhost, six cold contexts (three desktop 1440×900 and three mobile 390×844), cache disabled, 4× CPU slowdown, 150 ms latency, 204,800 B/s down and 96,000 B/s up. Median desktop FCP/LCP: 1,264/1,588 ms; mobile: 1,112/1,432 ms. Each sample transferred 1,500,270 bytes. Observed long-task blocking is a custom measurement, not Lighthouse TBT. This is synthetic login-page lab evidence, not field Core Web Vitals, authenticated-route benchmarking or a before/after performance claim.

## Limits

No deployed-site interaction or deployment occurred. Physical iOS/Android keyboards, Windows high contrast, actual assistive-technology sessions, human usability research, real SMTP delivery and field performance remain unverified because those devices/services were unavailable or production browser work was paused. All reproduced actionable local findings were fixed; these external limitations are not represented as completed checks.

The final screenshot review additionally caught the resource detail footer label wrapping at 320px. After the small sizing fix, the attachment validation/upload/retry/download/delete workflow and its four-size screenshots were rerun. The final delivery matrix was rerun after both the footer sizing change and the WebKit text-clamp correction.

Visual review exposed WebKit rendering a 660px title even though computed `-webkit-line-clamp` was 3 on the button. Moving the clamp to an inner text span brought the complete button to 82.5px in all three engines, preserving its full accessible name. The final broad route matrices use `*-routes-delivery`. Firefox needed access outside the shell filesystem sandbox to read its temporary profile; no application authentication or browser policy was weakened.
