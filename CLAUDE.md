# context-bar

## Identity
A Claude Code mod (hooks module plugin) that draws one row above the prompt: context window fill, 5-hour and weekly usage as coloured bars. Public repo `igloogli/claude-context-bar`; this folder (`~/dev/claude-context-bar`) is the canonical source.

## Resources
- `hooks/register.tsx`: the mod. `hooks/register.test.tsx`: tests (`claude plugin test .`).
- `decisions.md`: design decisions and what failed.
- Mod API types: written by the plugin-authoring skill each time it loads (grep its `claude-code.d.ts`).

## Workflow
1. Edit here, never only in a session's `~/.claude/dev-mods/<session>/context-bar` copy. If a session is hot-loading a dev-mods copy, copy the changed files across after editing.
2. Run `claude plugin validate .` and `claude plugin test .`; both must pass.
3. Bump `version` in `.claude-plugin/plugin.json` (minor for features/fixes) so installed copies pick up the update.
4. Add or update the entry in `decisions.md` (why, and anything that failed).
5. Run the secret scan before every push (public repo), then commit with a clear message and push to `main`. Never force-push.
6. Update the installed copy: `claude plugin marketplace update claude-context-bar` then `claude plugin update context-bar@claude-context-bar`. It takes effect in sessions started afterwards.

## Additional information
- Installed at user scope from the `claude-context-bar` marketplace (this repo) on Ryzen (2026-12-06) and on the Surface Remote Control host `100.70.172.77` (2026-12-08, over SSH). Workflow step 6 must run on both: chats started from the phone or Remote Control run on the Surface. Session `dev-mods` copies only run in the session that made them.
- Commits use the repo-local identity `igloogli` with the GitHub no-reply email; keep personal email out of history.
