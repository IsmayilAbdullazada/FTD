# Independent review progress

The user paused deployed-browser work and requested an unbiased reassessment. The current main revision (`f673dce`) became the new baseline. Previous audit conclusions were not read to select/dismiss findings or reused as passes. Existing local services, synthetic accounts and installed browsers were environment infrastructure only.

Fresh source discovery identified twelve route families and role restrictions. New portrait/landscape screenshots exposed clipped dialogs, popover stacking, companion focus/contrast/height problems and misleading search wording. Functional and extreme-content checks then found offscreen password errors, excessive moderation-text height, unbounded card headlines and a password-renewal race.

Ten grouped findings are implemented. Notable measured changes: 32px →156px companion reading area at 640×360; 660px →82.5px long-title preview at 320px; password errors move from above the visible region to visible/focused; full moderation text remains keyboard-scrollable. The renewal race failed a new regression before the fix and passed afterward; normal password change/restoration now preserves success without false logout or feed error.

Fresh deep checks cover guides/PDF, replies, moderation, membership, registration/reset, resources/events, admin safeguards, preferences and session expiry. Scripts use new evidence directories. Harness mistakes (role/name assumptions, the audit entry page requiring a button click, iframe navigation outside its parent viewport, resize/focus timing, and capture before lazy content rendered) were corrected rather than counted as product findings or passes.

Final source gates and browser/zoom results are consolidated in TEST_RESULTS. Delivery branch: `feat/independent-ui-review`. No production site interaction occurred during this reassessment and no production deployment was performed.

A final workflow screenshot review found a tenth issue: the resource detail Close button compressed into three lines at 320px. Its intrinsic width and 44px minimum height are now preserved; adjacent links remain flexible. The complete attachment lifecycle was rerun after this final adjustment.

The final cross-engine image review exposed a WebKit exception within REV-09: clamping directly on a button was ineffective despite the computed style. Clamping its inner text span instead yielded 82.5px in all three engines. Delivery route matrices were rerun after this correction.
