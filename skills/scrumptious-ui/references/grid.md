# Responsive layout and design system

## Set the grid once

Inspect the current shell, containers, spacing tokens and component library. Use the project's grid when it works. If it fails, fix the shared rule at the smallest appropriate scope. Start with the following values when no system exists. Widths are CSS pixels available to the layout.

| Minimum width | Columns | Gutter | Outer margin per side |
| ---: | ---: | ---: | ---: |
| 0 | 4 | 16 | 16 |
| 768 | 8 | 16 | 20 |
| 1024 | 12 | 16 | 24 |
| 1280 | 12 | 24 | 32 |
| 1440 | 12 | 24 | 40 |

1. Put these values in shared tokens. Use one shell for the header, navigation and main regions. Apply outer margins once. Avoid nested gutters and per-page width patches.
2. Calculate the track width as (available width − both margins − total gaps) / column count. A span includes its internal gaps. At 1440 the inside width is 1360 and six columns occupy 668. Align corresponding headings and data across screens.
3. For each region, record its wide and narrow spans, minimum usable width, priority and overflow behavior. A list and detail view might use 8 + 4, then 5 + 3, then 4 + 4 on separate rows. A publication can center a reading measure inside a larger span. Size a panel from the space its parent gives it, including when a sidebar opens.
4. Derive transitions from real content. Two 340px tables need at least 696px plus outer margins with a 16px gap. Below that, stack them if comparison survives. When side-by-side comparison is essential, preserve identifiers and aligned values in a locally scrollable comparison. Do not silently hide records, shrink text or use overflow clipping to pass a test.
5. Keep related figures close. Fit tables to their contents inside a grid region. Reserve room for scores and let long names wrap. Let controls grow or wrap as a group. Constrain media to its container. Preserve source order and keyboard paths when regions move.

## Keep a single specification

Update the existing source for each decision. If none exists, use `docs/design-system.md` and link to the live reference and actual token files. Document the following.

| Decision | Required detail |
| --- | --- |
| Layout | Shell, tracks, margins, gaps, container limits, region spans and content-driven transitions |
| Spacing and density | Named spacing scale, grouping, row and control minimums, allowed growth, compact and touch contexts |
| Type | Named roles, family, size, line height, weight, numeric alignment, fallbacks and text enlargement. See the [visual design guide](visual.md#step-3-set-the-type-system). |
| Color | Semantic roles, foreground and background pairs, contrast checks and noncolor cues. See the [visual design guide](visual.md#step-4-use-color-by-role). |
| Components | Dimensions and behavior for default, focus, pressed, selected, disabled, loading, empty, error and success where applicable |
| Access | Logical order, names, keyboard operation, visible focus, target size, zoom, motion and local scroll behavior. See the [accessibility guide](accessibility.md). |
| Exceptions | Scope, reason, evidence, superseded rule and verification |

Render representative components, difficult records and relevant states in the web reference. Import live styles. Link authoritative decisions instead of maintaining multiple tables of token values. A screenshot documents an outcome. It cannot replace the working reference.

## Run the optional check

From a project with Playwright and Chromium available, run the installed skill's script with a trusted local page. Replace the script path as needed.

```sh
node skills/scrumptious-ui/scripts/check-layout.cjs http://localhost:3000/standings --breaks=640,920 --out=/tmp/standings-review
```

The defaults include the grid transitions, adjacent widths, intermediate samples, 320 and 390. Supply project breakpoints to add probes. Set CHROMIUM_PATH for a system browser. Add `--scheme=dark` to check a dark theme. The script prints JSON and exits 1 for document overflow, page exceptions, arrow glyphs, text below its WCAG contrast ratio, images without alt text or more than eight text sizes, and 2 for a setup failure. Each result lists `arrowGlyphs` by frame, element and source, `contrast` with the measured ratio and colors, `controlEdges` under 3:1, `smallTargets` under 24px, `missingAlt`, the page's `fontSizes`, `longHeadings` that wrap past three lines and a count of `unknownBackgrounds` where an image or gradient sits behind text. Check SVGs, decorative borders, images, icon fonts and states that require interaction by eye. The optional output directory receives viewport screenshots. Use disposable data and keep private screenshots out of source control. The tool opens a fresh browser context and reloads the URL for each sample. Confirm the intended view loaded. Test authenticated states and continuous resizing separately.

Inspect narrow controls, sticky elements, long translations, negative numbers, unusually large values and missing data. Check 200% text manually. Verify keyboard reach and local scrolling. A page can hide clipped content and still report zero overflow. Record any untested conditions.
