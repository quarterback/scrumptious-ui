---
name: "information-architecture"
description: "Use before designing or restructuring an app, tool or site: decide what screens exist, what each one owns, how people move between them and what state survives. Not for visual styling."
license: CC0-1.0
---

# Information architecture

Decide where information belongs before anyone draws a screen. A page that is 13,000 pixels tall can't be fixed with tighter rows. It holds the content of several pages, and the fix is to give each one a home.

This skill produces one file, `docs/information-architecture.md`. Screen design starts from that file. Leave fonts, colors, spacing and components out of it.

## Step 1: Learn the use

Read the product, its routes, its data and any existing design documents. Answer these from what you find. Ask the owner only when the answer would change the structure and the material doesn't settle it.

- Who uses this, and how often?
- What do they need to see first?
- What do they compare side by side?
- What do they act on?
- What can wait behind a deliberate click?
- Where should they be after they finish?

## Step 2: Inventory what exists

List every current screen, route, report, form and export. Record its height at 1440 by 900 and the number of separate questions it answers. Mark the screens that answer more than one, and the information that appears in more than one place.

Nothing gets dropped silently. Every item on the list needs a place in the new structure or a stated reason for removal that the owner approves.

## Step 3: Give each screen one owner question

Write each destination as the question a person brings to it.

| Destination | The person comes here to | Shows first | Further detail |
| --- | --- | --- | --- |
| Standings | Understand a race | Current records | Form, qualification |
| Results | Find a game by date | One day of games | Each game's report |

Rules:

1. Each screen holds only the information for its own question.
2. Each record has one primary home. Other screens link to it.
3. Show one report at a time within a section. Related reports share a switch that stays in the same position.
4. The first screen answers the most common question. It is not a sample of every other screen.
5. Keep frequently compared information on the same screen, even when that makes the screen denser.
6. Separate reading from editing. Forms stay closed on pages people mainly read.
7. Settings, setup and diagnostics stay out of the reading path.
8. Use names people already use for these things. Name a section for its contents.

## Step 4: Type each screen

The type tells the designer how to lay it out. A product usually contains several.

| Type | People come to | Examples |
| --- | --- | --- |
| Instrument | Repeat a precise action | Score entry, a console |
| Explorer | Browse, filter, compare, look back | Directory, stats table, history |
| Dashboard | Notice changes and exceptions | Work queue, monitoring |
| Transaction | Finish one task | Sign up, claim, checkout |
| Publication | Read | Article, guide, report |
| Exhibition | Explore at their own pace | Portfolio, visual essay |

A single record page, such as a player or a case, is an explorer.

## Step 5: Define movement

1. Frequent destinations have permanent positions. Nobody passes through a dashboard to reach them.
2. Any screen is reachable in two choices from the menu, apart from single records.
3. Back returns to the actual previous screen with its filters, sort, selection, date and scroll position.
4. Opening a record never changes the data or the state of the thing being studied. Looking at a past date does not move the current date.
5. Views worth returning to have their own address.
6. A side task, such as placing an order while reading a report, opens over the current page and closes back to it.
7. People never have to remember something from a previous screen that the product could keep.
8. When a saved place no longer exists, go to the nearest valid one and say what changed.

## Step 6: Cover every state

For each destination, say what appears when it is new and empty, partly complete, loading, failed, finished and out of season or out of date. State how someone enters, gets interrupted, recovers and leaves.

## Step 7: Write the file

`docs/information-architecture.md` contains:

1. The people and their main tasks, in a few sentences.
2. The destination table with each screen's question, type, first view and further detail.
3. The map from every existing route to its owner.
4. The movement rules, including what each screen remembers.
5. The states for each destination.
6. One worked example that follows a person through three or more screens and back.
7. Open questions for the owner.

## Check it

- Pick five real tasks. Count the steps for each in the old structure and in the new one.
- Confirm that every route in the inventory has an owner.
- Read the destination names alone. A stranger should be able to guess what each contains.
- Look for two screens that answer the same question. Merge them or separate their questions.

## Handoff

Screen layout, density and visual hierarchy belong to the interface skill. Labels, help text and errors belong to the editorial skills. If a screen can't be made to work during design, return here and change the structure.

The owner's latest instruction overrides this file. The project's own documents come next, and these defaults come last.
