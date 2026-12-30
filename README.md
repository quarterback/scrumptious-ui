# ux-writing

**Use ux-writing to help an AI assistant write and review the words people see in an app or on a website.**

Suppose a form accepts only PDF files. Someone tries to upload a photo and sees “Invalid file.” The skill can suggest a message that explains how to fix the problem, such as “Save your photo as a PDF and upload it again.”

The skill reviews button labels, form instructions, error messages and other text on the screen. For each problem, it shows the original wording, explains what could confuse someone and suggests a replacement.

It draws on three guides:

- [Material Design 3](https://m3.material.io/foundations/content-design) for clear labels and instructions.
- [Microsoft Style Guide](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/describing-interactions-with-ui) for describing actions such as selecting an option or entering text.
- [Shopify’s microcopy guide](https://www.shopify.com/enterprise/blog/how-to-write-microcopy-that-influences-customers-even-if-they-don-t-read-it) for explaining errors and what happens when someone continues.

For longer documents, use [Prosekeep](https://github.com/quarterback/prosekeep) to apply your house style or [plain-language-default](https://www.npmjs.com/package/plain-language-default) for general writing instructions.

## Install

```sh
npx skills add quarterback/ux-writing --skill ux-writing
# global agent installation
npx skills add quarterback/ux-writing --skill ux-writing -g
```

## What it contains

| Component | Job |
| --- | --- |
| **SKILL.md** | Two modes: writing new interface copy and auditing existing copy, with a fixed check order. |
| **references/microcopy.md** | Patterns for hesitation points, field clarification, error messages, empty states, commitment transparency, compliance copy and accessibility. |
| **references/ui-verbs.md** | The verb taxonomy for describing UI interactions, with the sequential-step convention. |

## Use

Once installed, the skill triggers when an agent is asked to write or review interface text. Audit findings come back as string, problem, proposed replacement. The skill governs functional copy; it does not certify accessibility or legal compliance, and a project's own conventions take precedence where the sources differ.

## Two skills for the screens themselves

This repository also holds two skills that decide what is on a screen before anyone writes its text.

Suppose a statistics page stacks 21 tables. The information architecture skill splits it into separate reports and says how people move between them. The interface editing skill then tightens each report so more rows fit on the screen. ux-writing handles the labels and messages.

| Skill | What it decides |
| --- | --- |
| [information-architecture](skills/information-architecture/SKILL.md) | Which screens exist, what each one holds, how people move between them and what the product remembers. |
| [interface-editing](skills/interface-editing/SKILL.md) | How dense each type of screen should be, what to cut and how to check the rendered result. |

Use them in that order, with ux-writing last. Each one works alone.

```sh
npx skills add quarterback/ux-writing --skill information-architecture
npx skills add quarterback/ux-writing --skill interface-editing
```

Both are first drafts and have not been tested on a project yet.

## Profile starter

[Profile starter](profile-starter/) is a page that looks like a 2005 social network profile. People change its themes and colors, drag its blocks around and add a music player, then see the HTML and CSS they made. It needs no agent.

## License

CC0-1.0. The referenced guides belong to their authors; these modules are independent, condensed interpretations with links to the originals.
