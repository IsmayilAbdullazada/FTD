# Part 1 — Sign in

Baseline `866c8cf`; actual local repository app on ports 5173/3000, with synthetic users and unchanged normal cookie authentication. This document closes only the sign-in page and its entry points. Password recovery, invitation registration and signed-in features remain separate pending parts in [COVERAGE](COVERAGE.md).

## Findings

| ID       | Severity | Reproduction                                                                                                                                                                     | Implementation                                                                                                                               | Acceptance                                                                                                                                 |
| -------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| LOGIN-01 | High     | Tab from password through visibility/Remember me to Sign in. The button matches `:focus-visible`, but its outline is none and its shadow is unchanged from the unfocused button. | Explicit focus-visible ring and offset, with dark background offset.                                                                         | Distinct computed focus appearance and visible screenshots; Enter submits once.                                                            |
| LOGIN-02 | Medium   | Hover Sign in in dark mode. White 14px bold text on the old blue-500 hover color measures 3.76:1 instead of the required 4.5:1.                                                  | Use dark blue-700 hover, consistent with the shared primary Button.                                                                          | Stable hover scanned explicitly in both themes and all matrix cases, with zero contrast findings.                                          |
| LOGIN-03 | Medium   | Open Community Guidelines at 320px with persisted 130% text. The header breaks Community/Guidelines midword and the footer splits Close.                                         | Give the title room, hide the decorative shield on small screens, retain the close target, and prevent the footer button shrinking/wrapping. | Heading words and Close remain on intact word lines; bounded scrolling dialog, keyboard containment/Escape/focus return remain functional. |

The third finding was caught by image inspection after geometry and axe checks passed. The browser runner now tests word line rectangles as well as bounds; merely capturing screenshots is not sufficient acceptance.

## Checks required before closing this part

| Area                     | Checks                                                                                                                                                                        |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Initial form             | Visible labels, username/current-password autocomplete, masked password, expected theme/text scale and brand imagery                                                          |
| Validation               | Empty identifier and empty password rejected by native form validation without a login request                                                                                |
| Visibility/control state | Show/hide via keyboard, correct input type, Remember me checked/unchecked, theme switch in both directions                                                                    |
| Keyboard                 | Visible submit focus, Enter activation, one request while the pending button is disabled                                                                                      |
| Failure/recovery         | Invalid credentials, 503 with a long unbroken reference, aborted network request, retry, retained entered credentials                                                         |
| Navigation               | Forgot-password email prefill and return; invitation entry and return; guidelines open, contained Tab cycle, scrolling/bounds, intact labels, Escape and trigger focus return |
| Successful role entry    | Real care email and Clinic Patient ID, clinician and admin; session vs persistent HttpOnly cookie; authenticated reload                                                       |
| Responsive/a11y          | All ten required sizes plus 844×390/568×320; light 100% and dark with persisted 130% text; Chromium/Firefox/Linux WebKit; axe A/AA tags; real Chromium zoom 125/150/200%      |
| Performance              | Fresh production cold-login lab sample; no speedup claimed for these CSS changes                                                                                              |
| Source gates             | Typecheck, ESLint, formatting, frontend tests, release tests and production build                                                                                             |

Before authentication there is one shared form for all roles. The full UI-state matrix applies to that common form. Each engine additionally performs four real login/cookie/reload cases across phone/tablet/desktop sizes; this is not a claim that every role's signed-in page has been retested. Those views belong to later parts. Failed UI requests are deliberately intercepted locally so repeated fault scenarios do not trigger account lockout or real security mail. Successful login uses the actual API and database.

## Evidence and reproducibility

Runner: `scripts/ui-signin-audit.mjs`. It writes results to an external output root; `AUDIT_ACCOUNTS_FILE` optionally enables normal synthetic-account success checks. Credentials must remain outside Git. Example:

