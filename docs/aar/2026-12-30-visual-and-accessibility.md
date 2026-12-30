# After action record: visual design and accessibility

## Intent

Make Scrumptious UI improve how a page looks, not only its structure and words, without falling into the colors and fonts agents always choose. Make WCAG 2.2 AA the check every other part has to pass, and make a responsive grid and a type system standard for every build.

## What happened

- The skill now covers five parts: navigation and flow, layout, visual design, writing and accessibility. It is still one skill with one name and one install command.
- `SKILL.md` requires a shared responsive grid and a type system before any screen gets styled, in whatever form the project already uses. It names React, shadcn/ui, Tailwind, Vue, Svelte and plain HTML, and tells the agent to change the project's own theme and tokens.
- New `references/visual.md` decides whether to refine an existing brand or generate a new look. A library's default theme counts as no visual system. It sets the type roles, the color roles, component finish and a list of generic AI patterns to remove unless the owner asks for them.
- New `references/accessibility.md` lists the WCAG 2.2 AA checks with their success criteria and a manual test routine. It overrules the other guides.
- New `scripts/style.cjs` generates three options per project. The seed is the project name from `package.json` or the folder name, so a project always gets the same options and an agent can't reroll toward its favorites. Each option has light and dark palettes built from contrast targets in OKLCH, a font pairing and a seven size fluid type scale. It rejects purple primaries, cream grounds and colors close to common defaults such as Tailwind indigo and slate. `--allow=purple` or `--allow=cream` lifts a ban when the owner asks. Output formats are a report, plain CSS, shadcn/ui variables, a Tailwind CSS v4 theme and design tokens in the 2025.10 format.
- A follow-up fix keeps the two accent colors at least 40 degrees apart on the color wheel. The first version let them land on the same hue when a banned purple moved, and could leave the second accent undefined. The test now checks the gap.
- New `assets/fonts.json` lists 85 free fonts from Fontshare and Fontsource with verified weight ranges, plus fonts to avoid.
- `scripts/check-layout.cjs` now measures rendered text contrast, form control edges and target sizes, and accepts `--scheme=dark`. Low contrast fails the run. Control edges and small targets are reported for review, since WCAG allows exceptions the script can't judge.
- `references/writing.md` adds rules from the 18F Content Guide, the federal plain language guidelines, Nielsen Norman Group and the Microsoft Writing Style Guide.
- The component reference page shows the type roles.

## Checks

- Fontshare slugs were confirmed against its CSS service. Fontsource package names, family names and weights were read from the published packages.
- `tests/style.cjs` builds 120 options and confirms every text pair passes, no option uses a purple primary or cream ground, no banned font appears, the scale has seven sizes or fewer and every format parses.
- The Tailwind and shadcn/ui outputs compiled with Tailwind CSS v4 and produced working utilities such as `bg-primary`, `text-h1` and `font-display`.
- Three generated options applied to a sample checkout passed the checker in light and dark schemes at every width.
- `tests/checker.cjs` covers low contrast, text over a dark panel, a faint input edge, a small button, an exempt inline link and a dark scheme. The reference page passes all 22 widths. `tests/layout.cjs` passes.
- Every relative link and heading anchor in the skill and README resolves.

## Still to do

- Publish 0.3.0 to npm.
- Run the coffee checkout case again with this version to show a visual change next to the structural ones.
- The case study page on ronbronson.design still lists three parts.
