# Visual design

Give the screen its own type, color and finish. Every color and size comes from shared tokens, every text color passes WCAG 2.2 AA, and nothing looks like the default output of an AI tool or a component library. Colors come from a published color system and fonts from a published font library, so the result always rests on real, tested scales.

This guide works in any stack. The tokens come out as CSS custom properties, shadcn/ui theme variables, a Tailwind CSS v4 theme or design tokens in JSON. Fonts load from npm through Fontsource or from Fontshare.

## Step 1: Decide whether to refine or generate

Read the project's design system, theme files, Tailwind config, `globals.css`, font imports and `docs/ui-decisions.md`.

- **Refine** when the project has its own brand: chosen fonts, a palette and tokens someone decided on. Keep them. Fix contrast, spacing, states and consistency inside that brand.
- **Generate** when there is no real visual system. That includes a library's default theme left as shipped: shadcn/ui's neutral or zinc theme, plain Tailwind grays, Bootstrap, Material UI or Chakra defaults, browser defaults, or a page an agent styled from scratch with Inter and slate grays. Generate also when the owner asks for a new look.

## Step 2: Generate options with the script

Agents pick the same colors and fonts every time, so don't choose them yourself. Run the generator from the project folder. Use the path where the skill is installed.

```sh
node skills/scrumptious-ui/scripts/style.cjs
```

It reads the project name from `package.json`, or the folder name, and uses it as the seed. The same project always gets the same three options, one each from Radix Colors, IBM Carbon and Open Color. Each option uses two color scales from its system: one neutral scale for backgrounds, text and borders, and one accent scale for actions, links and focus. The system's red, green and amber or yellow scales appear only in status messages. Each option has a light theme and a dark theme, a font pairing and a type scale, and the report lists the contrast for every pair.

- When the project already has a brand color, pass it with `--brand=#RRGGBB`. Every option then uses the accent scale closest to that color.
- Pass `--scale=app` for tools and dashboards, `--scale=site` for marketing pages and sites, and `--scale=editorial` for long reading.

1. Choose the option that fits the subject and the people using it. A bakery, a clinic and a trading tool should not look alike. When the owner is available, show all three and let them choose. Otherwise pick one and give the reason in your report.
2. Print the chosen option in the stack's format and put it where the project keeps its theme.

| Stack | Command | Where it goes |
| --- | --- | --- |
| Plain CSS, any framework | `--option=2 --format=css` | The global stylesheet |
| shadcn/ui | `--option=2 --format=shadcn` | `globals.css`, replacing the theme variables |
| Tailwind CSS v4 | `--option=2 --format=tailwind` | The main CSS file, after `@import "tailwindcss"` |
| Material UI, Chakra, styled-components, native apps, token pipelines | `--option=2 --format=tokens` | Map the JSON into the theme object or token build |

3. Load the fonts the way the stack expects. The output names the package or link for each one. Fontsource packages install from npm and work with Vite, Next.js, Remix, Astro and SvelteKit. Fontshare fonts load from its CSS link, or download them and self-host with `@font-face` and `font-display: swap`. If Fontshare is unreachable, run again with `--source=fontsource`.
4. Don't edit the values to bring back a staple, and don't rerun with new seeds until a familiar look comes back. Use `--seed` only when the owner wants to see different options.
5. If the owner asks for something the generator bans, such as purple, pass `--allow=purple` or `--allow=cream`. Their request overrides the ban.

## Step 3: Set the type system

Every build has a type system before any screen gets styled. The generator writes one. In a refined project, write it from the existing fonts.

| Role | Job |
| --- | --- |
| Display | The one large line on a landing page or section opener. Use it rarely. |
| H1 to H4 | A real heading order. Each page has one H1. Don't skip levels for looks. |
| Lede | The opening paragraph under a page heading. |
| Body | Running text and most interface text. |
| Small | Help text, captions, secondary facts. Never smaller than 0.875rem. |
| Label | Form labels, table headers, control names. |
| Code | Only when the project shows code or fixed width data. |

