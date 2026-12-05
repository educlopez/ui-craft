# Principles Catalog

Compact workshop seeds, not universal requirements. Adapt them to the product,
audience and constraints. Use [heuristics.md](heuristics.md) for scored critique.

## How to Read This Catalog

Choose 3–5 principles. Each has a short title, one-sentence stance, concrete design
implication and a reasonable opposite it rules out. If the opposite is absurd,
the principle is a platitude. Test candidates against three real debated decisions;
reject a principle that would overturn a decision the team still stands behind.
Mix categories when the workflow calls for it; do not impose every seed below.

## Categories

### 1. Developer Tools (CLIs, dashboards, internal tools)

- **Show the data, not the design:** chrome recedes; status colors and a primary
  action accent serve evidence. Reject decorative marketing treatment in daily tools.
- **The keyboard is the primary input:** every action has a keyboard path, logical
  focus and visible state. Reject pointer-only drag/context actions.
- **Error state is a first-class screen:** design failure/partial/recovery before
  shipping the happy path. Reject generic errors without a next step.
- **Density by default, space by request:** compact 32–36px rows where legible;
  allow a spacious preference. Reject whitespace that adds needless scrolling.
- **State is always visible:** filters, scope, count and sync state remain legible.
  Reject minimal chrome that conceals the active context.
- **Logs beat summaries:** derived insights drill down to raw evidence. Reject
  a summary that hides the exact failures needed for diagnosis.

### 2. Consumer Apps (lifestyle, social, content)

- **The empty page is the customer:** first-use copy and one specific action get
  full design care. Reject mandatory demo data as a substitute for first value.
- **Speed of the first action:** defer profiles/tutorials until useful interaction
  where safe. Reject account friction before proven value without a clear need.
- **Social context compounds value:** sharing, replies and attribution belong near
  the core loop when social use is fundamental, not buried as an add-on.
- **Personalization shows immediately:** retain preferences, drafts and position;
  distinguish first visit from return. Reject needless session resets.
- **Friction sized to the commitment:** more consequence earns more confirmation;
  low-risk actions should not feel like a contract.
- **Delight once, then step aside:** novel moments may surprise on first use;
  repeated daily work prioritizes speed over replaying celebration.

### 3. Finance / Regulated (compliance-first, audit trails)

- **Wrong is worse than late:** correctness, pending states and uncertainty beat
  premature success; do not imply a settled transaction before confirmation.
- **Everything has an author and a timestamp:** expose provenance and immutable
  history where required. Reject silent edits of consequential records.
- **The number is the hero:** align tabular values, locale/currency and precision;
  decoration must not compete with the financial decision.
- **Export is a primary action:** disclose scope, date range and format; keep
  audit evidence accessible rather than trapping it inside the interface.
- **Status is never ambiguous:** distinguish pending, settled, failed and reversed
  with words and more than color; reject an all-purpose success badge.

### 4. Creative Tools (design, writing, video)

- **The canvas is sacred:** controls support, rather than crowd, the work.
- **Undo is unlimited:** make exploratory work recoverable; state actual limits
  honestly instead of claiming history that is not retained.
- **Presets are a starting point, not a destination:** make modification direct;
  do not let every output inherit the same template.
- **History is visible, not just recoverable:** expose revisions and restoration
  context so users can choose rather than guess what Undo will do.
- **Collaboration is opt-in, not default:** private work is not accidentally shared.

### 5. Data Analytics (BI, dashboards, monitoring)

- **One number per screen:** name the primary question/metric; supporting data
  provides context, not a field of equally loud KPIs.
- **Comparison is the unit of understanding:** give baseline, period and units.
- **Drill-down is always one click:** preserve a path to the records behind a claim.
- **Filters are first-class state:** surface, persist and share scope where useful.
- **Anomalies surface themselves:** emphasize meaningful exceptions, not every cell;
  provide the evidence and avoid fabricated alert precision.

### 6. Collaborative Tools (real-time, multi-user)

- **Presence is content:** show who is working and where when it helps coordination.
- **Conflict is expected, not exceptional:** explicit merge/stale-edit recovery
  instead of silent overwrites.
- **Attribution is visible, not interrogated:** authorship accompanies shared work.
- **Async and sync are the same surface:** returning users can understand what
  happened without attending the live session.
- **Undo survives other users:** reversal must not erase unrelated collaborators'
  work; make ownership and scope clear.

### 7. AI / Streaming Surfaces

- **Streaming is a state, not a transition:** design start, partial output, stop,
  completion and interrupted recovery as distinct states.
- **Tool use is observable:** explain active actions and request approval for
  consequential ones; do not conceal work behind a generic thinking label.
- **Regeneration is always available:** retain the prompt and previous result
  when retrying, with scope/cost explained where relevant.
- **Citations are load-bearing, not decorative:** claims link to supporting
  evidence; missing evidence remains unknown.
- **Feedback closes the loop:** tie feedback to the actual answer or action,
  and do not imply learning or persistence that the system does not implement.

### 8. Public-facing Forms (sign-up, checkout, applications)

- **Friction sized to commitment:** ask only for what the current decision needs.
- **Validation never surprises:** explain requirements early and recover inline
  without clearing valid input.
- **Progress is always visible:** name steps and preserve input on Back/resume.
- **Defaults are decisions:** intentional, safe and transparent; no preselected
  marketing consent or hidden recurring commitment.
- **Submit is one button:** one clear primary action names the real consequence.

## Anti-principles (what NOT to write down as a principle)

Reject generic aspirations such as easy, beautiful, intuitive or user-friendly.
They do not resolve a trade-off. Avoid a checklist disguised as a principle, a
technology preference without user consequences, or too many competing stances.

## When to Skip Categories

Skip categories unrelated to the product; a catalog is inspiration, not a score.
Validate every adopted stance against the brief's users and actual decisions.

## Cross-References

[brief.md](brief.md), [heuristics.md](heuristics.md), [review.md](review.md).
