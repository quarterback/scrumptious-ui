# Run the page checker

If you prefer to ask your assistant for a review, start with [How to review a page](review.md). Use these instructions to run the checks yourself or add them to a project.

## Check the original page

Open a terminal in the project folder. The checker uses Node.js 18 or later and Playwright, a tool that opens pages in a browser. If the project doesn’t have Playwright and Chromium, run these commands.

```sh
npm install --save-dev playwright
npx playwright install chromium
```

Start your site. Replace the address below with the local address of your page. Use sample data. The checker loads the page again at each screen size.

```sh
npx scrumptious-ui check http://localhost:3000/rooms --report=review.md --save=before.json
```

Read `review.md` in a text editor or on GitHub. Keep `before.json` for the comparison. Both files are available even if a rule blocks release.

## Tell the checker what matters

The checker can measure where information appears. You decide which information someone needs.

For example, save the following settings in a file called `.scrumptiousrc.json` in your project folder. The names on the left appear in the report. The values on the right are CSS selectors, the patterns a browser uses to find items on the page. Ask your assistant to find the right ones for your page.

```json
{
  "decision": {
    "question": "Can I book a room within my budget?",
    "facts": {
      "Dates": ".dates",
      "Availability": ".availability",
      "Total price": ".price"
    }
  },
  "components": {
    "Check dates": ".check",
    "Save room": ".save"
  }
}
```

Use these settings for both runs. You can also pass `--config=rooms.json` to use a separate file. Keep the same question and names if the selectors change.

Choose a selector for the value itself. If two rooms have different prices, name each price separately. For repeated copies of one fact, the checker uses the copy closest to the top. It measures to the bottom of the last required item and subtracts the screen height to estimate how far someone must scroll. A missing fact triggers a warning or blocks release, depending on your rules.

Check the values yourself. A blank price box can take up space. A floating bar can cover the price. The measurement covers the main page and excludes content inside embedded pages.

## Compare the revised page

Use the same data, screen sizes and theme. If you tried a task yourself, add its name with `--tested` on each run. For example, use `--tested="Save room,Empty results"` after you’ve tried both. The checker lists any earlier test you leave out of the second run.

```sh
npx scrumptious-ui check http://localhost:3000/rooms --compare=before.json --report=updated.md --aar=review-of-changes.md
```

The updated report describes the current page. The after-action review compares it with the original. The checker groups controls by name and type, such as “Save room” buttons. It compares the smallest height and width in each group and shows the largest change in each direction.

When a name is missing, the checker uses the HTML tag, ID or classes from the page. A code change can make an existing control look new. Compare the actions by hand if you see a difference. Open menus, try links and check error messages. The checker only sees controls on the page it loaded. It won’t submit forms or test transactions.

## Choose which problems block release

Add a preset and any rule changes to the same settings file. For example, this project treats a missing control as a reason to stop and check the page.

```json
{
  "preset": "production",
  "rules": {
    "changed-controls": "error",
    "small-targets": "warn"
  }
}
```

- **scrumptious** uses the original rules by default. Page overflow, browser errors, low text contrast, missing text alternatives, arrows and more than eight text sizes block release. A missing fact also blocks release if you named it in the settings.
- **production** treats house style issues as warnings. The other rules stay the same.
- **audit** reports findings without blocking release, even if a rule says `error`. A setup problem still stops the run.

Choose `error` to block release, `warn` to ask for a review or `off` to leave a check out of the findings. Measurements stay available for comparison. The command line option `--preset` takes precedence over the preset in the file. Individual rules override the preset, except that an audit never blocks release.

| Group | Rule names |
| --- | --- |
| Functionality | `overflow`, `page-errors`, `missing-facts`, `changed-controls`, `untested-states` |
| Accessibility | `contrast`, `missing-alt`, `small-targets`, `control-edges`, `unknown-backgrounds` |
| House style | `arrow-glyphs`, `font-sizes`, `long-headings` |

The command returns 0 when no rule blocks release, 1 when a rule blocks it and 2 when the checker can’t finish. A passing check can still miss an accessibility problem.

## Set up repeatable checks

| Option | What it does |
| --- | --- |
| `--viewport=390x844,1440x900` | Checks only these two screen sizes. The default checks 19 widths at a height of 900 pixels. |
| `--breaks=640,920` | Adds each width and one pixel on either side. Use this with the default sizes. |
| `--scheme=dark` | Checks the dark theme. Keep a separate original for each theme. |
| `--out=images` | Saves a screenshot at each size. |
| `--format=json` | Prints detailed measurements for another program to read. Use `--save` for a comparison file. |
| `--help` | Lists all the options. |

From an installed skill or repository, you can replace `npx scrumptious-ui check` with `node skills/scrumptious-ui/scripts/check-layout.cjs`. Adjust the path as needed. The script still prints JSON by default. Add `--format=text` to read the report in your terminal. Set `CHROMIUM_PATH` to use a local copy of Chromium.

Keep screenshots and measurements private. Screenshots can include anything on the page. The raw JSON can include the page title and error messages. The comparison file omits both. It saves selectors, names you provide and, when the browser supports it, digital fingerprints of labels and destinations to detect changes. Review the files before sharing them.
