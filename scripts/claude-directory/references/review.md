# UI Review & Critique

Compact manual review contract. Critique/audit reports findings; editing requires
the user's requested scope. Never invent browser measurements or detector output.

## Feedback Hierarchy

### 1. Value — does this solve the problem the user came for?
Compare the primary user's path and outcome with the brief. If Value fails,
report those findings first and omit distracting Delight feedback.
### 2. Ease of Use — can the user accomplish the task?
Check path length, explicit states, friction, keyboard/screen-reader usability.
Accessibility failures are usability failures, not optional polish.
### 3. Delight — does it feel polished?
Only after Value/Ease pass, use [finish-bar.md](finish-bar.md) for the ten passes.
### How to triage
Follow Value → Ease → Delight; cite a recorded brief principle for any deferral.
### When to skip Value-first
Honor explicitly visual-only scope, marking Value not assessed. Generic components
depend on consumer context; assess Ease/Delight without inventing their product goal.

## How to Use

Critique: visual/UX findings, no edits by default. Audit: accessibility/performance/
responsive evidence. Polish: apply only authorized finishing changes.

## Review Output Format

Use `file:line — severity/category — observation — user impact — one concrete fix`.
Screenshots cite the visible region rather than a fabricated source line.

## Critique Methodology (for screenshots or deep review)

1. Establish product, screen purpose, target user and emotional context.
2. Apply the main skill's Critical/Major/Minor anti-slop rules manually.
3. Give one direct first-impression paragraph based on what is actually visible.
4. Inspect intentional color, type hierarchy, shadows/strokes, visual weight,
   spacing/alignment and icon consistency; measure or mark not verified.
5. Inspect focal point, disclosure, density, expectations, feedback and redundancy.
6. Check platform conventions, repeated components and cohesive visual language.
7. Explain how the interface respects the user's likely state of mind.

## Evidence Gate

Every finding must cite a specific applicable rule, prove the path from real
source/import/token resolution to the rendered surface, and name one concrete
fix. Similar names or nearby grep results are not proof. For supplied screenshots,
limit conclusions to the visible evidence and label implementation unknown.
Actively try to disprove each candidate before reporting it. Rank by impact ×
confidence; prefer 3–5 strong findings, and disclose lower-signal observations cut.
Fix only the finding, not unrelated abstractions, frameworks or native semantics.

## Craft Report

Always finish with **Checked** (scope and dimensions actually inspected) and
**Verdict** (state and one highest-leverage next step). Include **Passed** with
evidence, **Changed** with file/rule, and **Left alone** with deliberate reasons
when applicable. A no-op review still gets this receipt. Never imply unrun coverage.

## Comprehensive Audit Checklist

### Animation Audit
List transition properties; no `transition: all`, scale-zero entry, UI ease-in,
keyboard-action animation or unnecessary first-paint entrance. Anchor popovers
at their trigger, guard hover for fine pointers, prefer interruptible transitions,
exit faster than enter, and respect reduced motion. Review checklist uses ≤300ms
UI duration and ≤50ms sibling stagger; reconcile stricter scope with motion tokens.
### Interaction Audit
Keyboard paths, visible focus, native links/buttons, targets ≥24px (44px mobile),
URL state, safe destructive actions/Undo, labelled loading buttons, inline errors,
paste/autocomplete, contained modal scrolling and appropriate touch action.
### Layout Audit
Optical/grid alignment, mobile/laptop/ultra-wide evidence, safe areas, overflow,
`min-width: 0` for truncating flex children, long content and distinct empty states.
### Design Audit
Layered/tinted shadows, child radius ≤ parent, appropriate contrast, increased
interaction contrast, intentional dark mode, matching native controls/theme-color,
tabular data, balanced headings, neutral image outlines and consistent icons.
### Performance Audit
Prefer transform/opacity, batch layout reads/writes, virtualize long lists when
needed (>50 items is a review trigger), explicit image sizes/priority, bounded
rerenders, temporary will-change and no expensive large-surface animated blur.

## Output Format for Critiques

Context; anti-slop verdict with evidence; first impressions; visual/interface/
consistency/user-context findings; then the top opportunities and Craft Report.
Omit unsupported dimensions or explicitly label them not verified.

## Voice Rules

### BE:
Specific, direct, constructive and proportionate; name the user consequence.
### DO NOT:
Give generic praise, invent evidence, exaggerate certainty or overwhelm with noise.
### Severity Priority
Critical blocks core tasks/safety. Major materially harms usability/quality. Minor
is finishing detail. Prioritize Value and Ease before visual refinements.

## Polish Pass (Compound Details)

Refine type, spacing, hierarchy, surfaces, focus/hover, state copy, icon alignment
and one distinctive detail together without destroying the brand or current paths.
Recheck the whole surface after the highest-impact fix.

## Common Issues (What We See in Real Projects)

Generic hierarchy, equal-weight cards, inconsistent spacing/type, hidden scope,
missing states, weak focus, unproven contrast and decorative motion are candidates,
not findings until evidence clears the gate.

## Component Craft

Respect native semantics and existing tokens; cover long labels and all applicable
states. Cross-check [accessibility.md](accessibility.md), [state-design.md](state-design.md),
[motion.md](motion.md) and [tokens.md](tokens.md).
