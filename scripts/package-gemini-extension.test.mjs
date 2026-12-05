import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import test from "node:test"
import { buildGeminiExtension } from "./package-gemini-extension.mjs"

const ROOT = fileURLToPath(new URL("../", import.meta.url))
const files = (root, prefix = "") => readdirSync(join(root, prefix), { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name)).flatMap(e => {
  const path = join(prefix, e.name)
  return e.isDirectory() ? files(root, path) : [path]
})

test("isolated Gemini package exposes 29 native skills and shared pinned MCP, not other clients", () => {
  const temp = mkdtempSync(join(tmpdir(), "ui-craft-gemini-test-"))
  try {
    const out = join(temp, "extension")
    const result = buildGeminiExtension({ out })
    assert.equal(result.skills, 29)
    const manifest = JSON.parse(readFileSync(join(out, "gemini-extension.json")))
    assert.deepEqual(Object.keys(manifest).sort(), ["description", "mcpServers", "name", "version"])
    assert.deepEqual(manifest.mcpServers, JSON.parse(readFileSync(join(ROOT, ".mcp.json"))).mcpServers)
    assert.equal(manifest.mcpServers["ui-craft"].env.UI_CRAFT_MCP_SKILLS, "0")
    assert.deepEqual(readdirSync(out).sort(), ["LICENSE", "PRIVACY.md", "README.md", "assets", "examples", "gemini-extension.json", "skills"])
    const slugs = readdirSync(join(out, "skills"))
    assert.equal(slugs.length, 29)
    for (const slug of slugs) {
      assert.equal(readFileSync(join(out, "skills", slug, "SKILL.md"), "utf8"), readFileSync(join(ROOT, ".gemini/skills", slug, "SKILL.md"), "utf8").replaceAll(
        "../skills/ui-craft/references/", "../ui-craft/references/",
      ).replace(/(?:\.\.\/)+examples\/animation-storyboard\.md/g, "../../examples/animation-storyboard.md"))
      assert.deepEqual(readFileSync(join(out, "skills", slug, "references/layout.md")), readFileSync(join(ROOT, ".gemini/skills/ui-craft/references/layout.md")))
      const baseSkillPath = slug === "ui-craft" ? "../SKILL.md" : "../../ui-craft/SKILL.md"
      for (const ref of ["spec.md", "state-design.md", "tokens.md"]) {
        assert.ok(readFileSync(join(out, "skills", slug, "references", ref), "utf8").includes(`\`${baseSkillPath}\``), `${slug}/${ref}: must reference the base skill, not the command`)
      }
    }
    const allowed = /^(skills\/[^/]+\/(?:SKILL\.md|references\/.+\.md)|examples\/animation-storyboard\.md|assets\/icon\.svg|gemini-extension\.json|README\.md|PRIVACY\.md|LICENSE)$/
    for (const path of files(out)) assert.match(path, allowed)
    for (const path of files(out).filter(path => path.endsWith(".md"))) {
      for (const match of readFileSync(join(out, path), "utf8").matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
        const href = match[1].split("#")[0]
        if (!href || href.includes("://") || href.startsWith("mailto:")) continue
        const target = resolve(dirname(join(out, path)), href)
        assert.ok(target.startsWith(`${out}/`), `${path}: link escapes package: ${href}`)
        assert.doesNotThrow(() => readFileSync(target), `${path}: missing ${href}`)
      }
      for (const match of readFileSync(join(out, path), "utf8").matchAll(/`((?:\.\.\/)+[^`\s]+\.md)`/g)) {
        assert.doesNotThrow(() => readFileSync(resolve(dirname(join(out, path)), match[1])), `${path}: missing inline reference ${match[1]}`)
      }
    }
    assert.throws(() => buildGeminiExtension({ out }), /refusing to overwrite/)
    for (const [slug, href] of [["shape", "../ui-craft/references/spec.md"], ["sddesign", "../ui-craft/references/loops.md"], ["animate", "../../examples/animation-storyboard.md"], ["delight", "../../examples/animation-storyboard.md"]]) {
      assert.ok(readFileSync(join(out, "skills", slug, "SKILL.md"), "utf8").includes(`\`${href}\``), `${slug}: expected inline path`)
    }
  } finally { rmSync(temp, { recursive: true, force: true }) }
})

test("package contents are deterministic", () => {
  const temp = mkdtempSync(join(tmpdir(), "ui-craft-gemini-test-"))
  try {
    const a = join(temp, "a"), b = join(temp, "b")
    buildGeminiExtension({ out: a })
    buildGeminiExtension({ out: b })
    const digest = root => files(root).map(path => [path, createHash("sha256").update(readFileSync(join(root, path))).digest("hex")])
    assert.deepEqual(digest(a), digest(b))
  } finally { rmSync(temp, { recursive: true, force: true }) }
})

test("configuration drift, duplicate names and symlinked sources fail closed", () => {
  const temp = mkdtempSync(join(tmpdir(), "ui-craft-gemini-test-"))
  try {
    const root = join(temp, "source")
    for (const path of ["plugins/gemini", "distribution-manifest.json", ".mcp.json", "skills", "commands", ".gemini/skills", "LICENSE", "PRIVACY.md", "assets/icon.svg", "examples/animation-storyboard.md"]) {
      cpSync(join(ROOT, path), join(root, path), { recursive: true })
    }
    const configPath = join(root, ".mcp.json"), config = readFileSync(configPath)
    writeFileSync(configPath, '{"mcpServers":{}}')
    assert.throws(() => buildGeminiExtension({ root, out: join(temp, "bad-pin") }), /differs/)
    const server = JSON.parse(config).mcpServers["ui-craft"]
    writeFileSync(configPath, JSON.stringify({ mcpServers: { "ui-craft": { env: server.env, args: server.args, command: server.command } } }))
    assert.equal(buildGeminiExtension({ root, out: join(temp, "reordered-keys") }).skills, 29)
    writeFileSync(configPath, JSON.stringify({ mcpServers: { "ui-craft": { ...server, args: [...server.args].reverse() } } }))
    assert.throws(() => buildGeminiExtension({ root, out: join(temp, "reordered-args") }), /differs/)
    writeFileSync(configPath, config)
    writeFileSync(join(root, "commands/ui-craft.md"), "duplicate")
    assert.throws(() => buildGeminiExtension({ root, out: join(temp, "duplicate") }), /Duplicate/)
    rmSync(join(root, "commands/ui-craft.md"))
    const skill = join(root, ".gemini/skills/craft/SKILL.md")
    rmSync(skill)
    symlinkSync(join(ROOT, ".gemini/skills/craft/SKILL.md"), skill)
    assert.throws(() => buildGeminiExtension({ root, out: join(temp, "symlink") }), /Symlink/)
  } finally { rmSync(temp, { recursive: true, force: true }) }
})
