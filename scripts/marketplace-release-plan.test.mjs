import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import { changedPaths, formatPlan, parseArgs, planChannels } from "./marketplace-release-plan.mjs"

const ids = paths => planChannels(paths).channels.map(channel => channel.id)

test("canonical skill edits include both native packages and the bundled MCP catalog", () => {
  const channels = ids(["skills/ui-craft/references/layout.md", "commands/craft.md"])
  for (const id of ["claude-code", "claude-directory-skills", "openai", "cursor-marketplace", "community-directory", "npm-mcp", "mcp-registry"]) {
    assert.ok(channels.includes(id), id)
  }
  assert.ok(!channels.includes("cli"))
})

test("runtime edits do not authorize or change the Claude skills-only edition", () => {
  const channels = ids(["mcp/src/server.mjs", "experiments/skills-mcp/adapter.mjs"])
  assert.ok(channels.includes("openai"))
  assert.ok(channels.includes("mcp-registry"))
  assert.ok(!channels.includes("claude-directory-skills"))
})

test("hooks and rules never route into instruction-only or OpenAI packages", () => {
  assert.deepEqual(ids(["hooks/cursor.json", "rules/ui-craft.mdc"]), ["claude-code", "cursor-marketplace", "community-directory"])
})

test("agents are bundled by OpenAI but not by the Claude skills-only builder", () => {
  assert.deepEqual(ids(["agents/design-reviewer.md"]), ["claude-code", "cursor-marketplace", "community-directory", "openai"])
})

test("fold class source data affects the generated Claude reference, unlike other fold runtime code", () => {
  assert.ok(ids(["scripts/fold/classes.mjs"]).includes("claude-directory-skills"))
  assert.ok(!ids(["scripts/fold/geometry.mjs"]).includes("claude-directory-skills"))
})

test("channel-specific manifests and builders remain separate", () => {
  assert.deepEqual(ids([".github/workflows/mcp-registry-release.yml", "scripts/check-mcp-registry-release.mjs"]), ["mcp-registry"])
  assert.deepEqual(ids(["plugins/gemini/gemini-extension.json", "scripts/package-gemini-extension.mjs"]), ["gemini-extension"])
  assert.deepEqual(ids(["scripts/package-claude-directory.py"]), ["claude-directory-skills"])
  assert.deepEqual(ids([".codex-plugin/plugin.json"]), ["openai"])
  assert.deepEqual(ids([".cursor-plugin/plugin.json"]), ["cursor-marketplace", "community-directory"])
  assert.deepEqual(ids(["cli/assets/codex/skills/ui-craft/SKILL.md"]), ["cli"])
})

test("detector, pins and shared assets include their dependent distribution surfaces", () => {
  assert.ok(ids(["scripts/detect/engine.mjs"]).includes("npm-detector"))
  assert.ok(ids([".mcp.json"]).includes("cli"))
  assert.ok(ids(["assets/icon.svg"]).includes("claude-directory-skills"))
  assert.ok(ids(["PRIVACY.md"]).includes("openai"))
})

test("internal docs and tests need no standalone application; unknown paths are not silently safe", () => {
  const plan = planChannels(["docs/contributing/marketplace-updates.md", "mcp/test/server.test.mjs", "new-runtime/server.js"])
  assert.equal(plan.channels.length, 0)
  assert.equal(plan.ignored.length, 2)
  assert.deepEqual(plan.manualReview, ["new-runtime/server.js"])
  assert.match(formatPlan(plan), /not a publication or no-op certification/)
})

test("planner is deterministic, deduplicates paths and explicitly requires authorization", () => {
  const a = planChannels(["assets/icon.svg", "mcp/src/server.mjs", "assets/icon.svg"])
  assert.deepEqual(a, planChannels(["mcp/src/server.mjs", "assets/icon.svg"]))
  assert.equal(a.advisory, true)
  assert.match(formatPlan(a), /no external actions performed/)
  assert.match(formatPlan(a), /explicit authorization/)
})

test("release base must be explicit and malformed options fail", () => {
  assert.throws(() => parseArgs([]), /explicit --base/)
  assert.throws(() => parseArgs(["--base"]), /needs a Git ref/)
  assert.throws(() => parseArgs(["--base", "--all"]), /needs a Git ref/)
  assert.throws(() => parseArgs(["--base", "main", "--publish"]), /Unknown/)
  assert.deepEqual(parseArgs(["--base", "v1", "--head", "main", "--working-tree", "--json"]), {
    base: "v1", head: "main", workingTree: true, json: true,
  })
})

test("local Git range includes renamed/deleted files and optionally tracked edits, never untracked files", () => {
  const cwd = mkdtempSync(join(tmpdir(), "ui-craft-release-plan-"))
  const git = args => execFileSync("git", args, { cwd, encoding: "utf8", timeout: 10000, stdio: ["ignore", "pipe", "pipe"] }).trim()
  try {
    git(["init", "-q"])
    writeFileSync(join(cwd, "old.md"), "source")
    writeFileSync(join(cwd, "tracked.md"), "unchanged")
    git(["add", "."])
    const commit = () => git(["-c", "user.name=Release Plan Test", "-c", "user.email=test@example.invalid", "-c", "commit.gpgsign=false", "commit", "-qm", "test: fixture"])
    commit()
    const base = git(["rev-parse", "HEAD"])
    git(["mv", "old.md", "new.md"])
    commit()
    writeFileSync(join(cwd, "tracked.md"), "changed")
    writeFileSync(join(cwd, "personal.md"), "not shipped")
    const options = { base, head: "HEAD" }
    assert.deepEqual(changedPaths(options, cwd), ["new.md", "old.md"])
    assert.deepEqual(changedPaths({ ...options, workingTree: true }, cwd), ["new.md", "old.md", "tracked.md"])
    assert.deepEqual(changedPaths({ base, head: base, workingTree: true }, cwd), ["new.md", "old.md", "tracked.md"])
    git(["add", "tracked.md"])
    assert.ok(changedPaths({ ...options, workingTree: true }, cwd).includes("tracked.md"))
    assert.throws(() => changedPaths({ base: "missing-ref", head: "HEAD" }, cwd))
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
})
