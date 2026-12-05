# UX Coverage — the parts a screen needs

Compact, instruction-only checklist. Inspect the matching archetype, not all of them.
Apply the project brief; do not treat optional capabilities as mandatory features.

## Reporting contract

Report each applicable part as **present**, **partial**, **missing**, **not-needed**,
or **unknown**, with observed evidence. Explain what is incomplete and its user cost.
`not-needed` requires a reason; `unknown` names the missing input. Never infer
presence from a likely implementation. No score, count, percentage, or build gate.
These are manual judgments, not measurements from a bundled tool.

## What is not here

Use [recipe-dashboard.md](recipe-dashboard.md), [recipe-landing.md](recipe-landing.md)
and [recipe-auth.md](recipe-auth.md) for dashboard, landing and auth surfaces.
[state-design.md](state-design.md) owns idle/loading/empty/error/partial/success/
conflict/offline. Check archetype-specific instances below as well. If no archetype
matches, review directly rather than inventing a failed coverage requirement.

## Archetypes

Web app: [data-table](#data-table), [settings](#settings), [search-filter](#search-filter),
[detail-view](#detail-view), [empty-first-run](#empty-first-run), [billing](#billing).
Website: [pricing](#pricing), [docs-page](#docs-page).
Flows: [checkout](#checkout), [onboarding](#onboarding),
[destructive-confirm](#destructive-confirm), [invite-share](#invite-share).

## data-table

- Sort affordance exposes the current column/direction; keyboard operation works.
- Selection distinguishes row, page and full-result scope. Bulk actions show count
  and scope, and do not silently include hidden records.
- Active filters remain visible outside the panel and individually removable.
- Pagination or virtualization shows the total and current position. Preserve
  selection rules across pages; test dense, sparse and very long content.
- Cap visible row actions; put secondary actions in a labelled overflow menu.
- Persist column visibility and density where useful; retain essential identifiers.
- First-run empty offers creation/import; filtered-empty offers clearing filters.
- Export states whether it includes this page, selection or all matching records.
- Non-obvious states: stale selection, filtered-empty, partial fetch and export failure.

## settings

- Group related sections with an index on long pages.
- Declare autosave versus explicit Save, expose pending/saved/error state, and
  guard navigation with unsaved edits. Do not mix save models without explanation.
- Separate the danger zone; irreversible deletes require proportional confirmation
  (including typed identification when appropriate), scope and consequence.
- Explain what each setting changes; keep labels separate from placeholders.
- Mask secrets while retaining a safe identifier; never reveal credentials as help.
- Provide defaults/reset with clear scope and recovery when possible.
- Non-obvious states: unsaved edits, failed autosave, locked or permission-limited settings.

## search-filter

- No-results explains how to recover, with edit-query/clear-filter actions.
- Expose active filters, search scope and an honest result count outside panels.
- Encode shareable query/filter state in the URL where supported; preserve it on Back.
- Recent/saved searches are useful on revisit-heavy products, not a universal requirement.
- Distinguish loading, empty and failed search; prevent stale results impersonating
  the newest query. Keep existing input on failure.

## detail-view

- Back preserves list filters, pagination and scroll. Name the record in heading/tab.
- Separate one primary action from metadata; indicate inline, modal or page edit mode.
- Shared records expose history/activity where provenance matters.
- List-driven workflows can offer adjacent-record navigation without losing scope.
- Distinguish not-found from no-permission without exposing private record contents.
- Non-obvious states: deleted record, stale edits, partial data and revoked access.

## empty-first-run

- Explain why the surface is empty, with exactly one primary next action.
- Use a small relevant visual only when it clarifies, not as substitute content.
- Offer a template/import/sample path where building from nothing is costly;
  do not silently populate real user data.
- First-use, filtered-empty and intentionally cleared states have different copy.
- Any secondary route is visually subordinate and must not compete with the main action.

## billing

- State current plan, billing cadence, account scope and any trial status.
- Metered plans show usage against the limit, units and reset period.
- Show next charge date/amount/currency, identifiable payment method and replacement.
- Provide downloadable invoice history with meaningful dates/statuses.
- Show proration and effective date before confirming a plan change.
- Cancellation is discoverable and honest about retained access, data and renewal.
- Non-obvious states: failed payment, grace period, pending change, trial ending and cancelled-but-active.

## pricing

- Differentiate a recommended plan only with a defensible audience/use case.
- Align comparable features row-for-row; clarify limits rather than hiding exclusions.
- Show billing-period control and savings with the actual annual commitment.
- State per-seat/per-usage units, currency, taxes/fees when known and total payable.
- Explain trial/free-tier terms and whether a card is required.
- Offer a route for needs outside the displayed plans and answer objections near the choice.

## docs-page

- Navigation, breadcrumbs and selected state answer where the reader is.
- Long pages have an on-page outline; sequential guides have previous/next links.
- Examples are labelled and copyable; explain prerequisites and expected outcome.
- State applicable version, scope search to docs, show freshness and a report-problem route.
- Non-obvious states: removed/renamed pages, version mismatch, empty search and failed example.

## checkout

- Keep order items, quantities and the full total visible before payment.
- Include tax, shipping, discounts, recurrence and currency before commitment.
- Label steps/progress; offer guest checkout or explain why an account is needed.
- Payment fields assist with labels, formatting, autocomplete and inline recovery.
- Provide review before charge; while submitting prevent accidental duplicate charges
  and wait for server confirmation, not an optimistic success screen.
- Failure preserves cart and non-sensitive entered information; never persist card secrets.
- Non-obvious states: pending payment, timeout with unknown result, price/stock change and retry.

## onboarding

- State time/effort before starting; order easy to hard and keep to at most five steps
  unless the task genuinely requires more and explains why.
- Optional steps are labelled and truly skippable. Back retains previous input.
- Show progress and resume on return; deliver a first real result inside the flow.
- Non-obvious states: interrupted setup, skipped optional steps and failed integration.

## destructive-confirm

- Match friction to blast radius; name/count affected objects and actual scope.
- Buttons use action verbs, not Yes/No. Explain permanence and recovery window.
- Support Cancel, Escape and safe dismissal with predictable focus return.
- Prefer Undo for recoverable actions; do not claim reversibility without evidence.

## invite-share

- Choose role at invite time and explain permissions; support multiple recipients.
- List pending invites with revoke/resend and visible cooldown.
- A copy-link alternative declares who can open it, permissions and expiry.
- Confirm what was sent and to whom; report partial failures per recipient.
- Non-obvious states: existing member, invalid address, expired link, denied role and partial delivery.

## Cross-refs

Use [accessibility.md](accessibility.md), [forms.md](forms.md),
[copy.md](copy.md), [state-design.md](state-design.md) and [review.md](review.md).
