# Inventory and classification

Use the relevant fields below. Replace examples with the project's actual records and terms.

## Inventory and object model

| Current entry | Task and audience | Source and owner | Proposed home | Migration check |
| --- | --- | --- | --- | --- |
| /classes?day=sat | Find Saturday lessons, resident | Schedule, program coordinator | /sessions?day=sat | Old link restores Saturday and the same public sessions |
| /me/bookings | Change enrollment, participant | Registration service, registrar | My registrations | Signed-in owner alone can change the booking |

| Object and stable key | Distinguishing facts | Relationship | Allowed changes |
| --- | --- | --- | --- |
| Program ID | Name, eligibility | One program has many sessions | Coordinator publishes or retires |
| Session ID | Date, venue, places | Belongs to a program, has many registrations | Coordinator reschedules or cancels |
| Registration ID | Participant, status | One person in one session | Participant cancels their own registration under the policy |

Record optional and many-to-many relationships, dependencies, authoritative sources and the effect of a change. Canceling a session may affect several registrations. Retiring a program should preserve permitted historical records. Verify these rules against the product before encoding them.

## Choose an organizing principle

| People know | Primary arrangement | Alternate entry |
| --- | --- | --- |
| A specific name | Alphabetical index or search | Aliases and spelling variants |
| A date | Chronological list | Calendar, previous and next |
| A broader subject | Hierarchy with named parents | Related subjects and cross-links |
| A goal | Task or action | The affected record |
| Several independent constraints | Filterable collection | Saved or shareable query where safe |

Treat independent attributes as facets, meaning filters that can combine. A Saturday swim session can appear under both swimming and Saturday without a second copy. State how choices combine within and across filters. Show scope, active choices, counts and a way to undo one filter or reset all. Keep queries across detail views. Explain empty results and offer one reversible next step.

Map each preferred name to accepted search terms, exclusions and the evidence for the choice. Example: “swim lessons” may also match “swimming classes.” Keep “open swim” separate if it has no instruction. Check exact IDs, abbreviations, punctuation, misspellings, ambiguous matches and zero results. Specify index fields, ranking priorities, freshness and access rules. Never expose restricted titles or counts through suggestions.

## Lifecycle and wayfinding

For each state, identify who creates, reviews, publishes, updates, expires and archives the item. State the trigger, visibility, next action, search inclusion, retention rule and behavior of old links. Use existing policy. Flag missing policy rather than inventing dates. For a rescheduled session, show the new date at its original address and preserve the path back to the filtered schedule.

Check each deep link from an unfamiliar starting point. Can someone identify the section, current record, active scope, nearest useful parent and next step? A parent link goes up the hierarchy. Back restores the actual entry path.

## Evaluate disputed choices

- **Card sort.** Give representative people a manageable set of real item names without menu headings. Ask them to group and name the piles. Record repeated pairings, alternate names and disagreements across roles. Try fixed groups later to test ambiguous items.
- **Tree test.** Present a text-only hierarchy. Ask participants to find a place to change a Saturday lesson without using the destination label in the prompt. Record first choice, route, backtracks, endpoint and whether they reached it directly. Repeat with comparable tasks on the revision.
- **Task check.** Start from search, a bookmark and the main menu. Compare two sessions, open one, cancel a side task and return. Check scope, selection, focus, results and unintended writes. Record task, role, build, observed path, outcome and remaining risk. Separate participant evidence from scripted checks.
