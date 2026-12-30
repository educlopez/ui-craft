---
name: ui-craft
description: "Design, build, review, or refine web UI without replacing the project's design system. Use for components, pages, dashboards, forms, layout, typography, color, motion, accessibility, responsive behavior, and design tokens. Scales discovery from a small fix to a new surface."
argument-hint: "[action: build|animate|review|polish|audit] [target]"
---

# UI Craft

Work from the user's goal and the project's real UI. Preserve behavior and established components, tokens, and brand unless the task calls for changing them. Do not invent product mechanics, proof, or requirements.

## Discovery

**Step 1 — Inspect only what the task needs.** Start at the target, its relevant styles and nearest analogous component. For an existing surface, use the code, matching spec and available rendered evidence. Read applicable project constraints, including the relevant parts of `.ui-craft/brief.md` and `.ui-craft/tokens.md` when present. Look for an existing design contract (`DESIGN.md`, `design-tokens.json`, CSS variables, Tailwind `@theme` or config, or a component theme) before proposing a new one. Do not create a duplicate or migrate the project. Read decisions, patterns and per-surface notes only when relevant.

**Step 2 — Scale the pass.**

| Scope | Read and do | Ask only when |
|---|---|---|
| **Focused edit** — spacing, label, focus, motion, a component state | Inspect the target and relevant conventions. Make the smallest change that solves it; no project inventory, Craft Read, or setup workflow. | The target or a consequential behavior is unclear. Never ask for a palette, font or motion stack for a local fix. |
| **Existing surface** — review, refresh or substantive revision | Widen to the affected parts, the current user flow, and the matching spec or contract. Preserve interactions and identity. Review is read-only unless the user asks for edits. An actual rebuild uses the full-surface Craft Read below. | The goal, scope of edits or conflicting project requirements would change the result. |
| **New surface** — page, screen, flow or rebuild | Identify audience, primary task, context and required states. In an established project, reuse its contract. For greenfield, choose a minimal, reversible direction and note the assumptions. Load the full-surface references before coding. | A missing product decision or direction would materially change the build. Ask one compact question or set of related questions, not a mandatory intake form. |

**Step 3 — Proceed or clarify.** Start when the task and project answer the decision. For reversible design choices, use a stated assumption when necessary. Do not invent an unspecified flow or integration. Read-only requests never require project scaffolding. Run `/brief` or `/tokens` when the user asks to establish or change durable design context, not as prerequisites for an ordinary edit.

## Routing

An explicit command takes precedence: use its workflow, with the discovery scope above for shared preparation. Do not substitute `/craft` for a repair.

**If the ui-craft MCP server is connected**, use `route_task` when an implicit request is hard to route. Otherwise use this map. Returned references are pointers: load only those needed for the task.

| Intent | Entry |
|---|---|
| Build a full surface or plan it first | `/craft`, `/shape`; use `/sddesign` for the guided spec-driven pipeline |
| Review or verify | `/critique`, `/audit`, `/heuristic`, `/finalize` |
| Improve an existing surface | `/polish`, `/redesign`, `/adapt`, `/harden`, `/unhappy` |
| Refine a specific dimension | `/animate`, `/delight`, `/typeset`, `/colorize`, `/clarify` |
| Change emphasis or extract patterns | `/bolder`, `/quieter`, `/distill`, `/extract` |
| Orient or persist design decisions | `/start`, `/brief`, `/tokens`, `/remember` |

For editor internals, native UI, collaborative sync or email rendering, defer to the platform's domain tools. Apply UI Craft to the surrounding web surface, not the specialized runtime.

## Craft Read (full surfaces)

Before building a complete surface, including a rebuild, state the intended direction in one line:

> **Craft Read:** *[surface kind] for [audience], [product | marketing] language, [theme/accent hint], variance [N], signature bet: [choice].*

Ground the signature in the brief, not in decoration. Keep explicit requirements and the surface recipe's acceptance criteria. Numeric knobs are optional, not discovery questions. If a command needs them and the user, project guidance (such as the spec or brief), and variant leave them unset, use `CRAFT_LEVEL=7` and `MOTION_INTENSITY=5`. See [craft-intent.md](references/craft-intent.md) for the full table.

