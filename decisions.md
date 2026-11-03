# context-bar Decisions

**D-001 Usage meters instead of the /context category breakdown** (2026-11-03, Accepted)
Context: first version drew one coloured segment per /context category plus a legend; user found it too busy. Decision: three meters (Context, 5h, Week) from `session.measure` / `$.session.usage()`, no breakdown call. Rejected: category segments + legend line.

**D-002 One row, fixed height** (2026-11-03, Accepted)
Context: `Text wrap="truncate-end"` and `flexWrap` still gave two lines in the desktop app. Decision: outer `Box height={1} overflow="hidden"`, fixed 10-cell bars, details clipped rather than wrapped. Rejected: sizing bars from `bodyColumns` (desktop wrapped anyway); thin `━` bars (too hard to see).

**D-003 Colours: per-meter hue, light to dark, red for the last 10%** (2026-11-03, Accepted)
Context: hex colours rendered black in the desktop app (it does not paint raw colours on the band). Decision: terminal keeps the HSL hex gradient; desktop uses theme keys (`suggestion`, `planMode`, `merged`, `error`), dimmed for the first 45%. Rejected: traffic-light green/amber/red; hex on every surface.
