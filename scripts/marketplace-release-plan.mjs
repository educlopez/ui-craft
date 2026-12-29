#!/usr/bin/env node

// Advisory only: classify local Git paths, never build, publish or call a portal.
import { execFileSync } from "node:child_process"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"

const ROOT = fileURLToPath(new URL("../", import.meta.url))
const FULL = ["claude-code", "cursor-marketplace", "community-directory"]
const RUNTIME = ["npm-mcp", "mcp-registry", ...FULL, "openai", "gemini-extension"]
const SKILLS = [...RUNTIME, "claude-directory-skills"]

export const CHANNELS = Object.freeze({
  "claude-code": "Keep commit-based versioning; verify the tracked commit and user update policy.",
  "claude-directory-skills": "Flag regeneration and a builder version bump; obtain authorization before changing the preserved skills-only edition. Verify scan and publish setting.",
  "cursor-marketplace": "Bump the declared plugin version; verify the existing publisher update flow and indexed commit. Ingestion cadence is not verified.",
  "community-directory": "Compare copied components and metadata with the existing listing; update only if stale and authorized, then check security scan/publication.",
  openai: "Build a new complete versioned stable ZIP for changed bundled content; update the existing plugin only with authorization. Respect active reviews and local-MCP eligibility.",
  "npm-mcp": "Publish a new immutable MCP version only with authorization; verify npm before promoting public pins or dependent releases.",
  "mcp-registry": "Publish matching unique Registry metadata only with authorization. If npm already has the version, use the Registry-only workflow and verify the public descriptor.",
  "npm-detector": "Publish a new detector version only with authorization; verify npm independently of the MCP release.",
  cli: "Review embedded assets and exact MCP pins; release the CLI separately after its dependencies exist.",
  "gemini-extension": "Rebuild the isolated Gemini package; bump its manifest for changed releases. Verify npm before shipping its pin. Publishing a dedicated distribution repository and gallery topic requires authorization; do not install the multi-client repository root.",
})

