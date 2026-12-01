<!-- friction-log:agents -->

## Distribution changes and marketplace releases

Before finishing a change to shipped skills, references, commands, agents,
hooks, MCP/runtime code, plugin metadata, icons or packaging, read
[`docs/contributing/marketplace-updates.md`](docs/contributing/marketplace-updates.md).
Run `nr release:plan --base <reviewed-base-commit> --head HEAD --working-tree`
and include the affected channels and remaining actions in the handoff/PR.
The report is advisory: inspect the actual package diff too, including deletions.
Do not treat a merge, an artifact build, a successful scan or an upload as proof
that a marketplace version is live. Group uploads by release, not every commit.

Prepare the channel-specific changes locally; never commit, push, publish,
upload, resubmit, cancel a review or accept terms without explicit authorization.
Keep the Claude Directory skills-only edition separate from the full plugin;
flag a needed regeneration/version bump, but do not change its candidacy or
generated edition without authorization. Never ship a pin before npm exists.
Use the existing plugin/listing identity and the personal publisher account,
not an employer's organization. A blocked channel remains pending, not done.

## Friction log

Contributor and agent papercuts in this repository live as GitHub issues
labeled `friction`, not as files in the tree. A daily Grok Build Cloud Agent
investigates them.

When you hit a papercut you cannot — or should not — fix inside the current
change, file it before you forget:

```bash
gh issue create --repo educlopez/ui-craft --title "Friction: …" --label friction --body-file -
```

Full policy and the investigator contract:
[`docs/contributing/friction-log.md`](docs/contributing/friction-log.md).
Harnesses that load skills on demand read the same policy from
`.claude/skills/friction-log/SKILL.md` or
`.cursor/skills/friction-log/SKILL.md`.
