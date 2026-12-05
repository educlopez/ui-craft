# Motion

Compact motion reference for manual implementation/review using authorized host
capabilities. No animation tool or measurement service is bundled.

## When to Read This
Hover, focus, enter/exit, dialogs, drawers, transitions, scroll, gesture and
reduced-motion work. Honor [accessibility.md](accessibility.md) on every control.

## Decision Ladder
1. Motion communicates state, hierarchy or spatial relation, not decoration.
2. Frequency sets budget: 100+ daily actions get no animation; tens/day get none
   or <150ms; occasional overlays 200–300ms; rare first-use can tell a story.
3. Keep acknowledgement ≤100ms; <200ms feels immediate, >300ms feels slower.
4. Reduced-motion support is mandatory; preserve signal and final states.
5. Prefer transform/opacity; list transition properties, never transition all.
6. For jank: reduce duration, distance, property cost, then element count before
   removing justified motion. User decision may be slow; system response is snappy.

## Duration Scale
Tokens: fast120ms, base200ms, medium280ms, slow400ms, slower600ms. Fast covers
color/hover/focus/tooltips; base covers tabs/toggles/selects; medium desktop
overlays; slow screen/mobile transitions; slower first-run storytelling only.
Under100ms acknowledgement,100–250ms routine UI,250–400ms screen events; >400ms
is not productive UI. Do not invent slightly different per-component durations.

## Easing Scale
Ease-out is the arrival/default; ease-in-out suits already-visible repositioning;
emphasized is reserved for one focal element; soft is a gentler ease-out.
No UI ease-in, spatial linear, false smooth curves or functional bounce/elastic.
Linear is suitable for progress, opacity-only fades and continuous rotation.
Use the same easing family on enter/exit; exit may use a flatter tail deliberately.

## Interaction Rules
Hover color/transform/shadow share timing. Focus remains visible and prompt.
Do not change font metrics, padding or border width on interaction; use color,
opacity or transform, pre-reserved borders or a pre-rendered bold layer.
Exiting elements stop receiving input. Stagger never blocks interaction.
Interactive reversible changes use interruptible transitions, not keyframes that
restart from zero. Keyframes suit one-shot choreography or continuous indicators.

## Choreography Rules
Exit lasts ~75% of enter (280ms → ~200ms). Context/parent precedes content;
siblings stagger30–80ms (marketing100–150ms only when justified). Properties on
one element share timing. Shared elements use layout/FLIP/View Transitions instead
of unrelated unmount/remount. Exit mirrors initial geometry; lists use stable
keys and layout reordering, not sequential waits. Wait modes increase perceived
latency. Suppress default-state first-paint entrance (`initial={false}` where
appropriate); deliberate first-run storytelling is an exception.

## Motion Budget per Surface
Hero: up to3 entrances plus1scroll-linked element. Feature cards: one reveal each,
40ms stagger, once. Dashboard: microinteractions, no KPI/chart/table entrances.
Forms: focus feedback, no field stagger. Dialog: backdrop+panel, no interior
entrance sequence. Settings/admin: no entrance choreography. First-run onboarding
may have more, but motion must never gate input. Respect the stricter frequency rule.

## Spring vs Tween
Choose a coherent global model in the brief, not conflicting component defaults.
Springs suit interruptible gestures, momentum and tracking; tweens suit fixed
budgets/functional timing. Higher stiffness snaps; damping controls overshoot.
Functional UI avoids bounce; small badge feedback may use restrained amplitude.
Presets: containers300/30 stiffness/damping; badges500/25; slides350/28;
drag500/30 plus input velocity. Constrain bounce≤0.25/visualDuration where supported.

## Swapping One Icon for Another In Place
Share a fixed slot and opacity crossfade; arriving scale roughly0.25–0.35 should
read as replacement, not resizing. Optional tiny clearing blur, no overshoot.
For CSS, layer both glyphs in one grid cell. Do not shift layout or animate default
state on initial paint. Reduced motion can use instant replacement/fade.

## Reduced-Motion Contract
Remove spatial entrances or use ≤80ms transitions while keeping final state,
visible focus, essential feedback and a meaningful loading signal. A frozen
spinner must not impersonate a broken app. Test the system preference when a
renderer is available; otherwise say not verified.

## Rendering Performance
### Pipeline
Composite transform/opacity first; paint colors/borders/filters moderately;
continuous width/height/top/left/margin animation forces layout. Prefer CSS, then
WAAPI, then a necessary JS library. Verify actual compositor behavior under load.
### FLIP Pattern
Measure initial/final layout once, invert with transform, animate to identity.
Batch reads before writes; avoid frame-by-frame geometry reads.
### Scroll-Linked Motion
Use CSS scroll timelines for continuous progress, IntersectionObserver for reveal.
No continuous scroll-event polling. Every RAF loop has cancellation on unmount/rest.
### Layers & Promotion
will-change is temporary and targeted; excessive large layers consume GPU memory.
### Blur & Filters
Animated blur≤8px, static≤20px; avoid large surfaces and animated backdrop-filter.
### CSS Variables Gotcha
Do not animate inherited parent variables through deep trees; update the target
transform or locally scoped value.

## Anti-Patterns
No scroll-jacking/body parallax, exaggerated CTA scale (>1.02), cards above1.05,
every-row hover movement, repeated page-load entrances, index keys or unowned RAF.
No layout-property loops, arbitrary durations, bounce everywhere or interaction
that waits for decorative animation.

## Motion Gap Audit
Inspect conditional mounts, dialogs, tabs and list changes for unjustified snaps.
Apply the Decision Ladder before adding motion: a high-frequency intentional
instant state is not a failure. Record untested transitions as unknown.

## Figma JSON Export
Share duration/easing/spring tokens as data only when requested. Preserve units
and project naming; do not claim a Figma export without an authorized tool.

## Cross-Refs
[stack.md](stack.md), [modern-css.md](modern-css.md), [tokens.md](tokens.md),
[accessibility.md](accessibility.md), [state-design.md](state-design.md).
