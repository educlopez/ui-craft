# Marketplace update policy

Checked 2026-12-01 against the primary sources below and this repository's
workflows. Recheck vendor policy before a release; this is not publishing
authorization. A local change, a Git push, ingestion, review, publication and
an installed user's update are separate events.

## What updates automatically?

| Channel | How new content arrives | Required release action |
| --- | --- | --- |
| Full Claude Code plugin from our own Git marketplace | Git-backed, commit-based: `version` is intentionally absent from both root manifests. Users still need marketplace auto-update enabled or an explicit update. | Push an authorized release to the tracked ref; verify the new commit. Do not introduce a fixed version without changing the distribution contract. |
| Claude Directory skills-only edition | The directory checks its tracked ref on a schedule; an optional webhook accelerates detection. Scanned commits publish according to the reviewer/auto-publish setting, not merely because they were pushed. | When this edition changes, authorize regeneration, review its diff and bump the version in `scripts/package-claude-directory.py` before regenerating. Verify the existing submission's ref, scan and actual live version. |
| Claude Directory full-plugin submission | Same ref/scan mechanism, subject to eligibility and review. A rejected submission stops scanning until resubmitted. | Do not assume another push clears a policy rejection. Keep separate from skills-only and resolve its actual blocker before any authorized resubmit. |
| OpenAI / ChatGPT / Codex public plugin | Metadata, assets and skills are an uploaded package snapshot. Our local MCP runtime is bundled in that snapshot too. | Bump the package version, build a complete stable ZIP, upload to the existing plugin, resolve checks, obtain review and publish when eligible/authorized. No new listing per update. |
| npm `ui-craft-mcp` and `ui-craft-detect` | A published version is not changed by a Git push. Existing exact-version launchers do not follow npm's latest tag. | Publish a new version of each changed npm package, verify it exists, then update relevant pins and dependent packages. |
| Official MCP Registry | Versioned metadata, not our runtime or an auto-release service. Each publication needs a unique version. | Opt in with `publish_registry: true` when dispatching the MCP npm release. The dependent job waits for npm visibility before publishing the matching descriptor. If that job fails, retry it alone. |
| Cursor / Grok Build official marketplace | Repository submission and review are documented. A guaranteed post-approval ingestion cadence was not established by the sources checked. | Bump the declared Cursor version for changed content. Verify the publisher portal's supported update flow and indexed commit; do not invent an API or promise push-to-live. |
| Community directory, formerly cursor.directory | Its edit form stores components separately. The public repo has a daily sync of the *official marketplace catalog*; that is not evidence that every GitHub-submitted listing follows main. | Compare the existing listing with the release. Edit/re-import only if needed and supported. Install-payload edits can trigger a security rescan and hide the listing until it passes. Retain the uploaded PNG if it avoids the SVG inversion. |
| Gemini CLI extension gallery (prepared, not published) | Public GitHub extension repository with a root manifest and `gemini-cli-extension` topic; gallery crawls daily and validates. Git-backed installs still need an update. | Build `nr package:gemini`, inspect its contents, verify its npm pin, then publish the isolated distribution repository only with authorization. Never install this multi-client source repository as an extension: Gemini would discover incompatible root hooks/agents. See `additional-marketplace-submissions.md`. |
| Skills.sh | Automatic discovery/ranking from CLI installation telemetry, not an editorial submission. Existing page can retain historical skills. | Verify the public page and security reports; do not generate fake installs or assume its catalog is a current source inventory. |
| Glama | Open-source GitHub submission, ownership and quality checks. A local stdio server is not the remote-HTTP Registry auto-import flow. | Use the personal GitHub owner account and existing identity if one appears. Verify the actual indexed version after submission; no unnecessary `glama.json` for a personal repo. |

OpenAI's daily automatic MCP scans concern a **hosted remote server after
publication**. UI Craft currently ships a local stdio server with its ZIP:
publishing npm does not replace that embedded server. Local-MCP allowlisting
is a separate gate. If a hosted endpoint is introduced later, reassess this row
rather than silently switching transport or removing the MCP.

Claude Directory can detect a commit automatically yet still require the
publisher to request publication or an Anthropic reviewer to publish it. Inspect
the actual setting. If a manifest declares a version, raise it for each changed
release. Do not withdraw/recreate an existing submission to force an update.

## Change-impact rule

The Gemini builder is additive and local-only. Its checked-in source manifest
is under `plugins/gemini/`; generated `dist/` output is not a publication.
It copies the 29 existing Gemini skill mirrors, with portable per-skill reference
copies, the shared exact-version MCP launcher, license, privacy notice and icon.
It intentionally excludes hooks, agents, policy overrides and personal settings.

Run the local, read-only planner over the **entire release range**, not merely
the last commit:

```sh
nr release:plan --base <previous-release-commit> --head HEAD
nr release:plan --base <reviewed-base-commit> --head HEAD --working-tree
nr release:plan --base <previous-release-commit> --json
```

