# context-bar

A Claude Code mod that draws one row above the prompt with three bars: context window fill, 5-hour usage and weekly usage. Each bar has its own colour, running light to dark as it fills and turning red for the last 10%. The usage bars show the time until each limit resets.

![context-bar preview: Context, 5h and Week bars, the Week bar ending in red](preview.svg)

Type `/context-bar` to hide or show it, and `/context-bar status` to also (or instead) show the same figures as one line of block-character bars (no colour) for windows that do not draw the bar, such as the desktop app viewing a chat that runs on another computer; the choice is remembered across sessions. The 5h and Week bars appear once Claude Code has a rate-limit reading (subscription plans, after the first reply).

## Install

At the prompt of a terminal session:

```
/plugin install context-bar --marketplace igloogli/claude-context-bar
```

Answer `y` to add the marketplace, then pick a scope.

From a shell:

```bash
claude plugin install context-bar --marketplace igloogli/claude-context-bar
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace with `igloogli/claude-context-bar`, then Add plugin.
