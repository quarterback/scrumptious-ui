# After action record: real color systems, fitted type and two new rules

## Intent

Make generated palettes calmer and dependable by building them from published color systems, keep type in proportion to the screen, and make two rules explicit: no eyebrow labels and alt text on every image.

## What happened

- The generator no longer invents colors. Each option takes one neutral scale and one accent scale from a published system: Radix Colors 3.0.0 (MIT), IBM Carbon colors 11.64.0 (Apache 2.0) or Open Color 1.9.1 (MIT). The scales live in `assets/colors.json`, rebuilt from the npm packages by `tools/build-colors.cjs`. The three options use the three systems.
- A palette uses two color scales at most. The second accent is gone, and the secondary button uses the neutral scale. Each system's red, green and amber or yellow scales appear only in status roles. Radix pairs follow Radix's recommended neutral and accent combinations.
- Roles are picked from the scale steps by contrast. Buttons must reach 3:1 against the page as well as 4.5:1 for their text, and body text 7:1. Purple accents and cream grounds stay banned unless the owner lifts the ban. The tinted and saturated "field" backgrounds are gone.
- `--brand=#RRGGBB` keeps an existing brand color by choosing the closest accent scale in each system.
- The type scale now fits the kind of screen through `--scale=app`, `site` (default) or `editorial`, with lower caps on the largest sizes. The old scale let section headings reach 3.25rem.
- The checker now fails a page with an image that has no alt attribute, or with more than eight text sizes in the page itself. It also lists headings that wrap past three lines.
- `SKILL.md` adds a color system to the grid and type system every build starts with, and adds two rules: never use eyebrow labels, and give every image alt text by default. The visual design and accessibility guides match.

## Checks

- `tests/style.cjs` builds 120 options and confirms every pair passes, every non-status role comes from the option's two scales, the three systems all appear, and a pink brand color selects a pink, crimson, magenta or ruby scale.
- `tests/checker.cjs` covers a missing alt attribute and a page with ten text sizes. The reference page still passes all 22 widths. `tests/layout.cjs` passes.
- Every relative link and anchor resolves.

## Still to do

- Publish the next npm release.
