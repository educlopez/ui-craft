#!/usr/bin/env node
/**
 * Repo validator. Checks:
 *   - .claude-plugin/plugin.json and marketplace.json parse as JSON.
 *   - .cursor-plugin/plugin.json matches the documented Grok Build plugin schema.
 *   - Every path listed under plugin.json.skills exists.
 *   - plugin.json.commands paths exist.
 *   - Every skills/<slug>/SKILL.md has YAML frontmatter with `name` + `description`.
 *   - Every commands/*.md has frontmatter with `description` + `argument-hint`.
 *   - Every markdown link inside a SKILL.md pointing at `references/*.md`
 *     or `../<sibling>/…` resolves to an existing file.
 *
 * Exit codes:
 *   0 — all checks pass
 *   1 — at least one failure
 *   2 — couldn't read the repo (env error)
 *
 * Node 18+. Zero dependencies.
 */

import { readFileSync, existsSync, readdirSync, statSync } from "node:fs"
import { resolve, dirname, join, relative } from "node:path"
import { fileURLToPath } from "node:url"
import { execFileSync } from "node:child_process"

import { discoverCursorPlugin } from "./cursor-plugin.mjs"

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(__dirname, "..")

const isTTY = process.stdout.isTTY
const c = (code, s) => (isTTY ? `\x1b[${code}m${s}\x1b[0m` : s)
const green = (s) => c("32", s)
const red = (s) => c("31", s)
const dim = (s) => c("2", s)

const failures = []
let checks = 0

function check(label, ok, detail = "") {
  checks++
  if (ok) {
    console.log(`${green("✓")} ${label}${detail ? dim(" — " + detail) : ""}`)
  } else {
    failures.push(label + (detail ? ` — ${detail}` : ""))
    console.log(`${red("✗")} ${label}${detail ? " — " + detail : ""}`)
  }
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"))
  } catch (e) {
    return null
  }
}

/**
 * Parse frontmatter, and reject what a real YAML parser would reject.
 *
 * The previous version stripped outer quotes and accepted whatever was inside, so it
 * reported "frontmatter parses" for 75 shipped files whose descriptions carried unescaped
 * inner quotes — a double-quoted scalar ends at the first one, and everything after it is a
 * syntax error. Codex skipped all 15 affected skills and nothing here noticed, because the
 * check was written to extract values rather than to validate syntax. Reported by a user
 * (#122), not by this script.
 *
 * Two rejections, both of which that class of bug trips:
 *   - a double-quoted scalar that ends before the end of the line
 *   - a plain (unquoted) scalar containing ": ", which YAML reads as a nested mapping
 */
function parseFrontmatter(md) {
  const m = md.match(/^---\n([\s\S]*?)\n---/)
  if (!m) return null
  const fm = {}
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^([a-zA-Z_-]+):\s*(.*)$/)
    if (!kv) continue
    const raw = kv[2].trim()
    if (raw.startsWith('"')) {
      // Where does the quoted scalar actually end? First unescaped quote after the opener.
      const body = raw.slice(1)
      const end = body.search(/(?<!\\)"/)
      if (end === -1) return null // never closed
      if (end !== body.length - 1) return null // closed early — the rest is a syntax error
      fm[kv[1]] = body.slice(0, end).replace(/\\"/g, '"')
      continue
    }
    if (!raw.startsWith("'") && !raw.startsWith("[") && !raw.startsWith("{") && /:\s/.test(raw)) {
      return null // a plain scalar with ": " is a mapping to YAML, not a string
    }
    fm[kv[1]] = raw
  }
  return fm
}

// --- 1. Plugin manifests ---------------------------------------------------

// Directory scanners inspect the Git archive, not this checkout's ignored skill
// targets. A personal link can work locally and still be dangling on GitHub.
if (existsSync(resolve(ROOT, ".git"))) {
  try {
    const links = execFileSync("git", ["ls-files", "-s", "-z"], { cwd: ROOT, encoding: "utf8" })
      .split("\0")
      .filter((entry) => entry.startsWith("120000 "))
      .map((entry) => entry.slice(entry.indexOf("\t") + 1))
    check("published plugin contains no tracked symbolic links", links.length === 0, links.join(", "))
  } catch (error) {
    check("tracked symbolic-link audit ran", false, error.message)
  }
} else {
  console.log("Tracked symbolic-link audit not verified: no Git metadata in this folder.")
}

const pluginJsonPath = resolve(ROOT, ".claude-plugin/plugin.json")
const plugin = readJson(pluginJsonPath)
check(".claude-plugin/plugin.json parses", plugin !== null)

