# context-bar

A Claude Code mod that draws one row above the prompt with three bars: context window fill, 5-hour usage and weekly usage. Each bar has its own colour, running light to dark as it fills and turning red for the last 10%. The usage bars show the time until each limit resets.

```
Context ███░░░░░░░ 25% 50k/200k   5h ███░░░░░░░ 34% 2h10m   Week ███████░░░ 72% 3d3h
```

Type `/context-bar` to hide or show it; the choice is remembered across sessions. The 5h and Week bars appear once Claude Code has a rate-limit reading (subscription plans, after the first reply).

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
