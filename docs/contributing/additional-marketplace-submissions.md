# Additional channel submission tracker

Checked 2026-12-05. These are observations, not proof of publication elsewhere.
Existing Claude, OpenAI and Grok Build submissions are out of scope and unchanged.
Gemini repository publication was rechecked on 2026-12-13; other rows retain
their historical check date. A published Git repository does not prove a live
gallery listing.

| Channel | Observed state | Action / next step |
| --- | --- | --- |
| [Skills.sh](https://www.skills.sh/educlopez/ui-craft) | Already public: 32 skill pages, 28.3K total installs at check time. | No submission needed. All 32 security summaries and the four warning reports were read. Do not manufacture installs. |
| [Glama](https://glama.ai/mcp/servers) | `educlopez` search did not return ui-craft. Add Server opens account signup/login. Not submitted. | Personal account sign-in required. Submit the existing GitHub repository, claim ownership, then verify indexed content. No account or legal terms accepted by the agent. |
| [Gemini CLI gallery](https://geminicli.com/extensions/) | Distribution repository [educlopez/ui-craft-gemini](https://github.com/educlopez/ui-craft-gemini) is public and has the gallery topic; manifest is at its root. Source and builder remain here. Gallery inclusion not rechecked on 2026-12-13. | Rebuild from this repository and publish authorized releases to the distribution repository. Do not edit that generated copy by hand or add a root Gemini manifest to this multi-client source repo. |
| [MCP.so](https://mcp.so/submit) | Search returned no ui-craft. Actual submission form offers only a $39 one-time paid submission. | `skipped_paid_only`: no payment or submission. No free route was visible; do not infer one from older FAQ text. |

## Skills.sh warnings

28 of 32 skill pages displayed Pass for all three scanners. The exceptions:

| Skill / scanner | Report date | Reported concern |
| --- | --- | --- |
| [finalize / Gen Agent Trust Hub](https://www.skills.sh/educlopez/ui-craft/finalize/security/agent-trust-hub) | 2026-09-15 | Medium: unpinned detector download, command execution using arguments, optional explicit convergence loop. |
| [redesign / Snyk](https://www.skills.sh/educlopez/ui-craft/redesign/security/snyk) | 2026-08-06 | W011: instruction content loaded from files/detector; report itself describes low risk. |
| [craft / Socket](https://www.skills.sh/educlopez/ui-craft/craft/security/socket) | 2026-08-06 | Low anomaly: transitive skill loading and browser/MCP capabilities. No explicit credential theft or exfiltration path identified by that report. |
| [friction-log / Snyk](https://www.skills.sh/educlopez/ui-craft/friction-log/security/snyk) | 2026-12-02 | W011: untrusted public issue content; W013: default-branch/PR merge authority. |

These are dated scanner assessments, not proof of a current exploitable defect.
The public 32-name catalog includes historical variants and a repository-local
friction skill; it is not the 29-skill Gemini package inventory. No canonical
skills were rewritten to silence scanner warnings, and no existing candidacy
was regenerated. Compare current source before proposing security changes.

## Gemini package

```sh
nr package:gemini
node --test scripts/package-gemini-extension.test.mjs
nr check:pin-published
```

Output: `dist/ui-craft-gemini-<version>/` (the builder prints the exact path). It refuses to overwrite an existing
directory. It never writes to the user's home, starts Gemini, installs a plugin,
accepts consent, publishes npm, or contacts a directory. Requires Node 20+ for
the pinned MCP server; `ui-craft-mcp@1.0.1` was independently confirmed on npm.
`UI_CRAFT_MCP_SKILLS=0` prevents duplicate MCP/native skills.

Publish only the generated directory, not the source-repo root. Do not add a
root manifest or gallery topic to the multi-client source repository. Use a
dedicated public distribution repository with its own tracked commit and
manifest version. Subsequent changes require rebuilding and an authorized
push to that repository; merging source changes alone does not update it.
No release workflow has been enabled and no gallery inclusion is promised.

Official references:
- [Gemini extension format](https://geminicli.com/docs/extensions/reference/)
- [Gemini gallery/releasing](https://geminicli.com/docs/extensions/releasing/)
- [Glama submission and ownership FAQ](https://glama.ai/mcp/faq)
- [Skills.sh documentation](https://www.skills.sh/docs)
- [MCP.so actual submission form](https://mcp.so/submit)