It uses local Git metadata only: no fetch, network, package build, credentials,
version mutation, upload or publication. `--working-tree` includes tracked staged
and unstaged paths, not personal/untracked skills. Review newly created intended
release files separately until they are tracked; never stage personal files just
to include them in this report. Deleted and renamed paths are included.
The output is a conservative preparation checklist, **not** proof of
package membership, compatibility, release completion or marketplace state.
Paths not classified by its rules require explicit manual review; inspect the
actual generated package diff before deciding that a channel is unaffected.

- Skills/commands and their references can affect native plugins, the generated
  Claude edition, OpenAI's ZIP and the optional MCP catalog. A prose edit can
  therefore require a package release even when tool code did not change.
- MCP/runtime/dependency changes require a new npm/runtime build and refreshed
  bundled ZIPs, not an update to the instruction-only Claude candidacy.
- Hooks/rules affect the full Claude and Cursor editions, not the OpenAI public
  package. Both OpenAI builders do copy `agents/`, so agent edits affect OpenAI
  too. The Claude skills-only edition excludes all three component classes.
- `scripts/fold/classes.mjs` is executable source, but the Claude skills-only
  builder converts its composition data into a Markdown reference. Changes to
  that file also require checking regeneration of the instruction-only edition.
- A docs-only internal policy edit does not by itself require a new application.
  README, privacy, license and icon edits can change distributed listing/package
  assets and must be considered separately.

## Release order and authorization

1. Identify affected channels, source commit, current versions and blockers.
   Preserve existing submission IDs and use the personal publisher account.
2. Prepare approved edition changes, version bumps, mirrors and release notes.
   In particular, `experiments/skills-mcp/release-config.mjs` controls stable
   staging versions; do not reuse an immutable version with changed bytes.
3. Run relevant package checks and `nr verify`. Claude Directory edition parity
   is separate from the general gate. Its read-only edition check is
   `python3 scripts/package-claude-directory.py --check`; after authorized
   regeneration, run the full channel suite with
   `nr verify --suite=claude-directory-package`. The dedicated workflow runs
   on changes to the edition, builder, its compact reference inputs or tests,
   or on an explicit dispatch.
   A general pass does not validate or authorize a Claude Directory release.
   For stable bundles, use the existing release pipeline documented
   in `experiments/skills-mcp/RELEASE-PREPARATION.md`; its earlier RC observations
   are historical, not the current publication state.
4. Obtain explicit authorization for external actions. For MCP, the authorized
   dispatch is `.github/workflows/npm-release.yml` with an exact package/version;
   it publishes only to npm by default. Set `publish_registry: true` to also
   publish the matching MCP Registry entry in that run. Do not redispatch an
   already published npm version to add its Registry entry later; that requires
   a separate authorized Registry-only action. This does **not** upload plugin ZIPs.
5. Verify the public npm version before promoting exact pins and releasing
   dependent Git plugins, bundles or CLI binaries. Do not rewrite historical pins
   in already-shipped `VERSIONS.md` entries.
6. With authorization, update existing portal packages/listings as required.
   Respect active reviews and human-only terms, identity and login steps. OpenAI
   permits one active review per plugin; do not cancel it without permission.
7. Verify each channel independently. Report `prepared`, `uploaded`, `scanning`,
   `in review`, `approved`, `live`, `blocked` or `not verified` accurately.
   A blocked channel may remain pending; do not claim a coordinated release is
   complete merely because npm or GitHub succeeded.

Record this table in the release handoff/PR, not credentials in the repository:

| Channel | Source commit / version / SHA256 | Action or justified no-op | Observed state and date | Evidence URL / blocker |
| --- | --- | --- | --- | --- |

No script in this policy changes review settings, enables auto-publish, accepts
terms, uploads packages or updates installed copies. Those need explicit user
instructions; routine repo work is not standing publication permission.

## Primary sources

- [Claude Directory submission and updates](https://claude.com/docs/plugins/submit)
- [Claude Code marketplace versioning and user auto-update](https://code.claude.com/docs/en/plugins/host-marketplace)
- [OpenAI package updates versus hosted MCP scans](https://developers.openai.com/plugins/deploy/submission)
- [OpenAI local-MCP eligibility](https://developers.openai.com/plugins/deploy/desktop-only)
- [Grok Build plugin manifests and submission](https://docs.grok.com/build/agents-window/reference/plugins)
- [MCP Registry immutable version metadata](https://github.com/modelcontextprotocol/registry/blob/main/docs/modelcontextprotocol-io/versioning.mdx)
- [Community directory catalog sync](https://github.com/cursor/community-plugins/blob/main/packages/plugins/src/marketplace.ts)
- [Community directory install-change rescan](https://github.com/cursor/community-plugins/blob/main/apps/cursor/src/actions/update-plugin.ts)

Repository evidence: `.github/workflows/npm-release.yml`, root Claude manifests,
`.cursor-plugin/plugin.json`, `plugins/claude-directory/.claude-plugin/plugin.json`,
`scripts/package-claude-directory.py`, and `experiments/skills-mcp/package-release.py`.
