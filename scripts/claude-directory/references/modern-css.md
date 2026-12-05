# Modern CSS Capabilities

Compact capability guide. Check the project's actual browser targets and provide
progressive enhancement; never claim compatibility or measured performance untested.

## View Transitions API
Use shared identity across navigation/list-to-detail. Assign unique temporary
transition names, await the state update and remove names afterward. Preserve
focus, semantics and a nonanimated fallback. Do not use page transitions as a
replacement for ordinary in-page controls, modal state or tab changes.

## @starting-style
Define an entry state for newly rendered/top-layer elements that have no prior
computed style. Combine with discrete display transitions where supported; keep
the non-enhanced element visible/usable and respect reduced motion.

## CSS Scroll Timelines
Use scroll/view timelines for scroll-linked progress or entry where appropriate.
Prefer compositor properties and native scrolling; avoid polling scrollY or
rewriting wheel behavior. Support browsers without timelines with a static state.

## Container Queries
Layout follows the component's available inline space, not the viewport when the
same card appears in sidebar and main content. Establish a size container on an
ancestor, name containers when nested and keep a useful base layout.

## Pseudo-Elements
Use before/after for decoration rather than extra semantic DOM. Never put essential
copy or accessible names only in generated content. Hit-area expansion must not
overlap adjacent targets; decorative layers must not intercept pointer input.

## clip-path for Animation
Use intentional reveal geometry with opacity/transform alternatives; inspect
actual paint cost. Do not hide focus indicators or leave clipped content operable
without an accessible visible path. Reduced motion gets the complete final shape.

## Useful Modern Properties
- text-wrap balance for headings, pretty for prose; preserve readable widths.
- tabular-nums for comparable data; logical properties for RTL.
- overscroll-behavior contain in overlays; scroll-margin-top for sticky headers.
- content-visibility auto for offscreen work with appropriate intrinsic sizing.
- color-scheme for native form/scrollbar themes; accent-color for native inputs.
- scrollbar-gutter stable to prevent appearance/disappearance layout shifts.

## Edge Fades: `mask-image`, Never a Gradient Overlay
Mask removes pixels independent of the underlying surface; a painted gradient
pretends one background color and breaks on tinted cards/images/theme changes.
Keep the content's leading reading edge clear; fade only the trailing edge when
it helps. For ramps wider than~200px, use intermediate stops to avoid banding.
Do not conceal content or controls the user needs to discover. Masks also suit
image edges/text overflow, with access to full content retained.

## Anchor Positioning
Anchor overlays to their triggers with explicit relationship, offset and fallback
positions. Prevent viewport collisions and test scrolling/zoom. Keep a conventional
positioning fallback for unsupported browsers; visual positioning never replaces
focus, dismissal or accessible naming.

## Popover API + `<dialog>`
Prefer native popover/dialog when their semantics fit rather than a div with
reimplemented focus. Distinguish modal dialog from nonmodal popover: popover alone
does not trap focus. Give dialogs labels, initial focus, Escape/close and focus
return; preserve native top-layer behavior and test backdrop dismissal policy.

## `interpolate-size: allow-keywords`
Enable only where intrinsic-size transitions are intended; scope carefully and
provide instant layout fallback. Do not animate height continuously on a busy UI
or compromise overflow/focus to force a reveal.

## `color-mix()` for Theming Derivations
Derive tints from semantic tokens in a deliberate color space. A percentage does
not guarantee accessible contrast: inspect actual foreground/background pairs.
Provide compatible fallback values where needed; do not invent a theme pipeline.

## `transition-behavior: allow-discrete`
Coordinate display/visibility changes with actual transitions so exit can finish
before removal. Keep input disabled on logically exited content and respect
reduced motion. Handle initial entry via starting-style rather than opacity-zero
defaults that never reveal in an unsupported browser.

## Container Queries — Deeper Patterns
Use viewport media queries for global shell/device context, container queries for
reusable component geometry. Style queries can react to container custom-property
state where supported; do not assume arbitrary computed-property query support.
Name nested containers to avoid matching the wrong ancestor. Component adaptation
still needs keyboard, overflow, target-size and content-length checks.

## Cross-References
[motion.md](motion.md), [layout.md](layout.md), [tokens.md](tokens.md),
[accessibility.md](accessibility.md).
