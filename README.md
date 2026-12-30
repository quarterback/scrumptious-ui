# ux-writing

Three independent agent skills for organizing screens, editing layouts and writing interface text. Install the ones you need.

| Skill | Use it when | What to expect |
| --- | --- | --- |
| [Information architecture](skills/information-architecture/SKILL.md) | People struggle to find a record or lose their place | A map of records, destinations, retrieval paths and return behavior |
| [Interface editing](skills/interface-editing/SKILL.md) | A layout wastes space, crowds controls or breaks when resized | Shared layout rules, a working web reference and checks of the rendered result |
| [UX writing](skills/ux-writing/SKILL.md) | Someone needs to understand an action, error or next step | Specific interface copy or original text, issue and proposed replacement |

## Install

```sh
npx skills add quarterback/ux-writing --skill information-architecture
npx skills add quarterback/ux-writing --skill interface-editing
npx skills add quarterback/ux-writing --skill ux-writing
```

Append `-g` for a global installation. Each skill includes its own resources. No browser dependency is required to read the instructions.

## Use the skills together

Suppose a statistics page stacks 21 tables. Ask for the reports people compare and how they get back from a player record. Use that map to lay out the reports, then check the wording in place. If a label wraps or important evidence disappears, revisit the layout or the map.

- **Audit** — “Trace the path from standings to a game and back. Identify lost filters, unnecessary steps and destinations that answer the same question. Report findings only.”
- **Revise** — “Fix these two reports with the existing grid. Keep the statistics together, test intermediate widths and show what changed.”
- **Verify** — “Check the results at 320px and 1440px, around each breakpoint and with enlarged text. Show what you could verify and what still needs inspection.”

For a new project, the architecture skill uses `docs/information-architecture.md` and, when needed, `docs/navigation-behavior.md`. Interface editing uses `docs/design-system.md` and a rendered reference. Keep existing project sources authoritative. Audit-only requests do not require new files.

## Check a layout

The [layout guide](skills/interface-editing/references/layout.md) covers shared grid primitives, content widths, conflict resolution and manual checks. Open [the component reference](skills/interface-editing/assets/reference.html) with its adjacent stylesheet to inspect the defaults. The optional checker uses Playwright from the current project and a Chromium browser.

```sh
node skills/interface-editing/scripts/check-layout.cjs http://localhost:3000/results --breaks=680 --out=/tmp/results-review
```

The checker reports page overflow and browser exceptions. A clipped name, a missing action or a broken return path still requires inspection. For repository checks with Playwright installed, run `node tests/layout.cjs` and `node tests/checker.cjs`. Set `CHROMIUM_PATH` to use an existing Chromium executable.

## UX writing

Suppose a form accepts only PDF files. Someone tries to upload a photo and sees “Invalid file.” The skill can suggest a message that explains how to fix the problem, such as “Save your photo as a PDF and upload it again.”

The skill reviews button labels, form instructions, error messages and other text on the screen. For each problem, it shows the original wording, explains what could confuse someone and suggests a replacement.

Three guides inform the writing rules.

- [Material Design 3](https://m3.material.io/foundations/content-design) for clear labels and instructions.
- [Microsoft Style Guide](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/describing-interactions-with-ui) for describing actions such as selecting an option or entering text.
- [Shopify’s microcopy guide](https://www.shopify.com/enterprise/blog/how-to-write-microcopy-that-influences-customers-even-if-they-don-t-read-it) for explaining errors and what happens when someone continues.

For longer documents, use [Prosekeep](https://github.com/quarterback/prosekeep) to apply your house style or [plain-language-default](https://www.npmjs.com/package/plain-language-default) for general writing instructions.

### Copy references

| Component | Job |
| --- | --- |
| [SKILL.md](skills/ux-writing/SKILL.md) | Write new copy or audit existing text in a fixed order. |
| [Microcopy](skills/ux-writing/references/microcopy.md) | Patterns for hesitation points, field clarification, error messages, empty states, commitment transparency, compliance copy and accessibility. |
| [UI verbs](skills/ux-writing/references/ui-verbs.md) | The verb taxonomy for describing UI interactions, with the sequential-step convention. |

### Scope

Once installed, the skill triggers when an agent is asked to write or review interface text. Audit findings come back as string, problem, proposed replacement. Project conventions take precedence where sources differ. A copy review cannot certify accessibility or legal compliance.

## Separate practice material

[Practice editing a screen](https://github.com/quarterback/ux-writing/tree/main/starter) is a standalone browser exercise for people. It lives outside the installed skills and the npm package. Its independent check is `node tests/starter.cjs`.

## License

CC0-1.0. The referenced guides belong to their authors. These modules are independent, condensed interpretations with links to the originals.
