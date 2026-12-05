# Finish Bar

Compact ten-pass manual checklist, for CRAFT_LEVEL ≥8 or an explicit finalize.
Do not fabricate measurements; absent renders/tools mean not verified.

## How to Run the Bar

Run in order over one vertical slice. Fix/defer findings with written reasons;
record the brief principle overriding a criterion. Done means zero Critical and
Major findings, with remaining Minor findings explicitly accepted. Earlier fixes
can invalidate later passes, so recheck from Pass 1 after the highest-impact fix.

## Pass 1 — Hierarchy

Name Primary/Secondary/Tertiary/Quaternary. A 200ms squint or blur inspection should
yield one focal point per viewport; adjacent levels differ ≥1.5× in at least one
signal (size/weight/contrast/area/position). Infrastructure recedes below content.
Transactional confirmations may legitimately use two levels. If no image/render
is available, visual hierarchy is not verified.

## Pass 2 — Type System

At most three visible weights; one body, optional display and mono face. Data uses
tabular numerals. Kerning on, UI discretionary ligatures off, supported serif
alternates intentional. Prose measure 50–75 characters; labels/tables exempt.
Role-specific Latin tracking; do not alter CJK/Arabic spacing. Count rendered
styles where evidence exists, not merely CSS declarations that may not apply.

## Pass 3 — Surface Stack

Canvas/raised/overlay have semantic tokens and distinguishable luminance: ≥2%
delta in light, ≥4% in dark. Dark is deliberate, not inverted light; use tinted
near-black rather than blanket black, brighter raised layers and border tints
where shadows disappear. Declare color-scheme. Compare both modes; exempt a
single-mode embedded surface only when the product truly requires one mode.

## Pass 4 — Spacing Rhythm

Use the token scale. Within < between < section across at least three nesting
levels; section gaps ≥2× inter-block gaps. Document optical corrections.
Dense tables/palettes shrink absolute gaps, not the hierarchy of gap sizes.

## Pass 5 — Iconography

One family and consistent optical size, stroke/type weight, icon-to-label ratio
and container geometry. Calibrate 1.5px strokes with regular type and 2px with
medium as appropriate to the family. No pictographic substitutes for icons.
Meaningful icons need accessible names; redundant icons are hidden from assistive
technology. User-generated content is not a designed icon system.

## Pass 6 — State Coverage

Check idle/loading/empty/error/success/partial/conflict/offline explicitly.
Loading skeleton matches final geometry and may wait ~200ms to avoid flash.
Empty explains why plus one primary action. Errors identify the failed operation
and recovery; field errors remain inline. Success is not color alone. Unknown
values use an em dash, not a false zero. Conflicts never silently overwrite.
Offline/stale state offers explanation/recovery. Static read-only surfaces may
mark inapplicable states with reasons; inspect [state-design.md](state-design.md).

## Pass 7 — Motion Tuning

Choose tokens in the 100–400ms UI transition band, with immediate acknowledgement
where needed. No spatial linear easing, UI ease-in or symmetric hover drama.
Check justified entrances/exits/repositioning, frequency budget and interruptions.
Reduced motion removes entrances or reduces transitions to ≤80ms while retaining
essential feedback and loading signal. Static surfaces can skip nonexistent motion.

## Pass 8 — Microcopy Voice

Use one documented voice, consistent action verbs through the whole flow,
specific outcomes and no production placeholders. Error = failed action + recovery;
empty = explanation + one primary action. Read every visible string out of context.
Locked legal/compliance copy is exempt from product voice, not from accuracy.

## Pass 9 — Pixel Honesty

Match hairline/structural borders to intent; layered shadows (2–3 layers) and
role-specific radii, not identical radii for every component. Handle overflow,
set an actual width constraint for ellipsis and provide access to full content.
Check icon geometry and optical alignment at ≥200% zoom. Utility-surface polish
can be deferred only by a recorded brief decision.

## Pass 10 — Data Formatting

Tabular numerals, locale-aware currency, precision matched to the decision.
Abbreviate counts only when exact values are unimportant. Relative time answers
recency; absolute date/time/zone answers provenance. Negatives have at least two
signals (sign/color or sign/accounting parentheses). Integer-only surfaces skip
irrelevant currency/decimal checks, not numeric alignment.

## How Findings Map to Severity

Critical: no hierarchy, missing essential states or placeholder production copy.
Major: incomplete/inverted surfaces, visible motion gaps/reduced-motion failure,
uniform role radii or proportional tabular data. Minor: isolated extra weight,
stroke mismatch, locale-format issue or spacing-token exception. Done requires
zero Critical/Major; document any shipping exception rather than hiding it.

## When to Skip the Bar

Explicitly deferred internal-tool polish, disposable prototypes, or narrowly
applicable confirmation flows may skip irrelevant passes with reasons. Never
invent a brief or assume internal work does not deserve care.

## Convergence mode

Run the full ordered bar after each single highest-impact fix until Done or the
authorized iteration budget ends. This is a manual review, not a deterministic gate.

## Cross-References

[brief.md](brief.md), [tokens.md](tokens.md), [layout.md](layout.md),
[typography.md](typography.md), [motion.md](motion.md),
[state-design.md](state-design.md), [copy.md](copy.md).