const marketplacePath = resolve(ROOT, ".claude-plugin/marketplace.json")
const marketplace = readJson(marketplacePath)
check(".claude-plugin/marketplace.json parses", marketplace !== null)

if (marketplace) {
  // Claude Code marketplace schema: name + owner(object) + plugins(array). Per-plugin
  // metadata (version/license/etc.) lives inside plugins[]; top-level extras are ignored.
  for (const field of ["name", "owner", "plugins"]) {
    check(`marketplace.json has ${field}`, Boolean(marketplace[field]))
  }
  check("marketplace.json owner is an object", marketplace.owner != null && typeof marketplace.owner === "object")
  check(
    "marketplace.json plugins is a non-empty array",
    Array.isArray(marketplace.plugins) && marketplace.plugins.length > 0
  )
  for (const p of marketplace.plugins ?? []) {
    check(`marketplace plugin "${p?.name ?? "?"}" has name`, Boolean(p?.name))
    check(`marketplace plugin "${p?.name ?? "?"}" has source`, Boolean(p?.source))
  }
}

if (plugin) {
  check("plugin.json has name", Boolean(plugin.name))
}

const cursorPluginPath = resolve(ROOT, ".cursor-plugin/plugin.json")
check(".cursor-plugin/plugin.json exists", existsSync(cursorPluginPath))
if (existsSync(cursorPluginPath)) {
  try {
    const discovered = discoverCursorPlugin(ROOT)
    check(
      ".cursor-plugin/plugin.json matches documented schema",
      discovered.failures.length === 0,
      discovered.failures.join("; "),
    )
    check("cursor plugin name is ui-craft", discovered.manifest.name === "ui-craft")
    check(
      "cursor plugin skills include ui-craft and variants",
      ["skills/ui-craft", "skills/ui-craft-minimal", "skills/ui-craft-editorial", "skills/ui-craft-dense-dashboard"]
        .every((skill) => discovered.skills.includes(skill)),
      discovered.skills.join(", "),
    )
    check("cursor plugin commands are discovered", discovered.commands.length > 0, `${discovered.commands.length} files`)
    check(
      "cursor plugin review agents are discovered",
      discovered.agents.includes("agents/design-reviewer.md") &&
        discovered.agents.includes("agents/a11y-auditor.md"),
      discovered.agents.join(", "),
    )
    check(
      "cursor plugin .mdc rules are discovered",
      discovered.rules.some((rule) => rule.endsWith(".mdc")),
      discovered.rules.join(", "),
    )
    check(
      "cursor plugin mcpServers has ui-craft-mcp",
      Boolean(discovered.mcpServers["ui-craft-mcp"]?.command),
    )
    const preWrite = discovered.hookEvents.find(
      (hook) => hook.event === "preToolUse" && /ui-craft-detect|detect\.mjs hook-run/.test(hook.command),
    )
    check(
      "cursor plugin preToolUse hook runs ui-craft-detect before Write",
      Boolean(preWrite) && preWrite.matcher === "Write",
      preWrite ? `${preWrite.command} matcher=${preWrite.matcher}` : "missing",
    )
  } catch (error) {
    check(".cursor-plugin/plugin.json loads", false, error.message)
  }
}

// Bundled MCP server config — auto-registered on `/plugin install`.
const mcpJsonPath = resolve(ROOT, ".mcp.json")
if (existsSync(mcpJsonPath)) {
  const mcp = readJson(mcpJsonPath)
  check(".mcp.json parses", mcp !== null)
  check(".mcp.json has mcpServers", Boolean(mcp?.mcpServers))
  const servers = mcp?.mcpServers ?? {}
  for (const [name, cfg] of Object.entries(servers)) {
    check(`.mcp.json server "${name}" has command or url`, Boolean(cfg?.command || cfg?.url))
  }
}

// --- 2. Declared skills and commands exist --------------------------------

if (plugin) {
  for (const skillPath of plugin.skills ?? []) {
    const abs = resolve(ROOT, skillPath)
    check(`plugin.skills → ${skillPath} exists`, existsSync(abs))
    const skillMd = resolve(abs, "SKILL.md")
    check(`  ${skillPath}/SKILL.md exists`, existsSync(skillMd))
  }
  for (const cmdPath of plugin.commands ?? []) {
    const abs = resolve(ROOT, cmdPath)
    check(`plugin.commands → ${cmdPath} exists`, existsSync(abs))
  }
}

// --- 3. Skill frontmatter -------------------------------------------------

