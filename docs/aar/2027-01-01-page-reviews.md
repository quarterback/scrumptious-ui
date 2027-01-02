# Scrumptious UI 0.5.0 after-action review

## What prompted the change

A page can fit on a phone while the information someone needs sits several screens down. The earlier checker measured layout problems and returned a list of technical findings. Readers had to work out which problems stopped the check and which ones to review.

## What changed

The [guide](../../skills/scrumptious-ui/references/review.md) starts with a guest comparing hotel rooms. Anyone with a browser can follow it. The [checker instructions](../../skills/scrumptious-ui/references/checker.md) cover the optional tools.

The checker reports how far someone must scroll to see the last detail they need. You can choose which findings block a release and save a report before editing a page. The after-action review compares control sizes and flags missing actions and earlier tests that need another look.

## What the example showed

On a fictional booking page, the total price originally required 276 pixels of scrolling on a phone. The revised page showed the total right away. The shortest “Check dates” button grew from 18 to 44 pixels tall.

The revised page also lost the “Save room” button and the “Next room” link. The comparison flagged both and listed a search with no results as a test to repeat. The example uses simulated test records. No guest took part.

Read the [original review](../examples/page-review.md) and [after-action review](../examples/after-action-review.md).

## What we checked

All five test suites passed. They cover the checker, comparisons, layouts, practice pages and style generator. The packaged command opened the reference page at phone and desktop sizes and wrote a report. The original script still prints JSON for people who use it in other programs.

## What still takes judgment

The checker can tell when it loses track of a control. Someone must try the action to learn whether it moved or stopped working. A person also needs to check that the price is right, that a floating bar doesn’t cover it and that a guest can finish booking.
