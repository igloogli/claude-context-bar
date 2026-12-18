# context-bar Decisions

**D-001 Usage meters instead of the /context category breakdown** (2026-11-03, Accepted)
Context: first version drew one coloured segment per /context category plus a legend; user found it too busy. Decision: three meters (Context, 5h, Week) from `session.measure` / `$.session.usage()`, no breakdown call. Rejected: category segments + legend line.

**D-002 One row, fixed height** (2026-11-03, Accepted)
Context: `Text wrap="truncate-end"` and `flexWrap` still gave two lines in the desktop app. Decision: outer `Box height={1} overflow="hidden"`, fixed 10-cell bars, details clipped rather than wrapped. Rejected: sizing bars from `bodyColumns` (desktop wrapped anyway); thin `━` bars (too hard to see).

**D-003 Colours: per-meter HSL hue, light to dark, red for the last 10%** (2026-11-03, Accepted)
Context: user wanted colour to change as usage climbs. Decision: each meter has a hue (Context 212, 5h 162, Week 268); cells run 80% to 38% lightness, red `#d0605e` past 90%; hex works in the terminal and the desktop app alike. Rejected: traffic-light green/amber/red. Failed: v0.2.0 swapped desktop to theme keys after a mistaken "bars are black" diagnosis; the black was the README's monochrome code block, not the app, so 0.3.0 reverted it. The README now uses `preview.svg` for a coloured preview.

**D-004 Install from the marketplace, not the session hot-reload** (2026-12-06, Accepted)
Context: the mod only ran in the session that built it (its `~/.claude/dev-mods/<session>` copy), so it vanished from every later session. Decision: install at user scope with `claude plugin install context-bar@claude-context-bar`; updates go out via version bump, push, then `claude plugin update`. Rejected: relying on dev-mods hot-reload.

**D-005 Install on every machine that hosts chats** (2026-12-08, Accepted)
Context: after D-004 the bar still never showed, because the user's new chats run on the Surface Remote Control host, where the mod was not installed (Ryzen's own CLI is also older than the desktop engine, so test with the desktop's `claude.exe`). Decision: install on Ryzen and the Surface, and run every update on both. Rejected: assuming the machine Claude runs on is where the user's chats run.

**D-006 Draw empty bars until figures arrive** (2026-12-08, Accepted)
Context: in a new chat `$.session.usage()` can fail before a session is bound, so the snapshot stayed empty and the band drew nothing until a reply came. Decision: `refresh` catches and stores an empty snapshot, and the render falls back to empty bars ("Context ... waiting"). Failed: refreshing inside `ui.render`, since drawing may not write state (2.1.335 refuses `state.set` there).

**D-007 Remote-attached windows do not draw the band; optional status line** (2026-12-15, Accepted)
Context: the user runs chats from the Ryzen app that execute on the Surface (Remote Control). The bar draws in the Surface's own app but not in the Ryzen window; Ryzen's app log shows `[CCD] ui_render` requests only for its own local sessions, so the remote view appears not to request plugin bands (confirmed by the user 2026-12-18: the bar shows when the chat runs on the same computer as the window, never when it runs on another). Decision: `/context-bar status` toggles a one-line text version via `$.ui.status` (the API says status text is sent to remote surfaces), default off so it does not duplicate the bar where the bar draws. Unproven: that the Ryzen remote view shows the status line. Rejected: changing the band itself, since the cause is the client not asking for it.

**D-008 Status line draws block-character bars** (2026-12-15, Accepted)
Context: the user wants the graphical bar in the Ryzen window for Surface-hosted chats, which seems not to ask for plugin bands (D-007). Decision: the status text now draws 8-cell `█░` bars per meter (monochrome, no red end) instead of plain percentages. Failed (2026-12-17): the user reports nothing shows in the Ryzen window, so the status line does not reach it either; plain text also cannot carry colour.
