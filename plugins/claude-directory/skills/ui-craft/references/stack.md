# Stack: Motion / GSAP / Three.js

Compact decision guide. Use the existing authorized project stack; this edition
does not install packages, launch helpers or require a bundled runtime. If a
capability is absent, give a native alternative or proposed implementation text.

## Decision tree — which library?
Native CSS first for simple state changes. Motion for React state/layout/gestures.
GSAP for labelled timelines, complex scroll scenes and SVG choreography. Three.js/
R3F only when interactive3D communicates something2D cannot. Do not add a scene
or library merely to decorate; all choices obey [motion.md](motion.md).

## Motion (framer-motion)
### When to reach for it
React enter/exit, shared layout, drag and interruptible springs. Use the project's
actual imports/version, not a guessed migration between package names.
### When NOT
Simple hover/focus needs no new dependency; avoid a second animation owner on
properties another library already controls.
### Top patterns
Use stable keys, AnimatePresence for exit and `initial={false}` for default state.
Layout/layoutId preserve shared identity. Set transform origin to the trigger for
popovers. Preserve gesture velocity; use bounded restrained springs or tokenized
tweens. Motion values avoid React renders on every frame. Respect reduced motion.
### Clashes with ui-craft rules
Default springs are not a design system. Pick project-wide timing and bounce
policy; prioritize frequency and no-input-blocking over animation completeness.
### Perf gotchas
Prefer composite properties and test shorthand transform promotion; avoid deep
inherited-variable animation, huge layers and layout measurements each frame.
### Anti-patterns (flag in review)
Scale-zero entry, animated keyboard shortcuts, enter on every refresh, wait modes
for reordering, array-index keys, arbitrary duration/easing and every-card bounce.

## GSAP
### When to reach for it
Timelines with labels/overlaps, cinematic scroll, split headlines, SVG morph/draw,
non-React canvas scenes and coordinated reversible stories.
### When NOT
Native transitions or existing Motion solve routine UI; do not load GSAP for a
single fade or own the same property with multiple engines.
### Top patterns
React lifecycle uses scoped context/useGSAP with cleanup. Timelines name stages
and reuse offsets. ScrollTrigger pins/scrubs only intentional scenes; preserve
native scrolling and provide a non-motion fallback. Sticky stacks/horizontal pans
need a dedicated sizing/pinning wrapper and correct travel distance. SplitText
is for headlines, not body copy. matchMedia handles breakpoint and motion policy;
quickTo handles high-frequency tracking. autoAlpha coordinates opacity/visibility.
### Clashes with ui-craft rules
Storytelling budgets do not license scroll-jacking or long delays on functional
controls. Preserve semantic order and access without animation.
### Perf gotchas
Revert contexts/triggers/listeners on unmount. Pause offscreen timelines. Later
from/fromTo tweens on an already-owned property need `immediateRender: false` to
avoid resetting earlier states. Refresh geometry after layout/assets settle.
### Anti-patterns
Global selectors, forgotten ScrollTriggers, infinite offscreen RAF, transformed
pin ancestors, uncontrolled pin spacing and loading plugins not used by the story.

## Three.js + React Three Fiber
### When to reach for it
Rotatable products, spatial data with a load-bearing third dimension, shaders
or scenes that respond meaningfully to user state.
### When NOT
Avoid3D for ordinary information, static decoration or a hero whose content works
better as an image. Provide static/reduced-motion fallback and semantic DOM content.
### Top patterns
Cap DPR to1–2 and adapt down under load. useFrame uses delta time, not fixed
increments. Reuse geometries/materials; instance repeats. Environment/lightformer
provide intentional lighting. Suspense gives progressive loading; Html can place
accessible DOM overlays. Bounds/Center fit the camera; keep canvas sizing stable.
### Clashes with ui-craft rules
No generic floating blob or scene that competes with the primary action. Motion,
contrast and keyboard paths remain product requirements even over a canvas.
### Perf gotchas
Compress suitable GLB/textures, cache loads, dispose owned GPU resources, stop
loops when invisible/idle and avoid React setState every frame. Limit draw calls,
lights, shadows, geometry density and postprocessing. Use demand rendering where
the scene is static. Verify on a lower-powered device when available.
### Anti-patterns
Uncapped retina DPR, huge uncompressed assets, duplicate resources, empty loading
states, a canvas capturing scroll/input unnecessarily and inaccessible controls.

## Cross-stack rules
One property has one owner. Cleanup subscriptions, observers, RAF and GPU resources.
Honor reduced motion, touch/keyboard semantics and available host permissions.
Measure before claiming frame rate, payload or compositor behavior; otherwise
mark not verified. Do not disguise installing/running code as a reference-reading step.
