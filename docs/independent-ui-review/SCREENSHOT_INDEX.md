# Fresh evidence index

Environment-local evidence root: `/workspace/work/fresh-audit/evidence/`. Raw screenshots, synthetic accounts and transient tokens are excluded from Git; these paths document provenance and are not permanent hosted artifacts.

`routes-before`, `before`, `staff-before`, `groups-before` and `session-before` were captured before edits against the fresh main baseline. Some broad route baseline screenshots caught lazy-loading fallback; they are preserved honestly and do not establish a content-layout improvement. Final route runners wait for network/render readiness. Local synthetic content also changes during workflow checks, so route screenshots are not pixel-identical datasets.

`height-before` predates the short-height fullscreen fix but follows contrast/copy edits; `long-title-before` predates headline clamping but follows earlier fixes. These are state-specific baselines. Intermediate `after` and engine `*-after` directories are superseded by `*-routes-delivery`, `reusable-final`, `height-after` and the targeted final states for the relevant behavior. Do not add intermediate run counts to final coverage totals.

## Evidence sets

| Directory                  | Records | PNGs | Purpose            |
| -------------------------- | ------: | ---: | ------------------ |
| `routes-before`            |     231 |  210 | Baseline           |
| `before`                   |      34 |   28 | Baseline           |
| `staff-before`             |      48 |   42 | Baseline           |
| `groups-before`            |       8 |    7 | Baseline           |
| `session-before`           |       8 |    7 | Baseline           |
| `height-before`            |       5 |    5 | Baseline           |
| `long-title-before`        |       2 |    3 | Baseline           |
| `chromium-routes-delivery` |     231 |  210 | Fresh verification |
| `firefox-routes-delivery`  |     231 |  210 | Fresh verification |
| `webkit-routes-delivery`   |     231 |  210 | Fresh verification |
| `ad-chromium-routes-final` |      55 |   50 | Fresh verification |
| `native-zoom`              |      84 |   63 | Fresh verification |
| `reusable-final`           |      33 |   28 | Fresh verification |
| `staff-after`              |      48 |   42 | Fresh verification |
| `groups-after`             |       8 |    7 | Fresh verification |
| `session-after`            |       8 |    7 | Fresh verification |
| `height-after`             |       5 |    5 | Fresh verification |
| `long-title-after`         |       2 |    2 | Fresh verification |
| `reachability`             |       8 |    4 | Fresh verification |
| `clearance`                |       7 |    5 | Fresh verification |
| `companion-flow`           |       5 |   15 | Fresh verification |
| `sections`                 |      14 |   70 | Fresh verification |
| `misc`                     |      10 |   50 | Fresh verification |
| `registration`             |       4 |   12 | Fresh verification |
| `reset`                    |       4 |    8 | Fresh verification |
| `session-lifecycle`        |       7 |   16 | Fresh verification |

`regression/` contains freshly executed PDF, reply, admin mutation, attachment, completion-state, deep moderation/guide, post-lifecycle, admin-action, preview-guard and resource/event outputs. TEST_RESULTS distinguishes successful steps from corrected harness failures.

Outside the evidence folder, `password-race.json`, `password-race-after.log`, `session-race-before.log` and `session-race-after.log` capture the renewal race and its regression. `verify-delivery.log`, `build-delivery.log`, `loading-final.log` and `native-zoom-final.log` record source gates. `performance.json` inside the evidence folder contains six current-only login-page lab samples.

## Visual inspection

Twenty-one route comparison contact sheets in `/workspace/work/fresh-audit/review/` were inspected across all ten sizes for public, care, clinician and admin views. Full-resolution targeted inspection covered password/account short-height layouts, companion landscape/modal behavior, rejection/guide/private/support dialogs and extreme content. The contact sheets establish overall layout review; they are not a claim that every pixel of every full-resolution capture was manually certified. Geometry/axe records and functional assertions supplement visual review. Fixed navigation appears at the original viewport position inside a full-page screenshot; this capture behavior is not a duplicated navigation defect.

`resource-footer-before/` preserves four full-size screenshots preceding REV-10. Final `regression/attachments` captures follow its sizing fix. The delivery route matrix follows both this footer change and the WebKit clamp correction; the targeted lifecycle also verifies the changed footer state. Miscellaneous dark-route captures were also retaken with explicit render readiness after the initial desktop snapshots caught loading fallback.

Supplemental workflow contact sheets under `review/states/` were inspected for all admin/staff sections, registration/reset, replies, moderation/guide mutations, PDFs/attachments, preference/error/success states, previews/admin safeguards, session lifecycle and the revised overlays. This review exposed REV-10, which was fixed and recaptured at full resolution.

The earlier `*-routes-final` sweeps reported no geometry/axe failures but visual inspection subsequently revealed the WebKit clamp issue within REV-09. They are superseded by `*-routes-delivery`, which include the corrected inner-span clamp. `long-title-before/webkit-feed-320.png` preserves its reproduction; `title-webkit.log` and `title-webkit-after.log` document 660px →82.5px despite a computed clamp value of 3 before correction. Firefox and Chromium measurements also confirm 82.5px.
