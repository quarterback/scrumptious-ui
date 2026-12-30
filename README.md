# <img src="assets/scrumptious-ui.png" alt="Scrumptious UI" width="420">

Scrumptious UI is an open-source UI design skill for AI coding agents. It helps your agent fix layouts that waste space, simplify navigation and write clearer interface copy.

| What it improves | Example | What to check |
| --- | --- | --- |
| [Layout](skills/interface-editing/SKILL.md) | A photo pushes the room rate and booking button off the screen. | Can guests see the rate and check dates on a phone and a laptop? |
| [Navigation](skills/information-architecture/SKILL.md) | A restaurant hides its dinner menu under “Explore” and “Food & drink.” | Can diners open the menu in one click and see when the restaurant serves dinner? |
| [UX writing](skills/ux-writing/SKILL.md) | A plan advertises $12 a month but charges for a year at checkout. | Does the button say “Pay $144 today” when that’s what the customer will pay? |

[Compare the original and revised coffee shop checkout](https://ronbronson.design/scrumptious/). See how the order summary fits on a phone, when the billing fields appear and how the form explains missing information.

## Install

Run this command in your project directory. Choose your agents when prompted.

```sh
npx scrumptious-ui
```

Add `-g` to use Scrumptious UI across projects.

<details>
<summary>Install only part of Scrumptious UI</summary>

The installer uses the [skills CLI](https://skills.sh/docs/cli). If you only need one part, use its folder name with `--skill`.

```sh
npx scrumptious-ui --skill interface-editing
npx scrumptious-ui --skill information-architecture
npx scrumptious-ui --skill ux-writing
```

</details>

## Compatibility

Scrumptious UI works with any coding agent that supports the [Agent Skills format](https://agentskills.io/specification). Examples include Claude Code, Codex and Cursor.

If the installer doesn’t list your agent, copy the folders inside [skills/](skills/) into your agent’s skills directory. Keep each folder intact so its guides and tools stay with its `SKILL.md` file.

If your agent can read project files, you can also copy the `skills/` directory into your project and point the agent to the relevant instructions.

> Read `skills/ux-writing/SKILL.md` and use it to review the checkout form. For each error message, show the current wording, explain what the customer needs to know and suggest a replacement.

## Try it on your site

For a layout review, ask your agent to measure the problem before changing the page.

> Review the homepage at 390, 768 and 1440 pixels wide. Tell me how far someone has to scroll to see the room rate and check dates. Show where the layout breaks between those widths. Leave the code alone for now.

For a redesign, describe the task someone needs to complete.

> Use Scrumptious UI to make it easier to book a room. Put the starting price and the date picker together. Keep room details one click away and preserve the dates when someone returns. Check the button labels against what actually happens. Test the revised page on a phone and desktop and tell me what you could verify.

Use the [information architecture guide](skills/information-architecture/references/organization.md) to review paths, labels, filters and return behavior. The agent should follow your existing design system, navigation rules and editorial standards.

For a new project, Scrumptious UI uses `docs/information-architecture.md` and, when needed, `docs/navigation-behavior.md`. Interface editing uses `docs/design-system.md` and a rendered reference. Keep existing project sources authoritative. Audit-only requests do not require new files.

## Check a layout

The [layout guide](skills/interface-editing/references/layout.md) covers shared grid primitives, content widths, conflict resolution and manual checks. Open [the component reference](skills/interface-editing/assets/reference.html) with its adjacent stylesheet to inspect the defaults. To run the optional checker from a clone of this repository, install Playwright and Chromium. Substitute your page URL and breakpoints below.

```sh
node skills/interface-editing/scripts/check-layout.cjs http://localhost:3000/rooms --breaks=680 --out=/tmp/rooms-review
```

The checker reports page overflow, browser exceptions and arrow glyphs in rendered UI. Scrumptious UI uses labels such as “Back to results” and “Next page” instead of arrows. A clipped name, a missing action or a broken return path still requires inspection. For repository checks with Playwright installed, run `node tests/layout.cjs` and `node tests/checker.cjs`. Set `CHROMIUM_PATH` to use an existing Chromium executable.

## UX writing

Suppose a form accepts only PDF files. Someone tries to upload a photo and sees “Invalid file.” The skill can suggest a message that explains how to fix the problem, such as “Save your photo as a PDF and upload it again.”

Scrumptious UI reviews button labels, form instructions, error messages and other text on the screen. For each problem, it shows the original wording, explains what could confuse someone and suggests a replacement.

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

Each finding gives the current wording, the problem and a suggested replacement. Project conventions take precedence where sources differ. A copy review cannot certify accessibility or legal compliance.

## Practice without an agent

[Try seven design exercises](https://ronbronson.design/scrumptious/practice/) or open the [offline starter](starter/) in a browser. The exercises live outside the npm package. Run `node tests/starter.cjs` to check them separately.

## Profile starter

[Profile starter](profile-starter/) is a page that looks like a 2005 social network profile. People change its themes and colors, drag its blocks around and add a music player, then see the HTML and CSS they made. It needs no agent.

## License

[CC0-1.0](LICENSE). The referenced guides belong to their authors.
