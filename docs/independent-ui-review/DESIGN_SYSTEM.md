# Independent design decisions

Keep the clinical navy/neutral identity, existing fonts, light/dark appearance, safety guidance, content and role-specific workflows. Fresh evidence supported targeted interaction/layout changes rather than a new visual identity.

- Dialogs reserve outer viewport padding and scroll their content on short screens; fixed headers remain available where forms need them.
- Header popovers layer above bottom navigation and use the actual remaining viewport height.
- Care Companion uses a full-screen modal at width <640px or height ≤500px, with background isolation, contained focus and launcher restoration. Larger views remain non-modal.
- Fullscreen opening does not automatically focus the input and summon a mobile keyboard. Physical keyboard behavior remains an external check.
- Companion copy identifies guide/community search; timestamps and footer text have readable contextual foregrounds in both themes.
- Long original/context text stays complete in named, keyboard-scrollable regions. Feed headlines use a three-line summary while detail views and accessible names preserve the full title.
- Failed password submissions focus a visible error summary without clearing fields. Session renewal distinguishes old request responses from the current session; safe read retries are bounded and writes are never automatically replayed.

No new runtime dependency, font, brand palette, API permission or server authentication policy was introduced. These decisions follow observed task failures, not earlier audit scores.
