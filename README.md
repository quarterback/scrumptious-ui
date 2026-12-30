# <img src="assets/scrumptious-ui.png" alt="Scrumptious UI" width="420">

Scrumptious UI is an open-source UI design skill for AI coding agents. It helps your agent fix layouts that waste space, simplify navigation, give a site its own fonts and colors, write clearer interface copy and meet WCAG 2.2 AA. It works in React, shadcn/ui, Tailwind, Vue, Svelte or plain HTML.

| What it improves | Example | What to check |
| --- | --- | --- |
| [Layout](skills/scrumptious-ui/references/layout.md) | A photo pushes the room rate and booking button off the screen. | Can guests see the rate and check dates on a phone and a laptop? |
| [Navigation](skills/scrumptious-ui/references/navigation.md) | A restaurant hides its dinner menu under “Explore” and “Food & drink.” | Can diners open the menu in one click and see when the restaurant serves dinner? |
| [Visual design](skills/scrumptious-ui/references/visual.md) | A clinic site ships with a purple gradient, Inter and three icon cards. | Does it have its own fonts, a type scale and colors that pass contrast in light and dark themes? |
| [Writing](skills/scrumptious-ui/references/writing.md) | A plan advertises $12 a month but charges for a year at checkout. | Does the button say “Pay $144 today” when that’s what the customer will pay? |
| [Accessibility](skills/scrumptious-ui/references/accessibility.md) | A gray placeholder serves as the only label and the focus outline is gone. | Can someone fill in the form with a keyboard and read every word at 4.5:1? |

