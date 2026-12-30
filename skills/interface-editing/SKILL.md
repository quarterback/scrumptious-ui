---
name: "interface-editing"
description: "Build, audit or fix responsive UI layouts with Scrumptious UI. Use when a page wastes space, tables are hard to compare, controls get cut off or a design breaks between screen sizes. Apply a shared grid and check the rendered result."
license: CC0-1.0
---

# Interface editing

Edit a screen the way a substantive editor edits a draft. Put more useful information on it and make fewer things compete for attention. Work from the rendered screen, because the code doesn't show empty space.

## Never use arrow glyphs

This applies to every screen, component, state, breakpoint and example. Never add an arrow to a link, button, heading, breadcrumb, menu, table header, pagination control or call to action. Do not substitute chevrons, ASCII arrows, HTML entities, emoji, icon fonts, SVG arrows or CSS decorations. This rule also applies when adapting an existing component.

- Name the action or destination. Use “Check dates”, “Back to results”, “Next page” or “Download PDF”.
- Show state in words. Use “Show details” and “Hide details” with `aria-expanded`. Show the sort direction with text and set `aria-sort` on the sorted header.
- In an audit, flag the arrow and propose a label. In a revision, remove it at the source. Preserve the action, focus, keyboard behavior and accessible name. Leave native keyboard controls and user data intact.

## Before you start

Read the latest request, project instructions, design system, existing decisions and current implementation. Read `docs/information-architecture.md` and navigation rules when present. Identify the main task, evidence people compare, primary action if any, and state that must survive resizing. Address unrelated tasks through the screen map before squeezing them together.

- **Create** the shared grid and reference before individual screens. Use representative data, including difficult values. Mark synthetic records.
- **Audit** existing screens against the rules below. Report evidence and fixes without editing files for review-only requests. If you only have a description, give a provisional audit. Separate reported problems from observations and name the evidence needed to verify each fix.
- **Revise** the shared source of a repeated problem and check other screens that inherit it. Keep local changes local.
- **Verify** actual rendered output and behavior. Name any states or environments you could not check.

Use the owner's current instruction first, then active project decisions, then these defaults. Reconcile conflicts before implementing. For example, 30px rows and a 32–38px range cannot both govern the same table. Check scope, approved decisions and the current component. Record one rule and retire the conflicting statement in active docs. Keep historical records intact. If evidence cannot settle a consequential conflict, flag the choice and proceed with independent work. Preserve the project's visual language.

## Step 1: Classify the screen

| Type | Protect | Common mistake |
| --- | --- | --- |
| Instrument | Stable positions, keyboard speed, precision | Actions that draw more attention than the data |
| Explorer | Scanning, comparison, filters, history | Cards where a table belongs |
| Dashboard | Exceptions and changes over time | Summary tiles that repeat the list below |
| Transaction | Completion, clear fields, recovery | One long scrolling form |
| Publication | Reading and hierarchy | App panels around prose |
| Exhibition | Curiosity and composition | A standard grid of thumbnails |

One page can hold more than one type. Classify each region, and don't apply dashboard habits to the rest of the product.

## Step 2: Find the subject's own form

People who know a subject already know how its information looks. Tennis has a box score. Money has a statement. Travel has a timetable. Inspect the existing product and approved examples first. For an unfamiliar form, compare two or three real examples from the field.

Start from that form. A screen can be compact and still fail because it looks like a spreadsheet when readers expected a scoreboard. Leave out keys and markers that anyone who knows the subject doesn't need.

## Step 3: Mark what each element contributes

For existing screens, capture the baseline at 1440 by 900 and at the narrowest supported width. For a new screen, review the proposed elements. For every visible element, write what a person would no longer know or be able to do if it disappeared. Cut it if the answer is nothing.

Cut these unless you can state a specific reason to keep them:

- Labels above headings, and headings that repeat the menu.
- Introductions that explain ordinary functions.
- Large page headers.
- Summary tiles that duplicate content below.
- Cards inside cards, and big containers around small content.
- Lines between sections, and rules under headings.
- Icons, avatars and status dots that repeat the words beside them.
- Numbers on lists that aren't a sequence.
- Facts strung together with dots.
- The same button repeated on every row at full strength.
- Permanent instructions and onboarding.
- Pills, gradients, heavy shadows and uppercase labels used as decoration.

Then check the cut. If someone lost access to information or a function, put it back in a quieter form. For example, a Remove action on ten rows can become plain text or move into the row's own dialog.

## Step 4: Set density by task

These are starting values.

