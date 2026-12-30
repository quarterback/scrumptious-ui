# Accessibility

Every screen meets WCAG 2.2 at level AA. This guide outranks the other four. When a layout, color, font or label from another guide fails one of these checks, change it until it passes.

Most failures come from small choices: a gray that is a little too light, a focus outline someone removed, an icon button with no name. Check them on the rendered page, in every state.

## Use native elements first

Use a real `button` for actions, `a` with an `href` for navigation, `label` for every field, `table` for tabular data and headings for structure. They come with keyboard support and accessible names. Add ARIA only when no native element does the job.

Component libraries built on Radix, React Aria, Headless UI or Bits UI are accessible as shipped. Customizing them is where they break: an `outline-none` class with no replacement focus style, a trigger rebuilt from a `div`, a dialog without a title. Keep the library's behavior and restyle it.

## Check these on every screen

| Check | Pass when | WCAG |
| --- | --- | --- |
| Text contrast | Body text reaches 4.5:1 against its background. Text at 24px, or 18.66px bold, reaches 3:1. | 1.4.3 |
| Control and graphic contrast | Input edges, icons that carry meaning, focus rings and chart marks reach 3:1 against what sits next to them. | 1.4.11 |
| Color alone | Errors, status, required fields, links in text and chart series also have a word, icon, pattern or underline. | 1.4.1 |
| Keyboard | Every action works with the keyboard alone, in a logical order, with no trap. | 2.1.1, 2.1.2, 2.4.3 |
| Visible focus | The focused element always shows a ring, and sticky headers or banners never cover it. | 2.4.7, 2.4.11 |
| Target size | Click and touch targets are at least 24 by 24px. Aim for 44px. Links inside a sentence are exempt. | 2.5.8 |
| Dragging | Anything done by dragging also works with a click or tap. | 2.5.7 |
| Zoom and reflow | The page works at 200% text size and at 320px wide with no sideways scrolling, except inside data tables and maps. | 1.4.4, 1.4.10 |
| Text spacing | Nothing clips when people increase line, letter and word spacing. | 1.4.12 |
| Structure | One H1, headings in order, landmarks for header, nav, main and footer, lists marked as lists. | 1.3.1, 2.4.6 |
| Names | Every control has a visible label, and its accessible name contains that label. Icon buttons have a name. | 2.5.3, 4.1.2 |
| Images | Every image has alt text by default that gives its purpose. Only a purely decorative image gets empty alt text, `alt=""`. | 1.1.1 |
| Forms | Labels and instructions sit next to their fields. Errors say what went wrong and how to fix it, sit next to the field and get announced. | 3.3.1, 3.3.2, 3.3.3 |
| Repeated entry | Nobody types the same information twice in one process unless it's for security. | 3.3.7 |
| Sign in | Signing in never depends on solving a puzzle or recalling a password with no way to paste it. | 3.3.8 |
| Consistent help | Help links and contact details sit in the same place on every page. | 3.2.6 |
| Motion | Animation stops when the person sets reduced motion. Nothing flashes more than three times a second. | 2.3.1, 2.3.3 |
| Page basics | Each page has a unique title and a `lang` attribute. | 2.4.2, 3.1.1 |

## Test it

1. Run the [layout checker](../scripts/check-layout.cjs). It fails the run when rendered text misses its contrast ratio or an image has no alt attribute, and it lists control edges under 3:1 and targets under 24px. A background image or gradient behind text can't be measured, so the checker counts those and you check them by eye. Run it again with `--scheme=dark` for a dark theme.
2. Put the mouse away and complete the main task with Tab, Shift+Tab, Enter, Space, the arrow keys and Escape. Watch the focus ring the whole way.
3. Zoom to 200% and narrow the window to 320px. Check that nothing overlaps, clips or disappears.
4. Leave a required field empty and submit. Check that the error names the field, says how to fix it and moves focus or gets announced.
5. Turn on reduced motion in the operating system and reload.
6. Read the page with a screen reader when one is available: VoiceOver on a Mac or iPhone, NVDA on Windows, TalkBack on Android. Check headings, labels, buttons and announcements.

Report what you tested, what failed, what you fixed and what you couldn't test. A passing checker run doesn't make a page accessible on its own.

## Sources

- [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), W3C Recommendation
- [Understanding WCAG 2.2](https://www.w3.org/WAI/WCAG22/Understanding/), W3C Web Accessibility Initiative
- [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/), W3C Web Accessibility Initiative
