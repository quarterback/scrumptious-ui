# ux-writing

**Interface copy rules for AI agents.** A reusable Agent Skill for writing and auditing the functional text of a product: buttons, labels, error messages, empty states, form hints, calls to action, onboarding and help text.

The skill combines condensed, source-linked interpretations of three references:

- [Material Design 3 content design](https://m3.material.io/foundations/content-design): concise, clear, useful interface text.
- [Microsoft Style Guide, describing interactions with the UI](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/describing-interactions-with-ui): a verb taxonomy for procedures and help content (select vs. choose vs. enter vs. turn on/off, the `>` path convention).
- [Shopify's microcopy guide](https://www.shopify.com/enterprise/blog/how-to-write-microcopy-that-influences-customers-even-if-they-don-t-read-it): hesitation-point copy, the acknowledge-explain-instruct error pattern, commitment transparency and compliance placement.

For prose-level style, voice and evidence rules, pair it with [prosekeep](https://github.com/quarterback/prosekeep). For general plain-language defaults, see [plain-language-default](https://www.npmjs.com/package/plain-language-default). ux-writing governs interface strings only.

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