1. Fit the scale to the screen. A tool or dashboard uses a tight scale, with the largest heading around 2rem. A product or marketing page tops out around 3rem, and only long reading goes larger. Section headings use H2. The display size appears once on a page at most.
2. Use seven sizes or fewer. H4 shares the body size and stands out by weight. Every piece of text on the page uses one of the roles. Never set a one-off size.
3. Set sizes in rem so text grows with the browser setting. Large sizes are fluid between phone and desktop, using `clamp()` with a rem term so they still scale when someone zooms.
4. Give each role its own line height: about 1.05 to 1.15 for display and large headings, 1.25 to 1.3 for small headings, 1.5 to 1.6 for body text.
5. Keep running text between 45 and 75 characters a line. The tokens set a `--measure` of 65ch.
6. Use two font families at most, plus a monospace when the project needs one. Use two or three weights per family.
7. Use tabular figures in tables, prices, scores and anything people compare in columns.
8. Write labels in sentence case. Don't use letter spaced uppercase labels for decoration.
9. Check the rendered page. No heading wraps to more than three lines on a phone, and the checker fails a page that shows more than eight text sizes.

## Step 4: Use color by role

Each color has one job, and the token name says what it is. Components use the role tokens, never raw values.

| Role | Use |
| --- | --- |
| `ground`, `surface` | The page and any raised area, such as a panel, menu or dialog |
| `ink`, `ink-muted` | Text. Muted text still passes 4.5:1. |
| `primary`, `on-primary` | The main action and the text on it |
| `secondary`, `on-secondary` | A second action, in the neutral scale |
| `link`, `accent-text` | Text links and colored text on the ground |
| `control-border` | Input and control edges, at 3:1 or more |
| `hairline` | Decorative lines only. Never the only edge of a control. |
| `focus` | The keyboard focus ring |
| `danger`, `success`, `warning` and their tints | Status text and backgrounds |
| `chart-1` to `chart-5` | Data marks, at 3:1 against the ground |

1. Use two color scales: one neutral and one accent, from the same system. Don't add a second accent. Status colors appear only on status messages.
2. Show status with words and an icon too. Color alone never carries meaning.
3. Build the dark theme from the same roles and scales. Don't invert colors by hand.
4. Put fills behind text only in the pairs the generator checked. If you need a new pair, measure it.
5. Buttons stand out from the page at 3:1 or more, and their text reaches 4.5:1.
6. Use gradients only when the owner asks for them.

## Step 5: Finish the components

1. Give every interactive element its states: hover, focus, pressed, selected, disabled, loading, error and success where they apply. The focus ring stays visible against every background it can sit on.
2. Use one corner radius from the tokens, with half and one and a half times that value for small and large parts.
3. Use shadows only for things that float over the page, such as menus, dialogs and toasts.
4. Use one icon set with one stroke weight, sized to the text beside it. An icon next to a word adds nothing unless it helps people scan.
5. Use motion only to show that something changed. Keep it between 150 and 300 milliseconds and turn it off for people who ask for reduced motion.
6. Size images to their containers. Every image gets alt text by default that says why it's there. Use `alt=""` only for a purely decorative image.

## The generic AI look

Remove these unless the owner asks for them:

- Cream, beige or warm paper backgrounds.
- Purple, violet or indigo as the main color, and purple to blue gradients.
- Gradient text, glowing shadows and frosted glass panels.
- A library's default theme presented as finished design.
- Inter, Roboto, Poppins, Montserrat, Geist, Manrope, DM Sans, Space Grotesk, Playfair Display or Instrument Serif as the only fonts. The full list is in [fonts.json](../assets/fonts.json). A project that already uses one as its brand keeps it.
- A centered hero with two buttons and a blurred color blob.
- Three equal feature cards with an icon in each.
- Eyebrow or kicker text above headings, in any form: small uppercase labels, pills, numbers or category tags.
- Emoji as icons and sparkle icons on AI features.
- Large rounded corners and soft shadows on everything.
- Rows of statistics nobody asked for.

## Check the result

1. Run the [layout checker](../scripts/check-layout.cjs). It measures the contrast of all rendered text, the edges of form controls and the size of click targets, counts the text sizes on the page and finds images without alt text. Run it again with `--scheme=dark` when the project has a dark theme.
2. Look at the page at 390 and 1440 pixels wide in both themes. Check that the heading order reads correctly, the display size appears once at most and the primary action is the strongest color on the screen.
3. Name the option you chose and why. List anything the generator would have banned that the owner asked to keep.
