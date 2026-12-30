# Writing

Write the smallest copy that resolves what the user is wondering at that exact point in the flow. Interface copy is functional text, not brand prose: every string answers a question, prevents a mistake, or names an action.

For prose-level style (voice, plain language, house mechanics, evidence), defer to the project's own editorial system. This guide covers functional interface strings only.

Check the rendered label as well as the source string, since a component or stylesheet can add a symbol.

## Load the context before writing

1. Identify the element type (button, label, error, empty state, form hint, CTA, tooltip, confirmation) and where it sits in the flow.
2. Identify what the user is trying to do at that point and what might stop them: cost, commitment, ambiguity, fear of losing work.
3. Read the neighboring strings. Copy that looks fine in isolation often duplicates or contradicts its neighbors.

## Follow the public standards

These rules come from the 18F Content Guide, the federal plain language guidelines, Nielsen Norman Group and the Microsoft Writing Style Guide. Apply them unless the project's house style says otherwise.

- Use sentence case for headings, buttons, labels and menus.
- Name buttons for what happens: “Pay $24”, “Save changes”, “Send invite”. A button label should finish the sentence “I want to…”. Avoid “Submit”, “OK” and “Click here”.
- Give each line one job. A label names the field, a hint explains the format, an error explains the problem.
- Keep labels visible. Placeholder text disappears when someone types, so it can't be the label.
- Use familiar words, active voice, present tense and the second person. Put the most important information first.
- Know what each piece of microcopy is for. Nielsen Norman Group describes three purposes: it informs, it influences a decision or it supports an interaction. Write it to be clear first, concise second, with character where it fits.
- Write numbers as numerals and spell out what abbreviations mean the first time.

## Writing new copy

1. Draft the smallest string that resolves the user's question. Fewer than three sentences for any single element; one line for buttons and labels.
2. Apply the element-specific patterns in [the microcopy guide](microcopy.md): hesitation points, field clarification, error structure, commitment transparency, compliance placement, accessibility.
3. If the copy describes an interaction with the UI (procedures, help text, onboarding), apply the verb taxonomy in [the UI verbs guide](ui-verbs.md): use a precise verb for each action and write sequential steps in words.
4. Read the finished strings in place, in the order the user encounters them.

## Auditing existing copy

For each string or screen, check in order:

1. **Verb accuracy:** does the verb match the actual interaction? See [the UI verbs guide](ui-verbs.md).
2. **Anticipation:** is there a hesitation at this point that no copy answers?
3. **Error handling:** does each error acknowledge, explain, and instruct? Is validation inline and live, and does the message clear once fixed?
4. **Accessibility:** screen-reader-friendly phrasing, hints tied to their fields, no reliance on color or position alone.
5. **Mechanics:** plain language, present tense, active voice, numerals, no jargon. Defer to the project's house style where one exists.

Report findings as: string, problem, proposed replacement. In an audit, leave the text alone. In a revision, make the changes.

## Sources

The reference modules are independent, condensed interpretations with links to their sources:

- [Material Design 3 content design](https://m3.material.io/foundations/content-design)
- [Microsoft Style Guide: describing interactions with the UI](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/describing-interactions-with-ui)
- [Shopify: writing microcopy for ecommerce UX](https://www.shopify.com/enterprise/blog/how-to-write-microcopy-that-influences-customers-even-if-they-don-t-read-it)
- [18F Content Guide](https://guides.18f.org/content-guide/)
- [Federal plain language guidelines](https://www.plainlanguage.gov/guidelines/)
- [Nielsen Norman Group: the 3 I's of microcopy](https://www.nngroup.com/articles/3-is-of-microcopy/) and [the 3 C's of informational microcopy](https://www.nngroup.com/articles/3-cs-microcopy/)
- [Microsoft Writing Style Guide](https://learn.microsoft.com/en-us/style-guide/welcome/)

Apply the project's own conventions where these sources differ. This guide does not certify accessibility or legal compliance.
