# <img src="assets/scrumptious-ui.png" alt="Scrumptious UI" width="420">

Three free UI design skills for Claude Code, Codex and Cursor.

Use Scrumptious UI to fix layouts that waste space, simplify navigation and write clearer interface copy. Install one skill for a specific problem or combine all three to review a website or app.

| Skill | When to use it | What to check |
| --- | --- | --- |
| [Interface editing](skills/interface-editing/SKILL.md) | A photo pushes the room rate and booking button off the screen. | Can guests see the rate and check dates on a phone and a laptop? |
| [Information architecture](skills/information-architecture/SKILL.md) | A restaurant hides its dinner menu under “Explore” and “Food & drink.” | Can diners open the menu in one click and see when the restaurant serves dinner? |
| [UX writing](skills/ux-writing/SKILL.md) | A plan advertises $12 a month but charges for a year at checkout. | Does the button say “Pay $144 today” when that’s what the customer will pay? |

[Try the three website examples](https://ronbronson.design/scrumptious/) and switch between the original and revised designs. The examples use fictional businesses.

## Install

Run this command in your project directory. Choose the skills and agents you want when prompted.

```sh
npx skills add quarterback/scrumptious-ui
```

To install one skill, run the line for that skill.

```sh
npx skills add quarterback/scrumptious-ui --skill interface-editing
npx skills add quarterback/scrumptious-ui --skill information-architecture
npx skills add quarterback/scrumptious-ui --skill ux-writing
```

Add `-g` to install a skill across projects. If you already use these skills, their individual names haven’t changed.

## Try it on your site

For a layout review, ask your agent to measure the problem before changing the page.

> Review the homepage at 390, 768 and 1440 pixels wide. Tell me how far someone has to scroll to see the room rate and check dates. Show where the layout breaks between those widths. Leave the code alone for now.

For a redesign, give the agent a task that involves all three skills.

> Make it easier to book a room. Put the starting price and the date picker together. Keep room details one click away and preserve the dates when someone returns. Check the button labels against what actually happens. Test the revised page on a phone and desktop and tell me what you could verify.

Use the [information architecture guide](skills/information-architecture/references/organization.md) to review paths, labels, filters and return behavior. The agent should follow your existing design system, navigation rules and editorial standards.

For a new project, the architecture skill uses `docs/information-architecture.md` and, when needed, `docs/navigation-behavior.md`. Interface editing uses `docs/design-system.md` and a rendered reference. Keep existing project sources authoritative. Audit-only requests do not require new files.

## Check a layout

The [layout guide](skills/interface-editing/references/layout.md) covers shared grid primitives, content widths, conflict resolution and manual checks. Open [the component reference](skills/interface-editing/assets/reference.html) with its adjacent stylesheet to inspect the defaults. To run the optional checker from a clone of this repository, install Playwright and Chromium. Substitute your page URL and breakpoints below.

```sh
node skills/interface-editing/scripts/check-layout.cjs http://localhost:3000/rooms --breaks=680 --out=/tmp/rooms-review
```

The checker reports page overflow, browser exceptions and arrow glyphs in rendered UI. Scrumptious UI uses labels such as “Back to results” and “Next page” instead of arrows. A clipped name, a missing action or a broken return path still requires inspection. For repository checks with Playwright installed, run `node tests/layout.cjs` and `node tests/checker.cjs`. Set `CHROMIUM_PATH` to use an existing Chromium executable.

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
| [UI verbs](skills/ux-writing/references/ui-verbs.md) | Verbs and instructions for describing one action at a time. |

### Scope

Once installed, the skill triggers when an agent is asked to write or review interface text. Each finding gives the current wording, the problem and a suggested replacement. Project conventions take precedence where sources differ. A copy review cannot certify accessibility or legal compliance.

## Practice without an agent

[Try seven design exercises](https://ronbronson.design/scrumptious/practice/) or open the [offline starter](starter/) in a browser. The exercises live outside the installed skills and npm package. Run `node tests/starter.cjs` to check them separately.

## Profile starter

[Profile starter](profile-starter/) is a page that looks like a 2005 social network profile. People change its themes and colors, drag its blocks around and add a music player, then see the HTML and CSS they made. It needs no agent.

## License

[CC0-1.0](LICENSE). The referenced guides belong to their authors.
