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

## License

CC0-1.0. The referenced guides belong to their authors; these modules are independent, condensed interpretations with links to the originals.
