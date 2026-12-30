---
name: information-architecture
description: "Plan or review navigation and information architecture with Scrumptious UI. Use when people struggle to find a page, compare records or return to a filtered list. Map routes, labels and search results, then check what happens when users go back."
license: CC0-1.0
---

# Information architecture

Start with a task a person can finish. Decide which things they need together, where each belongs and how they get back. Preserve the terms people already know.

Never use arrow glyphs, chevrons or arrow icons in navigation, breadcrumbs, examples or path descriptions. Name the destination, such as “Back to search results”. Use an ordered list for a route, and identify the current page with `aria-current="page"`. Flag arrows in an audit and remove them in a revision.

## Set scope

Read the latest request, project instructions, existing information architecture, navigation decisions, routes and data definitions. Trace an actual path before proposing a change. Use the owner's latest decision first, then current project rules, then these defaults. Flag unresolved conflicts with the affected task and evidence.

- **Create** a map from real tasks and records. Identify assumptions that need testing.
- **Audit** the requested area. Report the current path, failure, proposed path and evidence. Leave files alone for a review-only request. If you only have a description, give a provisional audit. Separate reported problems from observations and name the evidence needed to verify each fix.
- **Revise** the map and authorized implementation together. Check inbound links, exports, permissions and saved views before moving anything.
- **Verify** the implemented paths against the map. Distinguish observed results from predictions and unanswered questions.

For a local fix, trace affected destinations and neighbors. For a redesign, cover the full inventory. Ask only when missing information would change the structure and the project cannot answer it.

## 1. Inventory the work

1. Identify who does what, how often, where they start, what they compare, what they can change and what counts as done.
2. List routes, alternate entry points, reports, forms, searches, downloads and exports. Include direct links and role-specific access. Record each item's question, source, owner, incoming links and proposed home. Give every current item a destination or an approved reason to retire it.
3. On long pages, record distinct tasks and observe how people move among them. A long record book may support one comparison. Split unrelated reports when doing so improves a named task. Page height alone cannot establish this.

## 2. Model the subject

Use [the inventory and classification guide](references/organization.md) to model entities, relationships, vocabulary, search and lifecycle. For each relevant object, identify its stable ID, distinguishing attributes, relationships, allowed actions, source and lifecycle. Separate a recurring program from each scheduled session and from a person's registration. Mark which ID belongs in a link and which details are private.

Choose the primary way to browse from the task. Preserve alternate routes through links, search or filters. Record the preferred term, real synonyms, misleading near matches and differences across audiences. Test ambiguous labels outside the menu.

## 3. Give destinations a purpose

Write the question someone brings to each destination. Name it for what people expect to find. Identify the first useful information, what must stay together and what can wait. Use a table like this.

| Destination | Task and type | Keep together | Further detail |
| --- | --- | --- | --- |
| Standings | Compare teams · explorer | Every team in scope, wins, losses, games back | Form and qualification |
| Results | Find a game · explorer | Date, opponents, score and status | Game report |
| Score entry | Record a match · instrument | Players, sets, total and save state | Player history |

- Give each record a primary home. Reuse its source when showing a fact elsewhere. Preserve alternative routes to it.
- Keep evidence beside the decision it supports. A home screen can combine standings and leaders when people scan them together. Avoid previews of every destination.
- Put unrelated reports behind stable, named destinations. Keep related report switches in one predictable place. Keep setup and diagnostics out of routine work.
- Use the task to assign each region a type. Instruments support repeated actions. Explorers support browsing and comparison. Dashboards surface change. Transactions lead to completion. Publications support sustained reading. Exhibitions invite discovery. A record may contain several of these.
- Mark what must stay visible, what may move and what may be disclosed on demand in a narrow view. Preserve a way to reach every record and action.

## 4. Specify movement and recovery

1. Keep frequent destinations predictable and directly reachable. Use the shortest clear path that preserves useful groups. Test depth against the task.
2. Define orientation at each entry point, including deep links. Show the current scope, location and route to a parent or related item. Use meaningful addresses for shareable views. Keep private data out of URLs.
3. Specify which state belongs to the URL, history entry, local draft or saved record. Preserve filters, sort, date, selected ID, scroll anchor and focus on Back. Forward restores the view just left. Resize must preserve the work.
4. Keep browsing separate from mutation. Looking up April 1 cannot advance a season. Opening a side task preserves its source. Define cancel, success and interrupted return.
5. Cover relevant empty, partial, loading, failed, complete, stale, archived and unavailable states. Say who can act, what survives and where the person goes next. If the original item disappears, restore the closest permitted context and explain the change without disclosing restricted information.

## 5. Deliver and test

For design or implementation work, update the project's existing map or use `docs/information-architecture.md`. Include tasks, inventory with old and new routes, object and vocabulary decisions, destination table, retrieval paths, lifecycle, states, evidence and unresolved decisions. Keep detailed movement rules in the existing navigation spec or `docs/navigation-behavior.md` when several views share them. Link to one current rule instead of duplicating it. Include one worked path through related views and back.

- Test representative tasks, including a direct link, comparison, interruption, failed lookup and return where applicable. Compare the same starting point, steps, wrong turns and outcome before and after. Verify old links, role access and record counts.
- Use the guide's sorting and tree tests for uncertain groupings. Report untested hypotheses honestly. An agent walkthrough cannot stand in for participants.
- Hand off content priority, required comparisons, state and vocabulary. Interface editing owns grid and density. UX writing owns labels, help and error copy. Reopen the map if a layout hides a required relationship.
