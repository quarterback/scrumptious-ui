# After-action report on responsive layouts and information architecture

Dec. 30, 2026. Branch `responsive-layout-and-ia`, based on `93855ae`. This follows the [first interface skills review](2026-12-30-interface-skills.md).

## Goal

Give an agent enough direction to build a responsive layout without a new grid brief for every screen. Preserve access to records and actions as the available space changes. Keep materials for people separate from the tools agents install.

## What prompted the change

The first interface skill listed five screenshot sizes. It did not require agents to define shared tracks, margins, gutters or what should happen between those sizes.

The [Super Innings design direction](https://github.com/quarterback/hybrid-baseball/blob/cb4f26794371a6ab5b93b0c5cedb34b841096cbc/docs/design-direction.md#L80-L104) specified a 12-column desktop grid and content-sized tables. It also gave different instructions for row lines and heights. A narrower panel can break a table even on a large screen. We used that document as a review case. No game files changed.

## Decisions

- Require a shared responsive grid. Start with the project's system. The supplied CSS uses container width so an open panel can change the column count without a window resize. Tables fit their contents within that space.
- Keep one current source for each design decision. Reconcile conflicting rules in active documents and preserve historical records. Use the existing component gallery where available.
- Map records, names, alternate routes, filters and lifecycle before moving a screen. Replace the two-choice limit with task comparisons. Carry selection, focus and draft state through resizing and return.
- Keep the command-line check optional. It measures document overflow and captures browser exceptions. It cannot decide whether a screen is usable.
- Keep the seven exercises in a standalone HTML file under `starter/`. The skills make no calls to it. Its test runs independently. The suite is now called Scrumptious UI. We updated the three skill descriptions and kept their installation names. The package manifest now uses `scrumptious-ui`. The existing `ux-writing` package remains on npm. No release was published.

## What happened during testing

| Check | Result |
| --- | --- |
| Skill validation | All three skill files passed the format validator. Relative links in the skill files resolved. |
| Independent task walkthrough | A reviewer used the two skills on a fictional library schedule. They separated talks, sessions and bookings, preserved the Wednesday filter and identified a 360px panel that would not fit its roughly 315px allocation. This was a written exercise. No participant study took place. |
| Shared reference | The stylesheet produced the specified columns, margins and gaps at 320, 390, 768, 1024, 1280 and 1440 CSS pixels. The selection and disclosure state survived resizing. Doubling the root text size produced no page overflow at those widths. |
| Browser checker | The reference passed at 22 widths from 320 to 1600, including both sides of an added 680px breakpoint. A separate page that overflowed only at 679px triggered exit code 1 at exactly that width. |
| Separate practice page | The original layout fit at 1044px and overflowed at 1043px. All seven revised examples fit at seven sampled widths. Tests also checked a clipped venue name, filter and focus restoration, and retry after a simulated error. |
| Package contents | The npm dry run included all three skills and the interface assets. It excluded the exercises, tests and reports. |

## What we corrected

The first overflow test used an empty page. The browser reported no overflow. Giving the test visible content made the defect measurable. Some headless runs stalled waiting for animation frames. The checker now waits for font readiness with a time limit and reads the dimensions directly. Applications that load data later still require a separate check after their records arrive.

The first practice page changed its layout inside a resize observer and triggered browser warnings. A CSS container query now handles that change. The review also surfaced a gap in both skills when only a description is available. They now distinguish reported symptoms from observed behavior.

## How to repeat the checks

Run from the repository root with Node, Playwright and Chromium available. Set `CHROMIUM_PATH` to use a system browser. This review used Node 24, Playwright 1.62.1 and headless Chromium 133.

```sh
node tests/layout.cjs
node tests/checker.cjs
node tests/starter.cjs
npm pack --dry-run
```

## Limits and next test

These checks cover the reference and controlled cases in Chromium. They do not establish behavior on physical devices, in other engines or in a production app. The exercise with a clipped name shows why an overflow check alone is insufficient.

For the next evaluation, give two fresh sessions the same existing product task and data, one with the skills and one without. Compare access to every record, visible rows, lost selections, horizontal scrolling and the number of corrections needed. Have a regular user judge whether the revised form still matches how they work.