const skillsDir = resolve(ROOT, "skills")
if (existsSync(skillsDir)) {
  const skillSlugs = readdirSync(skillsDir).filter((n) =>
    statSync(join(skillsDir, n)).isDirectory(),
  )
  for (const slug of skillSlugs) {
    const md = resolve(skillsDir, slug, "SKILL.md")
    if (!existsSync(md)) {
      check(`skills/${slug}/SKILL.md exists`, false)
      continue
    }
    const fm = parseFrontmatter(readFileSync(md, "utf8"))
    check(`skills/${slug} frontmatter parses`, fm !== null)
    if (fm) {
      check(`skills/${slug} has name`, Boolean(fm.name))
      check(`skills/${slug} has description`, Boolean(fm.description))
      check(
        `skills/${slug} description ≤ 1024 chars (Codex limit)`,
        (fm.description?.length ?? 0) <= 1024,
        `${fm.description?.length ?? 0} chars`,
      )
    }
  }
}

// --- 4. Command frontmatter ----------------------------------------------

const commandsDir = resolve(ROOT, "commands")
if (existsSync(commandsDir)) {
  for (const file of readdirSync(commandsDir).filter((f) => f.endsWith(".md"))) {
    const md = resolve(commandsDir, file)
    const fm = parseFrontmatter(readFileSync(md, "utf8"))
    check(`commands/${file} frontmatter parses`, fm !== null)
    if (fm) {
      check(`commands/${file} has description`, Boolean(fm.description))
      check(`commands/${file} has argument-hint`, Boolean(fm["argument-hint"]))
    }
  }
}

// --- 4b. Harness mirror frontmatter ---------------------------------------
//
// The canonical sources were always valid; the MIRRORS were not, and the mirrors are what
// users install. 75 shipped files carried a double-quoted description with unescaped inner
// quotes, so Codex skipped 15 skills outright — and this script passed the whole time,
// because it only ever read `skills/` and `commands/`. Validating the source of a copy is
// not validating the copy. Reported by a user (#122).

const MIRROR_ROOTS = [
  ".agents", ".claude", ".codex", ".cursor", ".gemini", ".opencode",
  ...(existsSync(resolve(ROOT, "cli/assets"))
    ? readdirSync(resolve(ROOT, "cli/assets")).map((h) => `cli/assets/${h}`)
    : []),
]

let mirrorFiles = 0
let mirrorBad = 0
for (const root of MIRROR_ROOTS) {
  const dir = resolve(ROOT, root, "skills")
  if (!existsSync(dir)) continue
  for (const slug of readdirSync(dir)) {
    const md = resolve(dir, slug, "SKILL.md")
    if (!existsSync(md)) continue
    mirrorFiles++
    const fm = parseFrontmatter(readFileSync(md, "utf8"))
    if (fm === null || !fm.description) {
      mirrorBad++
      check(`${root}/skills/${slug}/SKILL.md frontmatter parses`, false)
    }
  }
}
check(
  `harness mirrors: ${mirrorFiles} SKILL.md frontmatters parse`,
  mirrorBad === 0,
)

// --- 5. Internal links inside every SKILL.md + references/*.md ------------

function collectMd(dir) {
  if (!existsSync(dir)) return []
  const out = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...collectMd(p))
    else if (entry.isFile() && entry.name.endsWith(".md")) out.push(p)
  }
  return out
}

const mdFiles = [...collectMd(skillsDir), ...collectMd(commandsDir)]
let brokenLinks = 0
for (const file of mdFiles) {
  const content = readFileSync(file, "utf8")
  const linkRe = /\[[^\]]*\]\(([^)]+)\)/g
  let m
  while ((m = linkRe.exec(content)) !== null) {
    const target = m[1].split("#")[0].split("?")[0]
    if (!target || /^(https?:|mailto:)/.test(target)) continue
    const abs = resolve(dirname(file), target)
    if (!existsSync(abs)) {
      brokenLinks++
      console.log(
        `${red("✗")} broken link: ${relative(ROOT, file)} → ${target}`,
      )
    }
  }
}
check(
  "all markdown links inside skills/ and commands/ resolve",
  brokenLinks === 0,
  brokenLinks ? `${brokenLinks} broken` : "",
)

// --- Summary --------------------------------------------------------------

console.log()
if (failures.length === 0) {
  console.log(green(`✓ All ${checks} checks passed.`))
  process.exit(0)
} else {
  console.log(red(`✗ ${failures.length} of ${checks} checks failed.`))
  process.exit(1)
}
