# AAR: Information architecture and interface editing skills

Dec. 30, 2026. Branch `interface-skills`.

## Why

Existing interface skills catch surface habits such as gradients and nested cards. They leave wasted space and oversized pages alone. Some of that comes from layout, and some comes from one page holding the content of several. Those need separate decisions, so there are two skills.

## What changed

- Added `skills/information-architecture`. It produces a screen map before design starts.
- Added `skills/interface-editing`. It sets density by screen type, cuts elements that add nothing and checks the rendered page.
- Added a README section with an example and install commands.

`skills/ux-writing` and `package.json` did not change.

## Decisions

- Each skill owns one decision and passes its result on, which avoids conflicting instructions when an agent loads more than one.
- Density numbers are starting values. A project's own design system overrides them.
- There is no automated checker yet. The written skills come first.

## Still open

- Neither skill has been tested. Compare an agent's work on a real screen with and without them.
- Add rejected and approved screens as examples.
- The package description and version need an update before the next npm release.
