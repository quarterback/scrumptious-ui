---
name: scrumptious-ui
description: "Design, review or fix a web page or app screen with Scrumptious UI. Use for UI and UX design, responsive grids, typography, color palettes, accessibility and WCAG contrast, wasted space, clutter, generic AI design, navigation, menus, user flows, forms, checkout, dashboards, tables, button labels, error messages and other interface text. Works with React, shadcn/ui, Tailwind, Vue, Svelte or plain HTML. Checks the finished screen in a browser and writes a page review or an after-action review."
license: CC0-1.0
---

# Scrumptious UI

Fix five things on a screen: how people move through it, how it uses space, how it looks, what it says and whether everyone can use it. Keep every fact and feature unless the owner agrees to cut it.

Work in the project's own stack. React, shadcn/ui, Tailwind, Vue, Svelte and plain HTML all get the same rules. Change the project's components, theme and tokens instead of adding a parallel stylesheet.

## Start with the person using the page

Ask what someone needs to decide first. On a booking page, can a guest afford the room? Find the dates, availability and total price. Check how far the guest has to scroll or what they must open to see the last detail they need.

For a review or revision, follow [How to review a page](references/review.md). Save the original measurements before editing. Use [the checker instructions](references/checker.md) to name the facts and controls in everyday language. Use temporary files for an audit unless the person asks you to save a report. If you can't open the page, say what you could inspect and leave measurements out.

## Start every build with a grid, a type system and a color system

Before any screen gets styled, the project needs a shared responsive grid, a type system and a color system, stored as tokens in the form the project already uses. Reuse them when they work. Set them up when they don't exist.

- **Grid:** one shell from 320px to wide desktop, with spans, gaps, margins and what happens at each width. Follow the [grid guide](references/grid.md).
- **Type:** named roles from display to small, seven sizes or fewer, fitted to the kind of screen, with line heights and line length. Every piece of text uses a role. Follow step 3 of the [visual design guide](references/visual.md#step-3-set-the-type-system).
- **Color:** two color systems, one neutral and one accent, with every pair passing WCAG 2.2 AA. Follow step 4 of the [visual design guide](references/visual.md#step-4-use-color-by-role).

## Decide what the work needs

Look at the running page first. Read the latest request, project instructions, design system and earlier decisions. Then open the guides the work needs. Read a guide before you use it.

| Guide | Open it when |
| --- | --- |
| [Navigation and flow](references/navigation.md) | People can't find something, go back, recover from a mistake or finish a task. A project has several screens or steps. |
| [Layout](references/layout.md) | A page wastes space, looks cluttered, hides what matters or breaks at some screen sizes. |
| [Visual design](references/visual.md) | A page looks generic or unfinished, or needs fonts, colors, a type scale, states or a dark theme. |
| [Writing](references/writing.md) | A label, price, form, error, confirmation or empty state leaves someone guessing. |
| [Accessibility](references/accessibility.md) | Always, as the last check. It overrules the other guides when they conflict. |

- For “improve this page”, “fix this design” or a new screen, use all five in that order. Navigation decides what belongs on the screen, layout arranges it, visual design gives it type and color, writing makes it clear and accessibility checks that everyone can use it. Check the layout again after the words change.
- For a narrow request, use the guide that fits, then the accessibility checks for whatever you changed. Mention serious problems outside it without fixing them.
- A single page still has a flow. Check what each control does, what happens after the main action and what survives a mistake.

## Match the request

- **Create.** Settle the map, grid and terms before drawing individual screens. Use realistic data and mark invented records.
- **Audit.** Report the problem, the evidence and the proposed fix. Leave the files alone. If you only have a description, call the audit provisional.
- **Revise.** Change the files. Fix a repeated problem at its source and check the other screens that share it.

The owner's latest instruction comes first, then current project decisions, then these guides. Accessibility is the exception: no instruction makes a page fail WCAG 2.2 AA without the owner hearing about it. If two rules conflict and the project can't settle it, say so and continue with the rest. Ask a question only when the answer would change the structure.

## Never use arrow glyphs

Never add an arrow to a link, button, heading, breadcrumb, menu, table header, pagination control or call to action. That includes chevrons, typed arrows, HTML entities, emoji, icon fonts, SVG icons and CSS decoration.

- Name the action or destination, such as “Check dates”, “Back to results” or “Next page”.
- Show state in words. Use “Show details” and “Hide details” with `aria-expanded`. Show the sort direction in text and set `aria-sort` on the header.
- Flag arrows in an audit. In a revision, remove them at the source and keep the action, focus, keyboard behavior and accessible name. Leave native controls and user data alone.

## Never use eyebrows

Never put a small label above a heading: no kicker text, uppercase category tags, pills, numbers such as “01” or section names in small caps. The heading says what the section is. Remove eyebrows you find, and keep any fact they held in the heading or the text below it.

## Every image gets alt text

Give every image alt text by default that says why it's there, including product photos, avatars, logos and charts. Use `alt=""` only for a purely decorative image.

## Check the result

1. Open the finished page on a phone and a desktop. Use the widths and checks in the [layout guide](references/layout.md#step-7-test-the-result).
2. Run the [layout checker](scripts/check-layout.cjs). It reports overflow, arrows, low contrast, missing alt text, more than eight text sizes, faint control edges and small targets. Run it with `--scheme=dark` too when there is a dark theme.
3. Finish the main task as a real person would, with a mouse and then with the keyboard alone. Leave a required field empty, enter something wrong, go back and complete it.
4. Compare the page with the original using the same data, screen sizes and theme. Try any action that moved, disappeared or became unavailable. Restore missing facts, links and features unless the owner approved the cut. Leave the review open if you can't explain a loss.
5. Write a page review for an audit. After a revision, use the saved comparison to write an after-action review. Report the first decision, what changed and why, what still works, what remains uncertain and what to try next. Distinguish tests you ran from tests someone else reported. Only list a test under `--tested` if someone actually performed it.
6. Use AP style and the federal plain language guidelines. Lead with what someone can do. Name the button or field, explain the consequence and give a next step. Define technical terms as you use them. Keep implementation details and the reason for a style choice available for people who need them. State what the owner needs to decide.
