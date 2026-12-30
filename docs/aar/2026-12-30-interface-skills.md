# AAR: Information architecture and interface editing skills

Dec. 30, 2026. Pull request 1, merged to `main` as `5106af2`.

## Goal

Write agent skills that make opinionated decisions about screens, with wasted space as the first problem to fix. Publish them where anyone can read and install them.

## Why

Many interface skills list surface habits to avoid, such as gradients and nested cards. That leaves two larger problems alone. A layout can stretch a small amount of information across a wide page, and a single page can hold the content of several.

## What was reviewed

- **Interface skills by others:** Emil Kowalski's skills cover motion and interaction feel, with little on density. AntiSlopUI has dashboard rules, and it defaults to 52px table rows and padded cards. Search results for Impeccable and GridProof were read, but their code was not.
- **Editorial tools in related repositories:** `ui-copy-check` classifies each string before it applies a rule. Red Pen Editor asks what each passage contributes before it cuts one.
- **Super Innings:** the design direction, information architecture and navigation documents in `hybrid-baseball`. They record a Leaders page 13,169 pixels tall with 21 groups of tables.
- **Oregon Matchbook:** the design system and AAR in `or-tennis-data`. They record a compact ledger layout that was rejected because it lost the box score form coaches recognize.
- **A separate written proposal** for an interface skill. It supplied the six screen types, many of the density values and the five screen widths.

## What changed

- Added `skills/information-architecture`. It produces a screen map before design starts.
- Added `skills/interface-editing`. It classifies the screen, sets density, cuts elements that add nothing and checks the rendered page.
- Added a README section with an example, the order of use and install commands.

`skills/ux-writing` and `package.json` did not change.

## Decisions

- **Two skills.** A page with too many reports needs new structure, and tighter rows can't supply it. The interface skill tells the agent to stop and return to the structure when it finds one.
- **One decision per skill.** Each passes its result to the next, which reduces conflicting instructions when an agent loads more than one.
- **Form before density.** The agent starts from a form that people in the field already know. The rejected Matchbook ledger is the reason.
- **Density values are starting points.** A project's own design system overrides them.
- **No checker yet.** Automated measurement waits until the written skills improve real screens.
- **This repository.** It already holds an installable skill for the words on a screen. The new skills use its CC0 license.

## What went well

- Existing project documents supplied detailed navigation rules and real failures, so few rules had to be invented.
- The skills follow the same pattern as the editorial tools: classify, judge, change, check.

## What could have gone better

- The first drafts were saved only as personal skills, where nobody else could read them. A repository should have been part of the plan from the start.
- A new repository could not be created from the working session, so the choice of home was partly practical.
- The pull request merged with a shorter version of this record. The full version was added to `main` right after.
- Rejected designs were well documented and approved ones were not. The skills know more about what to avoid than what to aim for.

## Checks

- Both files have a name, description and license in their frontmatter.
- Both install commands in the README ran successfully against `main`.
- Neither skill has been used on a project.

## Next

1. Give an agent the original brief for the Super Innings Leaders page and both skills, without later corrections. Record which mistakes return.
2. Repeat with a Matchbook entry screen.
3. Add rejected and approved screens as examples.
4. Update the package description and version before the next npm release.
