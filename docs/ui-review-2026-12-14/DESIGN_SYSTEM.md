# Design rules from the fresh review

Preserve the institutional blue palette, serif content headings and readable sans-serif controls. Fresh screenshots show a coherent existing visual hierarchy; no evidence justified replacing the brand or adding decorative features.

- Text actions must retain readable words. In a dense table, make row actions nonwrapping and keep wide content in a named, keyboard-scrollable region; do not compress controls into letter columns.
- A calendar month and its controls may wrap as groups. Today stays intact; previous/next targets are at least 44×44 CSS pixels, preserving clear navigation at narrow widths and larger text preferences.
- Asynchronous data belongs to the query that produced it. Pending/failed queries cannot present obsolete row actions or selections as current. Announce loading, provide a local retry and distinguish empty results from failure.
- Asset format must match its advertised type. Fonts remain self-hosted, licensed and visually identical, with real WOFF2 encoding and the same glyph maps/outlines/advance widths/vertical metrics. Compression must not change typography to obtain a smaller payload.
- Existing focus rings, modal focus restoration, reduced motion and text scaling remain product behavior. Geometry/axe checks supplement visual and keyboard inspection, not a substitute for them.

- Short viewports (height ≤500px) use a normally scrolling header and the same Companion trigger in its toolbar. Regular viewports use the floating trigger. Modal semantics and focus restoration must follow the same action across placements.