```sh
AUDIT_CHROMIUM_PATH=/usr/bin/chromium \
AUDIT_OUTPUT_DIR=/workspace/work/section-audit-2026-12-14 \
AUDIT_ACCOUNTS_FILE=/workspace/work/ui-audit/accounts.json \
node scripts/ui-signin-audit.mjs complete
```

Set `AUDIT_BROWSER=firefox` or `webkit` and a suitable `PLAYWRIGHT_BROWSERS_PATH` for other installed engines. Host-specific WebKit libraries and Firefox temporary-profile access were resolved only in the local environment; no app security settings changed.

Raw artifacts: `/workspace/work/section-audit-2026-12-14`. Only the `complete` phase is final acceptance after all three fixes. The earlier `before` run was interrupted after implementation began; later mixed samples are excluded from baseline claims. The original focused 390px viewport capture and the initial failing baseline focus records establish LOGIN-01. The unchanged old dark hover color was independently reproduced with a full axe failure summary. Earlier intermediate matrices found the hover issue; they are not passing acceptance runs. WebKit serializes 130% as `20.799999px`, so font-size validation uses a 0.1px numerical tolerance. Theme snapshots wait for the actual mode/class and render to settle after toggling.

## Final status

All three findings are implemented and browser-verified. The complete matrix has **28 records and 96 screenshots per engine**: 24 UI cases (12 viewport sizes ×two theme/text configurations), plus four real login/cookie/reload cases. Combined: 72 complete UI scenarios and 12 real success cases. Configurations are light/100% and dark/persisted 130%, not every possible combination of theme, font size and browser preference. Every configured axe, overflow, focus, dialog-boundary and word-line check passes.

Additional checks: **12 touch scenarios** in Chromium/WebKit at 320/390/768, both configurations; **six native Chromium zoom scenarios** at 125/150/200%, light/dark. All pass. Touch delivery was verified with actual `touchstart` events; Linux WebKit reports zero navigator.maxTouchPoints despite receiving the emulated events. This remains emulation. The normal Playwright screenshot method cropped native-zoom captures; CDP surface screenshots replaced those images and were visually reviewed. Actual viewport/dialog bounds and keyboard focus checks remain intact.

Reviewed the three-engine initial/focus/error/guidelines contact sheets at all 12 sizes, corrected settled-theme captures and full-size narrow modal/focus/hover comparisons. Touch and native-zoom images were reviewed separately. Initial rapid-theme-toggle captures could retain an intermediate composited frame; initial images were recaptured after persisted-theme reload with computed mode/font measurements. The retained theme JSON records these separate 24-case capture sweeps per engine.

Production lab medians: desktop FCP/LCP **1128/1456ms**, mobile **1156/1488ms**; resource transfer **247,294 bytes**, font transfer **119,968 bytes**; maximum CLS approximately **0.00070/0.00123**. Three samples per viewport under the throttling recorded in [measurements](evidence/performance.json). These are current local samples; no performance speedup or field result is claimed for the CSS changes.

| Finding           | Before                                   | After                                  |
| ----------------- | ---------------------------------------- | -------------------------------------- |
| Keyboard focus    | [Before](evidence/focus-before.png)      | [After](evidence/focus-after.png)      |
| Dark hover        | [Before](evidence/hover-before.png)      | [After](evidence/hover-after.png)      |
| Large-text dialog | [Before](evidence/guidelines-before.png) | [After](evidence/guidelines-after.png) |

[200% sign-in](evidence/zoom-200-signin.png), [200% guidelines](evidence/zoom-200-guidelines.png). Per-engine result JSON, theme captures, touch/zoom results and checksums are retained in `evidence/`. Source gates passed: typecheck, ESLint, repository formatting, all 124 frontend tests and all four release tests; production frontend/API build also passed. Part 1 is verified locally; next part is password recovery, not a whole-site completion declaration. No physical-device keyboard, VoiceOver/TalkBack/NVDA or production session is certified. Linux WebKit is not a physical Safari/iOS run. Real SMTP and production telemetry are not tested; recovery internals are pending part 2, not a pass inferred from its entry link.
