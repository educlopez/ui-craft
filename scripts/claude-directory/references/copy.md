# UX Copy & Writing

Compact manual writing reference. Inspect the actual strings and product behavior;
do not claim a readability score or localization test without running it.

## Voice vs Tone
Voice is stable; tone adapts to context. Lock formality, reverence and expertise
axes with concrete sample sentences in the brief. Friendly alone is not a voice.
### Voice Matrix
Choose formal/casual, reverent/irreverent, expert/beginner-friendly positions.
Different audiences may justify deliberate scoped vocabulary, not random shifts.
### Tone by Context
Onboarding warm/specific; recoverable error honest/actionable; outage transparent;
routine success restrained; destructive confirmation explicit; empty state gives
next action; limits/paywalls informative, never shaming; latency sets honest expectations.
No humor/exclamation in errors, pictographic decoration or celebration for routine saves.

## Reading Level
Aim around grade8: sentences≤20words, paragraphs≤3sentences, concrete nouns,
active voice and one idea per sentence. Front-load conclusions and key facts.
Define necessary acronyms once; do not add jargon to sound technical.

## Terminology Consistency
One concept has one term. Distinguish user/member/seat, project/workspace,
delete/archive/remove, and save/publish/update by actual behavior. Use the same
action verb from trigger to confirmation/progress/result. Audit every visible label.

## Inclusive Language
Prefer blocklist/allowlist, primary/replica, quick check, legacy, singular they,
work hours/team capacity, on-path attack and placeholder value. Stay precise;
neutral wording must not obscure the operation.

## Locale-Aware Strings
Use locale-aware dates/numbers/currency/plurals/collation. Store UTC and display
the user's time zone. Do not assume US dates, English plural rules or alphabetical
order. Allow expansion (~1.3×German,1.2×Russian as test heuristics, not guarantees).
Use logical CSS properties for RTL and test actual long translations; never fix
widths to the English string alone.

## Core Principles (Tactical)
Specific, concise, active, human, helpful, consistent. Clarity beats novelty.
Say what failed and how to recover, not a generic system error.

## CTAs & Buttons
Verb+noun names consequence: Create project, Download invoice, Delete workspace.
Avoid generic Submit/OK/Click here; step buttons can say Next: billing. One primary
per section; disabled actions explain why. Use one label per intent across the
page. Keep primary labels short (usually≤3words), one line on desktop; widen or
rewrite rather than forcing wrapping. Preserve the same action name through its
flow. Destructive actions identify the affected object and actual reversibility.

## Numbers & Control Labels
Use numerals, grouped thousands and sensible abbreviations; exact counts remain
exact when the decision requires them. Field labels omit needless possessives.
Fake-precise percentages/multipliers must be sourced, labelled samples or removed.
Names should remain intelligible out of context to screen-reader users.

## Copy Self-Audit (before any surface ships)
Read headlines, labels, captions, alt text, errors and footer, not just body copy.
Fix grammar/unclear referents, forced cleverness and generic step labels; use
functional verbs instead. Ration metadata separators and avoid em-dash clutter in
UI labels. Plain accurate language beats broken wordplay.

## Error Messages
What happened + known reason + next action. Do not invent causes. Example:
Upload failed. The file is62MB; the limit is50MB. Compress it or split into parts.
Inline field errors preserve valid input; support routes include safe identifiers,
never credentials. Do not blame users or expose raw exception details as help.

## Empty States
Explain the type of empty state and offer one primary next step. First-use,
filtered-empty, cleared and no-permission need different explanations. Avoid dead ends.

## Loading & Success States
Say what is happening, honest expected duration/progress and cancel where possible.
Never fabricate progress. Confirm the actual completed action and next effect,
not an unverified optimistic success. Routine saves need concise acknowledgement.

## Confirmation Dialogs
Name affected objects/count/scope and consequences; buttons use verbs, not Yes/No.
Confirmation belongs on risky actions; Undo may be better for recoverable actions.
Never claim a recovery window the system does not implement.

## Form Labels & Microcopy
Persistent labels, examples as placeholders, requirements before input, purpose
when not obvious. Help adds information instead of repeating labels; prefer
inline explanations to tooltip-only requirements. Do not block paste.

## Formatting Rules
Use the ellipsis character for loading/follow-ups, appropriate curly quotes,
nonbreaking number/unit pairs, numerals for counts, active and nonblaming language.
Page title reflects current context. Accessible names exist even without visible labels.

## Content & States
Design empty/sparse/dense/loading/error/success and long user content. Skeletons
match final geometry. No dead ends; offer recovery or a meaningful next action.

## Banned Patterns (Dark UX)
No confirmshaming, fake urgency/scarcity, fabricated adoption metrics, difficult
cancellation, prechecked marketing consent or bait-and-switch pricing. Disclose
full totals, billing cadence and commitments before the decision.

## Never
No unexplained jargon, blame, vague errors, gratuitous passive voice, shifting
terminology, repeated filler, placeholder-only labels, error jokes or routine
save celebrations. Do not state data is safe unless that is known.

## Sources
Reference traditions: Nielsen Norman Group web-reading guidance, Mailchimp Content
Style Guide, Shopify Polaris, Atlassian writing guidance, Flesch readability and
Unicode CLDR. They inform judgment; no external linting tool is required or installed.