[Compare the original and revised coffee shop checkout](https://ronbronson.design/scrumptious/). See how the order summary fits on a phone, when the billing fields appear and how the form explains missing information.

## Install

Run this command in your project directory. Choose your agents when prompted.

```sh
npx scrumptious-ui
```

Add `-g` to use Scrumptious UI across projects.

Then ask for it by name.

> Use Scrumptious UI to improve this page. Keep all the facts and features.

## Compatibility

Scrumptious UI works with any coding agent that supports the [Agent Skills format](https://agentskills.io/specification). Examples include Claude Code, Codex and Cursor.

If the installer doesn’t list your agent, copy the [skills/scrumptious-ui/](skills/scrumptious-ui/) folder into your agent’s skills directory. Keep the folder intact so the guides and tools stay with the `SKILL.md` file.

If your agent can read project files, you can also copy that folder into your project and point the agent to it.

> Read `skills/scrumptious-ui/SKILL.md` and use it to review the checkout form. For each error message, show the current wording, explain what the customer needs to know and suggest a replacement.

## Try it on your site

For a layout review, ask your agent to measure the problem before changing the page.

> Review the homepage at 390, 768 and 1440 pixels wide. Tell me how far someone has to scroll to see the room rate and check dates. Show where the layout breaks between those widths. Leave the code alone for now.

For a redesign, describe the task someone needs to complete.

> Use Scrumptious UI to make it easier to book a room. Put the starting price and the date picker together. Keep room details one click away and preserve the dates when someone returns. Check the button labels against what actually happens. Test the revised page on a phone and desktop and tell me what you could verify.

Use the [navigation guide](skills/scrumptious-ui/references/navigation.md) to review paths, labels, filters and return behavior. The agent should follow your existing design system, navigation rules and editorial standards.

For a new project, Scrumptious UI uses `docs/information-architecture.md` and, when needed, `docs/navigation-behavior.md`. Layout work uses `docs/design-system.md` and a rendered reference. Keep existing project sources authoritative. Audit-only requests do not require new files.

## Pick fonts and colors

Agents tend to reach for the same cream backgrounds, purple gradients and Inter. Scrumptious UI picks from a generator instead. Run it from your project folder. This example uses the Claude Code skills folder. Other agents keep skills in their own folder.

```sh
node .claude/skills/scrumptious-ui/scripts/style.cjs
```

It seeds itself from the project name, so a project always gets the same three options. Each option takes one neutral and one accent scale from a published color system (Radix Colors, IBM Carbon or Open Color), with light and dark themes. It adds a font pairing from more than 80 free fonts on Fontshare and Fontsource and a seven size type scale fitted to the kind of screen. Every text color passes WCAG 2.2 AA, and the report shows each ratio. Pass `--brand=#RRGGBB` to keep an existing brand color. Print one option for your stack with `--option=2` and `--format=css`, `shadcn`, `tailwind` or `tokens`. Your agent chooses the option that suits the project, or asks you.

## Check a layout

The [grid guide](skills/scrumptious-ui/references/grid.md) covers shared grid primitives, content widths, conflict resolution and manual checks. Open [the component reference](skills/scrumptious-ui/assets/reference.html) with its adjacent stylesheet to inspect the defaults. To run the optional checker from a clone of this repository, install Playwright and Chromium. Substitute your page URL and breakpoints below.

```sh
node skills/scrumptious-ui/scripts/check-layout.cjs http://localhost:3000/rooms --breaks=680 --out=/tmp/rooms-review
```

The checker reports page overflow, browser exceptions, arrow glyphs, text below its WCAG contrast ratio, images without alt text, pages with more than eight text sizes, faint form control edges and click targets under 24 pixels. Add `--scheme=dark` to check a dark theme. Scrumptious UI uses labels such as “Back to results” and “Next page” instead of arrows. A clipped name, a missing action or a broken return path still requires inspection. For repository checks with Playwright installed, run `node tests/layout.cjs` and `node tests/checker.cjs`. Run `node tests/style.cjs` to check the generator. Set `CHROMIUM_PATH` to use an existing Chromium executable.

## UX writing

Suppose a form accepts only PDF files. Someone tries to upload a photo and sees “Invalid file.” The skill can suggest a message that explains how to fix the problem, such as “Save your photo as a PDF and upload it again.”

Scrumptious UI reviews button labels, form instructions, error messages and other text on the screen. For each problem, it shows the original wording, explains what could confuse someone and suggests a replacement.

These guides inform the writing rules.

- [Material Design 3](https://m3.material.io/foundations/content-design) for clear labels and instructions.
- [Microsoft Style Guide](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/describing-interactions-with-ui) for describing actions such as selecting an option or entering text.
- [Shopify’s microcopy guide](https://www.shopify.com/enterprise/blog/how-to-write-microcopy-that-influences-customers-even-if-they-don-t-read-it) for explaining errors and what happens when someone continues.
- [18F Content Guide](https://guides.18f.org/content-guide/) and the [federal plain language guidelines](https://www.plainlanguage.gov/guidelines/) for plain words and sentence case.
- [Nielsen Norman Group on microcopy](https://www.nngroup.com/articles/3-is-of-microcopy/) for what each short string is for.

For longer documents, use [Prosekeep](https://github.com/quarterback/prosekeep) to apply your house style or [plain-language-default](https://www.npmjs.com/package/plain-language-default) for general writing instructions.

### Copy references

| Component | Job |
| --- | --- |
| [Writing](skills/scrumptious-ui/references/writing.md) | Write new copy or audit existing text in a fixed order. |
| [Microcopy](skills/scrumptious-ui/references/microcopy.md) | Patterns for hesitation points, field clarification, error messages, empty states, commitment transparency, compliance copy and accessibility. |
| [UI verbs](skills/scrumptious-ui/references/ui-verbs.md) | Verbs and instructions for describing one action at a time. |

### Scope

Each finding gives the current wording, the problem and a suggested replacement. Project conventions take precedence where sources differ. A copy review cannot certify legal compliance, and an automated check cannot certify accessibility on its own.

## Practice without an agent

[Try seven design exercises](https://ronbronson.design/scrumptious/practice/) or open the [offline starter](starter/) in a browser. The exercises live outside the npm package. Run `node tests/starter.cjs` to check them separately.

## Profile starter

[Profile starter](profile-starter/) is a page that looks like a 2005 social network profile. People change its themes and colors, drag its blocks around and add a music player, then see the HTML and CSS they made. It needs no agent.

## License

[CC0-1.0](LICENSE). The referenced guides belong to their authors.
