---
name: ux-writing
description: UX writing and content design for product interfaces. Use when writing, editing, or auditing interface text such as buttons, labels, error messages, empty states, onboarding, forms, calls to action, tooltips and other microcopy, or when writing procedural and help content that describes interactions with a UI. Applies Material Design content principles, the Microsoft Style Guide verb taxonomy for UI interactions, and source-linked microcopy patterns.
license: CC0-1.0
metadata:
  author: Vloora
  version: "0.1.0"
---

# UX Writing: interface copy that does its job

Write the smallest copy that resolves what the user is wondering at that exact point in the flow. Interface copy is functional text, not brand prose: every string answers a question, prevents a mistake, or names an action.

For prose-level style (voice, plain language, house mechanics, evidence), defer to the project's own editorial system. This skill governs functional interface strings only.

## Load the context before writing

1. Identify the element type (button, label, error, empty state, form hint, CTA, tooltip, confirmation) and where it sits in the flow.
2. Identify what the user is trying to do at that point and what might stop them: cost, commitment, ambiguity, fear of losing work.
3. Read the neighboring strings. Copy that looks fine in isolation often duplicates or contradicts its neighbors.

## Writing new copy

1. Draft the smallest string that resolves the user's question. Fewer than three sentences for any single element; one line for buttons and labels.
2. Apply the element-specific patterns in [references/microcopy.md](references/microcopy.md): hesitation points, field clarification, error structure, commitment transparency, compliance placement, accessibility.
3. If the copy describes an interaction with the UI (procedures, help text, onboarding), apply the verb taxonomy in [references/ui-verbs.md](references/ui-verbs.md): select vs. choose vs. enter vs. turn on/off, and the `>` path convention.
4. Read the finished strings in place, in the order the user encounters them.

## Auditing existing copy

For each string or screen, check in order:

1. **Verb accuracy:** does the verb match the actual interaction? See [references/ui-verbs.md](references/ui-verbs.md).
2. **Anticipation:** is there a hesitation at this point that no copy answers?
3. **Error handling:** does each error acknowledge, explain, and instruct? Is validation inline and live, and does the message clear once fixed?
4. **Accessibility:** screen-reader-friendly phrasing, hints tied to their fields, no reliance on color or position alone.
5. **Mechanics:** plain language, present tense, active voice, numerals, no jargon. Defer to the project's house style where one exists.

Report findings as: string, problem, proposed replacement. Do not rewrite an entire surface unless asked.

## Sources

The reference modules are independent, condensed interpretations with links to their sources:

- [Material Design 3 content design](https://m3.material.io/foundations/content-design)
- [Microsoft Style Guide: describing interactions with the UI](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/describing-interactions-with-ui)
- [Shopify: writing microcopy for ecommerce UX](https://www.shopify.com/enterprise/blog/how-to-write-microcopy-that-influences-customers-even-if-they-don-t-read-it)

Apply the project's own conventions where these sources differ. This skill does not certify accessibility or legal compliance.