| Element | Instrument, explorer, dashboard | Transaction | Publication, exhibition |
| --- | --- | --- | --- |
| Page margin on desktop | 16 to 32px | 24 to 32px | Set by composition |
| Between related items | 4 to 8px | 8 to 12px | 8 to 16px |
| Between groups | 12 to 20px | 20 to 32px | 24 to 48px |
| Table row on desktop | 28 to 36px | 36 to 44px | 36 to 48px |
| Toolbar | 40 to 48px | 48 to 56px | As needed |
| Body text | 14 to 16px | 16px | 16 to 20px |
| Page heading | 20 to 28px | 24 to 32px | Set by composition |
| Line length | Set by task | 45 to 65 characters | 55 to 75 characters |

Use 12px as a floor for secondary labels and aim for 44px touch targets as a project default. Allow rows to grow for touch, longer translations and enlarged text. Avoid fixed heights that clip content.

## Step 5: Establish the responsive grid

Read [the grid and design system requirements](references/layout.md). For every build or revision, reuse or establish a shared responsive grid before styling the screen. Map all regions to spans, alignment lines, reading order and behavior as space changes. Define what grows, wraps, stacks, moves or scrolls. Apply the same primitives to neighboring screens. A set of desktop and phone screenshots alone does not establish a grid.

Update the existing design system or use `docs/design-system.md`. For web work, maintain a rendered HTML reference using the same components and styles as production. Reuse the project's component gallery if available. If starting from scratch, adapt [grid.css](assets/grid.css) and [reference.html](assets/reference.html). Keep one implementation. Do not add a parallel stylesheet to a working system.

## Step 6: Compose the screen

1. App screens use the full window. Don't center a narrow column in an operational tool.
2. Table columns fit their content. Don't stretch three short columns across the page.
3. Use width that opens up for something useful, such as a second table or more columns. Otherwise leave it at the edge and keep related items close together.
4. Put a line between rows when it helps the eye. Separate groups with space and a heading.
5. Align numbers on the right and use figures of equal width.
6. Put facts about a record in labeled fields.
7. Emphasize at most one primary action per task. Keep the action name stable and explain any blocker next to it.
8. Keep positions still while someone enters data.
9. Open an edit in place or over the page, and return to the same spot.
10. For long operational tables, keep headers in view. Confine necessary horizontal scrolling to a labeled, keyboard-accessible table region. Avoid nested vertical scroll traps.
11. Give each text style a job. Start with seven sizes or fewer and reuse them.
12. Status always has a word. Color alone isn't enough.

Publications and exhibitions follow composition instead of rules 1 to 3. Generous space there can be deliberate. Judge whether it directs attention.

## Step 7: Test the result

Render at 1440, 1280, 1024, 768, 390 and 320 CSS pixels where supported. Inspect intermediate widths, each transition on both sides, resized panels and 200% text. Use the [optional browser check](scripts/check-layout.cjs) as described in the [grid guide](references/layout.md). Inspect screenshots and interact with the result even if the script passes.

Check visible text, accessible labels, icon components and generated content for arrows. Inspect hover, focus, open, active and sorted states. Replace any arrows in the UI before delivery.

Verify no unintended page overflow, clipping or overlap. Confirm labels still identify values, controls remain reachable, reading and focus order make sense and information survives. Open a record, resize with a filter and draft active, return and check selection, focus, draft and scroll anchor. Test loading, empty, long, error and completed states as applicable.

Compare at 1440 by 900 and report relevant changes plus the worst narrow-width result. For new screens report only measured values.

- Rows or records visible without scrolling.
- Distance from the top to the first useful item.
- Page height.
- Number of boxes and dividing lines.
- Number of buttons at primary strength.
- Repeated visible text.

The figures point to places to look. They don't decide the outcome. Don't chase a density score.

Then ask three questions:

1. What does the eye land on first, and is that the reason people came?
2. Would someone who knows the subject recognize this form at once?
3. Is any large area empty without a purpose?

Fix what fails and render again.

## Step 8: Report

Show available before and after views using safe data. Name the tested build, widths, failures, fixes and limits. List what became easier to see, what became easier to do, and what was removed with its reason. Name anything the owner needs to decide.

When the owner rejects a screen, save the picture and the reason in `docs/ui-decisions.md`. Do the same for approvals. Read that file before the next screen.

## Limits

Use one visual design skill alongside this one at most, because several give conflicting instructions. Interface text goes through the project's UI copy checker or editorial skill after the layout settles, and the layout gets another look if the words change length.