## Core rules

- **Correctness first.** Preserve required flows, edge states, semantic controls, visible focus and reduced motion. Before finishing, compare required labels, IDs and values with the brief. Verify control labels are programmatically associated, then exercise the changed flow and confirm its result at the affected viewports. State what was not verified.
- **Reuse before inventing.** Use the project's components, icon set and tokens. Match the styling stack; do not add a dependency for a scoped edit. Ask before introducing a new motion library.
- **Make visual choices support the job.** Establish hierarchy with type and spacing. Reserve accent and motion for meaning. Treat repeated cards, decorative gradients and all-caps headings as signals to inspect, not reasons to override a deliberate brand choice. See [review.md](references/review.md) for the Polish Pass.
- **Separate evidence from judgment.** A detector finding is a source signal, not a verified usability defect. When rendered evidence is unavailable, state what remains unverified.
- **Persist only durable corrections.** Use `/remember` for standing project constraints, not one-off feedback; prefer them over skill defaults, never over accessibility or correctness.

### The Anti-Slop Test

Run this lens when invoked by a build recipe, review or convergence pass. Treat the tiers as triage for this lens, not automatic ship blockers; record justified exceptions from the brief or system.

- **Critical signals:** repeated identical icon cards, shouty headings, default purple/cyan gradients, emoji used as decorative icons, gratuitous bounce, and neon glass effects.
- **Major signals:** noisy comparison pills, colored card borders, indistinguishable radii, gradient-text metrics, misleading chart types, `transition: all`, glows as affordances, and generic CTAs. On marketing surfaces check eyebrow repetition, duplicate actions, fabricated screenshots or proof, and cards or carousels without a content reason. On auth surfaces check the saturated brand panel and noisy divider. Use the relevant recipe for the exact limits.
- **Minor signals:** number alignment, type wrapping and similar finishing details. Use the Polish Pass in [review.md](references/review.md).

### The Craft Test

Give the primary action or decision an unmistakable hierarchy. Use functional color and plain secondary text for comparisons unless the design contract calls for another treatment. Let content drive composition; keep sections that answer a question or enable an action. Use the matching recipe for surface specifics and test whether the design choices make sense for this particular product.

## Review Format

Use the invoked command's report format when it provides one. Otherwise, order findings by user impact and cite the observed behavior or source:

| Before | After | Why |
|---|---|---|
| Current behavior or code | Proposed or applied change | Impact and supporting evidence |

## Reference files

### Tier 1 — Always load for full-surface builds

- [craft-intent.md](references/craft-intent.md)
- One matching recipe: [recipe-dashboard.md](references/recipe-dashboard.md), [recipe-landing.md](references/recipe-landing.md), or [recipe-auth.md](references/recipe-auth.md). If none fits, use the closest domain references; do not invent a recipe.

### Tier 2 — Load for the task at hand

- **Project context:** [brief.md](references/brief.md), [tokens.md](references/tokens.md), [spec.md](references/spec.md), [themes.md](references/themes.md), [principles-catalog.md](references/principles-catalog.md).
- **Structure and appearance:** [layout.md](references/layout.md), [responsive.md](references/responsive.md), [typography.md](references/typography.md), [color.md](references/color.md), [inspiration.md](references/inspiration.md).
- **Components and behavior:** [components.md](references/components.md), [forms.md](references/forms.md), [dashboard.md](references/dashboard.md), [dataviz.md](references/dataviz.md), [ai-chat.md](references/ai-chat.md), [state-design.md](references/state-design.md), [accessibility.md](references/accessibility.md).
- **Review:** [review.md](references/review.md), [coverage.md](references/coverage.md), [finish-bar.md](references/finish-bar.md), [heuristics.md](references/heuristics.md), [personas.md](references/personas.md), [loops.md](references/loops.md), [agents.md](references/agents.md).
- **Motion and content:** [motion.md](references/motion.md), [modern-css.md](references/modern-css.md), [copy.md](references/copy.md), [metadata.md](references/metadata.md). Load [stack.md](references/stack.md) or [sound.md](references/sound.md) only for explicitly selected library work or audio. For multi-stage motion, see [animation-storyboard.md](../../examples/animation-storyboard.md).
