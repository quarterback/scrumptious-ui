---
name: scrumptious-ui
description: "Design, review or fix a web page or app screen with Scrumptious UI. Use for UI and UX design, responsive layout, wasted space, clutter, generic AI design, navigation, menus, user flows, forms, checkout, dashboards, tables, button labels, error messages and other interface text. Checks the finished screen in a browser."
license: CC0-1.0
---

# Scrumptious UI

Fix three things on a screen: how people move through it, how it uses space and what it says. Keep every fact and feature unless the owner agrees to cut it.

## Decide what the work needs

Look at the running page first. Read the latest request, project instructions, design system and earlier decisions. Then open the guides the work needs. Read a guide before you use it.

| Guide | Open it when |
| --- | --- |
| [Navigation and flow](references/navigation.md) | People can't find something, go back, recover from a mistake or finish a task. A project has several screens or steps. |
| [Layout](references/layout.md) | A page wastes space, looks cluttered or generic, hides what matters or breaks at some screen sizes. |
| [Writing](references/writing.md) | A label, price, form, error, confirmation or empty state leaves someone guessing. |

- For “improve this page”, “fix this design” or a new screen, use all three in that order. Navigation decides what belongs on the screen, layout arranges it and writing makes it clear. Check the layout again after the words change.
- For a narrow request, use the guide that fits. Mention serious problems outside it without fixing them.
- A single page still has a flow. Check what each control does, what happens after the main action and what survives a mistake.

## Match the request

- **Create.** Settle the map, grid and terms before drawing individual screens. Use realistic data and mark invented records.
- **Audit.** Report the problem, the evidence and the proposed fix. Leave the files alone. If you only have a description, call the audit provisional.
- **Revise.** Change the files. Fix a repeated problem at its source and check the other screens that share it.

The owner's latest instruction comes first, then current project decisions, then these guides. If two rules conflict and the project can't settle it, say so and continue with the rest. Ask a question only when the answer would change the structure.

## Never use arrow glyphs

Never add an arrow to a link, button, heading, breadcrumb, menu, table header, pagination control or call to action. That includes chevrons, typed arrows, HTML entities, emoji, icon fonts, SVG icons and CSS decoration.

- Name the action or destination, such as “Check dates”, “Back to results” or “Next page”.
- Show state in words. Use “Show details” and “Hide details” with `aria-expanded`. Show the sort direction in text and set `aria-sort` on the header.
- Flag arrows in an audit. In a revision, remove them at the source and keep the action, focus, keyboard behavior and accessible name. Leave native controls and user data alone.

## Check the result

1. Open the finished page on a phone and a desktop. Use the widths and checks in the [layout guide](references/layout.md#step-7-test-the-result).
2. Finish the main task as a real person would. Leave a required field empty, enter something wrong, go back and complete it.
3. Compare the page with the original. List any fact, link or feature that disappeared, and put it back unless the owner approved the cut.
4. Report what changed, what you measured, what you couldn't check and what the owner needs to decide.