// Deliberately conservative. This does not replace inspecting package contents.
const RULES = [
  [/^(skills|commands|references|examples)\//, SKILLS],
  [/^\.(agents|claude|codex|cursor|gemini|opencode)\/skills\//, SKILLS],
  [/^mcp\//, RUNTIME],
  [/^experiments\/skills-mcp\//, RUNTIME],
  [/^(scripts\/detect(?:\/|\.|$)|scripts\/fold\/|evals\/quality\/)/, [...RUNTIME, "npm-detector"]],
  [/^scripts\/fold\/classes\.mjs$/, ["claude-directory-skills"]],
  [/^(hooks|rules)\//, FULL],
  [/^agents\//, [...FULL, "openai"]],
  [/^\.claude-plugin\//, ["claude-code"]],
  [/^\.cursor-plugin\//, ["cursor-marketplace", "community-directory"]],
  [/^\.codex-plugin\//, ["openai"]],
  [/^(plugins\/claude-directory\/|scripts\/claude-directory\/|scripts\/package-claude-directory\.py$)/, ["claude-directory-skills"]],
  [/^scripts\/package-openai-plugin\.py$/, ["openai"]],
  [/^(plugins\/gemini\/|scripts\/package-gemini-extension\.mjs$)/, ["gemini-extension"]],
  [/^(assets\/|README\.md$|PRIVACY\.md$|LICENSE$)/, SKILLS],
  [/^(\.mcp\.json$|distribution-manifest(?:\.schema)?\.json$)/, [...RUNTIME, "cli"]],
  [/^cli\//, ["cli"]],
  [/^package\.json$/, [...RUNTIME, "npm-detector"]],
  [/^\.github\/workflows\/npm-release\.yml$/, ["npm-mcp", "npm-detector", "mcp-registry"]],
  [/^(?:\.github\/workflows\/mcp-registry-release\.yml|scripts\/check-mcp-registry-release\.mjs)$/, ["mcp-registry"]],
  [/^\.github\/workflows\/(cli-release|release)\.yml$|^\.goreleaser\.yaml$/, ["cli"]],
]

const INTERNAL = /^(docs\/contributing\/|AGENTS\.md$|RELEASE_CHECKLIST\.md$|VERSIONS\.md$)/
const TEST = /(?:^|\/)(?:test|tests)\/|(?:\.test\.(?:mjs|js|ts)|_test\.(?:py|go))$/

export function planChannels(paths) {
  const affected = new Map()
  const ignored = []
  const manualReview = []
  for (const path of [...new Set(paths)].sort()) {
    if (INTERNAL.test(path) || TEST.test(path)) {
      ignored.push(path)
      continue
    }
    const matches = RULES.filter(([pattern]) => pattern.test(path))
    if (!matches.length) manualReview.push(path)
    for (const [, channels] of matches) {
      for (const channel of channels) {
        if (!affected.has(channel)) affected.set(channel, new Set())
        affected.get(channel).add(path)
      }
    }
  }
  return {
    advisory: true,
    channels: Object.keys(CHANNELS).filter(id => affected.has(id)).map(id => ({
      id, action: CHANNELS[id], paths: [...affected.get(id)].sort(),
    })),
    manualReview,
    ignored,
  }
}

export function parseArgs(args) {
  const options = { base: null, head: "HEAD", workingTree: false, json: false }
  for (let i = 0; i < args.length; i++) {
    const arg = args[i]
    if (arg === "--base" || arg === "--head") {
      const value = args[++i]
      if (!value || value.startsWith("-")) throw new Error(`${arg} needs a Git ref`)
      options[arg.slice(2)] = value
    } else if (arg === "--working-tree") options.workingTree = true
    else if (arg === "--json") options.json = true
    else throw new Error(`Unknown argument: ${arg}`)
  }
  if (!options.base) throw new Error("An explicit --base <previous-release-commit> is required")
  return options
}

export function changedPaths(options, cwd = ROOT) {
  const git = args => execFileSync("git", args, {
    cwd, encoding: "utf8", timeout: 10000, stdio: ["ignore", "pipe", "pipe"],
  })
  // Resolve to commits first: a missing base or option-like input must fail closed.
  const commit = ref => git(["rev-parse", "--verify", "--end-of-options", `${ref}^{commit}`]).trim()
  const base = commit(options.base)
  const head = commit(options.head)
  const paths = git(["diff", "--name-only", "--no-renames", "-z", base, head, "--"]).split("\0")
  if (options.workingTree) {
    // Selected head -> tracked index + worktree; exclude untracked personal skills.
    paths.push(...git(["diff", "--name-only", "--no-renames", "-z", head, "--"]).split("\0"))
  }
  return [...new Set(paths.filter(Boolean))].sort()
}

export function formatPlan(plan) {
  const lines = ["Marketplace release plan (advisory; no external actions performed)"]
  for (const channel of plan.channels) {
    lines.push(`\n${channel.id}: ${channel.action}`, ...channel.paths.map(path => `  - ${path}`))
  }
  if (!plan.channels.length) lines.push("\nNo known channel matched; this is not a publication or no-op certification.")
  if (plan.manualReview.length) lines.push("\nUnclassified paths: inspect package membership manually.", ...plan.manualReview.map(path => `  - ${path}`))
  if (plan.ignored.length) lines.push("\nInternal policy/release notes or tests (no standalone channel action):", ...plan.ignored.map(path => `  - ${path}`))
  lines.push("\nInspect the package diff and docs/contributing/marketplace-updates.md. Publishing requires explicit authorization.")
  return lines.join("\n")
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const options = parseArgs(process.argv.slice(2))
    const plan = planChannels(changedPaths(options))
    console.log(options.json ? JSON.stringify(plan, null, 2) : formatPlan(plan))
  } catch (error) {
    console.error(`release:plan: ${error.message}`)
    process.exitCode = 1
  }
}
