#!/usr/bin/env node

// Build only. Never installs, edits user settings, or publishes a repository.
import { copyFileSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { isDeepStrictEqual } from "node:util"

const ROOT = fileURLToPath(new URL("../", import.meta.url))
const json = path => JSON.parse(readFileSync(path, "utf8"))

function markdownTree(source, target, packageRoot) {
  if (lstatSync(source).isSymbolicLink()) throw new Error(`Symlink not allowed: ${source}`)
  mkdirSync(target, { recursive: true })
  for (const entry of readdirSync(source, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const from = join(source, entry.name)
    const to = join(target, entry.name)
    if (entry.isSymbolicLink()) throw new Error(`Symlink not allowed: ${from}`)
    if (entry.isDirectory()) markdownTree(from, to, packageRoot)
    else if (entry.isFile() && entry.name.endsWith(".md")) {
      const local = path => relative(dirname(to), join(packageRoot, path)).replaceAll("\\", "/")
      // Paths occur in Markdown links and inline code, including copied refs.
      let text = readFileSync(from, "utf8")
        .replaceAll("../skills/ui-craft/references/", `${local("skills/ui-craft/references")}/`)
        .replace(/(?:\.\.\/)+examples\/animation-storyboard\.md/g, local("examples/animation-storyboard.md"))
      // Duplicated base references must still point at the base skill, not
      // at whichever command happens to own this reference copy.
      if (/[\\/]ui-craft[\\/]references[\\/]/.test(from)) {
        text = text.replaceAll("../SKILL.md", local("skills/ui-craft/SKILL.md"))
      }
      writeFileSync(to, text)
    }
    else throw new Error(`Unexpected skill asset: ${from}`)
  }
}

export function buildGeminiExtension({ root = ROOT, out } = {}) {
  const manifest = json(join(root, "plugins/gemini/gemini-extension.json"))
  const contract = json(join(root, "distribution-manifest.json"))
  const mcp = json(join(root, ".mcp.json"))
  if (!isDeepStrictEqual(manifest.mcpServers, mcp.mcpServers)) {
    throw new Error("Gemini MCP configuration differs from the shared launcher")
  }
  if (!manifest.mcpServers["ui-craft"].args.includes(`ui-craft-mcp@${contract.components.mcp.version}`)) {
    throw new Error("Gemini MCP pin differs from distribution-manifest.json")
  }
  const slugs = [
    ...readdirSync(join(root, "skills"), { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name),
    ...readdirSync(join(root, "commands")).filter(name => name.endsWith(".md")).map(name => name.slice(0, -3)),
  ].sort()
  if (new Set(slugs).size !== slugs.length) throw new Error("Duplicate skill names")
  const source = join(root, ".gemini/skills")
  for (const slug of slugs) {
    const skill = join(source, slug, "SKILL.md")
    if (lstatSync(join(source, slug)).isSymbolicLink() || lstatSync(skill).isSymbolicLink()) {
      throw new Error(`Symlink not allowed: ${skill}`)
    }
    const name = readFileSync(skill, "utf8").match(/^name: (.+)$/m)?.[1]
    if (name !== slug) throw new Error(`Skill name mismatch: ${slug}`)
  }
  const target = resolve(out ?? join(root, "dist", `ui-craft-gemini-${manifest.version}`))
  if (existsSync(target)) throw new Error(`Output already exists; refusing to overwrite: ${target}`)
  mkdirSync(dirname(target), { recursive: true })
  mkdirSync(target)
  writeFileSync(join(target, "gemini-extension.json"), `${JSON.stringify(manifest, null, 2)}\n`)
  for (const slug of slugs) {
    const dest = join(target, "skills", slug)
    markdownTree(join(source, slug), dest, target)
    // Each skill can be activated independently. Duplicate references instead of
    // relying on symlinks or the user's existing ~/.gemini installation.
    if (slug !== "ui-craft" && !existsSync(join(dest, "references"))) {
      markdownTree(join(source, "ui-craft/references"), join(dest, "references"), target)
    }
  }
  copyFileSync(join(root, "LICENSE"), join(target, "LICENSE"))
  copyFileSync(join(root, "PRIVACY.md"), join(target, "PRIVACY.md"))
  mkdirSync(join(target, "examples"))
  copyFileSync(join(root, "examples/animation-storyboard.md"), join(target, "examples/animation-storyboard.md"))
  mkdirSync(join(target, "assets"))
  copyFileSync(join(root, "assets/icon.svg"), join(target, "assets/icon.svg"))
  writeFileSync(join(target, "README.md"), `# UI Craft for Gemini CLI\n\n![UI Craft](assets/icon.svg)\n\n${manifest.description}\n\nRequires Node.js 20+ and npm/npx for the local MCP server. No API key is required by ui-craft. Gemini authentication and usage are separate.\n\n## Install\n\nFrom the dedicated public distribution repository:\n\n\`\`\`sh\ngemini extensions install https://github.com/educlopez/ui-craft-gemini\n\`\`\`\n\nFor a local package check, use \`gemini extensions install /absolute/path/to/this/directory\` instead. Review Gemini's consent prompt. Do not install alongside another ui-craft skills/MCP installation without resolving duplicates first.\n\nIncludes ${slugs.length} native skills and an exact-version local stdio MCP launcher. MCP skill export is disabled to avoid duplicate native skills. No hooks, agents, policy overrides, or credentials are bundled. Nothing is installed by the builder.\n\n## Update\n\n\`gemini extensions update ui-craft\` updates this Git-backed extension. Source-repository commits are not distributed until this dedicated repository is rebuilt and updated. Review any renewed consent prompt.\n\nSource: https://github.com/educlopez/ui-craft\nWebsite: https://ui-craft.smoothui.dev\nPrivacy: [PRIVACY.md](PRIVACY.md)\nLicense: [MIT](LICENSE)\n\nThis package is generated. Make changes in the source repository and rebuild; do not hand-edit a distribution copy.\n`)
  return { out: target, skills: slugs.length, version: manifest.version }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (process.argv.length > 2) throw new Error("No arguments supported; uses a new versioned dist directory")
    process.stdout.write(`${JSON.stringify(buildGeminiExtension())}\n`)
  } catch (error) {
    process.stderr.write(`${error.message}\n`)
    process.exitCode = 1
  }
}
