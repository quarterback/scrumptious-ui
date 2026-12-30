---
name: "interface-editing"
description: "Use when building, reviewing or tightening a screen: set density by screen type, cut elements that waste space and check the rendered result. Use for wasted space, clutter or generic UI."
license: CC0-1.0
---

# Interface editing

Edit a screen the way a substantive editor edits a draft. Put more useful information on it and make fewer things compete for attention. Work from the rendered screen, because the code doesn't show empty space.

## Before you start

1. Read the owner's latest instruction, then the project's design documents and design system. Those override the defaults here.
2. Read `docs/information-architecture.md` if it exists. If a screen answers several unrelated questions, stop and fix the structure first. Spacing can't repair it.
3. Use real data. Sample text hides both crowding and emptiness.
4. Do not add a palette, a font or a visual style the project didn't ask for.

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

People who know a subject already know how its information looks. Tennis has a box score. Money has a statement. Travel has a timetable. Find two or three real examples from the field and note what they have in common.

Start from that form. A screen can be compact and still fail because it looks like a spreadsheet when readers expected a scoreboard. Leave out keys and markers that anyone who knows the subject doesn't need.

## Step 3: Mark what each element contributes

Screenshot the screen at 1440 by 900. For every visible element, write what a person would no longer know or be able to do if it disappeared. Cut it if the answer is nothing.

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

Never set text below 12px. Touch controls need targets of at least 44px, so rows grow on a phone. Respect text enlargement and longer languages.

## Step 5: Lay it out

1. App screens use the full window. Don't center a narrow column in an operational tool.
2. Table columns fit their content. Don't stretch three short columns across the page.
3. Use width that opens up for something useful, such as a second table or more columns. Otherwise leave it at the edge and keep related items close together.
4. Put a line between rows when it helps the eye. Separate groups with space and a heading.
5. Align numbers on the right and use figures of equal width.
6. Put facts about a record in labeled fields.
7. Give each view one primary action. When something blocks it, the button names what is missing.
8. Keep positions still while someone enters data.
9. Open an edit in place or over the page, and return to the same spot.
10. Long tables scroll inside the page with their header row in view.
11. Use a small set of type sizes, seven at most, with each one assigned a job.
12. Status always has a word. Color alone isn't enough.

Publications and exhibitions follow composition instead of rules 1 to 3. Generous space there can be deliberate. Judge whether it directs attention.

## Step 6: Look at the result

Render at 1440, 1280, 1024, 768 and 390 pixels wide and look at each picture. On a phone, reconsider which information belongs together. Shrinking the desktop layout doesn't count.

Report before and after figures at 1440 by 900:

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

## Step 7: Report

Show the before and after pictures. List what became easier to see, what became easier to do, and what was removed with its reason. Name anything the owner needs to decide.

When the owner rejects a screen, save the picture and the reason in `docs/ui-decisions.md`. Do the same for approvals. Read that file before the next screen.

## Limits

Use one visual design skill alongside this one at most, because several give conflicting instructions. Interface text goes through the project's UI copy checker or editorial skill after the layout settles, and the layout gets another look if the words change length.
