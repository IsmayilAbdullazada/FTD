# Design system decisions

Preserve Hopkins navy (`#002D72`), clinical serif headings, hyperlegible body typography, neutral surfaces, light/dark themes, privacy guidance and existing workflows. This pass refines the existing interface; it does not replace the product identity.

- Responsive header wraps to avoid collisions; compact screens separate brand and controls.
- Shared focus: blue outline in light mode, sky in dark; explicit skip navigation.
- Native buttons for stat/queue selection; current and pressed state communicated in navigation.
- Body text remains existing size scale. Text entry controls have a 16px minimum, including dialogs, to avoid mobile auto-zoom.
- Controls retain existing focus rings; shared outline fills gaps. Staff main actions are at least 44px; member contact links are at least 36px.
- Account and text popovers use viewport bounds. Account adopts existing focus trap/restore hook and includes an explicit close target.
- Form failure remains adjacent to content until retried; empty state is reserved for successfully loaded empty results.
- Admin overview favors labeled numeric cards and definition lists; raw response remains available for technical inspection.
- All CSS motion respects reduced-motion preferences.
- Existing colors that failed contrast checks were adjusted in context; no blanket claim of WCAG conformance.

Session warnings describe the consequence of signing out and use at least 44px actions. Submission failures use alert semantics; session notices use status semantics. These changes support existing security behavior without altering timeout duration or session permissions.

Browser validation covers three engines and actual tab zoom, alongside root text resizing. No new font, brand color, UI framework or runtime dependency was introduced. Optional email settings and resource/research sections retain the upstream design and behavior.
