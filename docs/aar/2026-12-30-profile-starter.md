# AAR: Profile starter

Dec. 30, 2026. Added to `main` in `profile-starter/`.

## Goal

Give people a page they want to change, so they learn basic HTML and CSS by changing it. It grew out of a plain profile page used in a college interaction design class.

## What changed

- Added a profile page in HTML and CSS with six themes, nine sample drawings and a README.
- Added `editor.js`, which runs the Customize panel. It handles themes, colors, fonts, backgrounds, dragging, editing in place, music and video links, undo and download.
- Added a section to the main README.

## Decisions

- **It looks like a 2005 profile when it opens.** People recognize it and know they are allowed to change it.
- **Themes are lists of CSS settings.** The panel changes the same settings that people can edit by hand, and the Code tab shows the result.
- **The published page works without the panel.** Visitors see it only when they add `#edit` to the address. Their changes stay in their own browser.
- **The narrow column is 300px.** Spotify's audio player needs at least 280px.
- **Layout responds to the page's own width.** Opening the panel stacks the columns when space runs short.
- **The panel warns about unreadable text.** It checks text and link colors against the color behind the blocks.

## What went wrong and was fixed

- A block dropped in the gap between two others went to the bottom of the column. It now lands in the gap.
- Themes without a pattern picked up the pattern of the theme in use. Each theme now starts from a plain background.
- Grid backgrounds disabled the page color. The background settings are now separate.

## Checks

- Tested in Chromium: dragging by mouse, moving blocks by keyboard, replacing a picture, undo, saving, downloading and the visitor view.
- All six themes fit at 320, 390, 768 and 1024 pixels wide.
- Links from Spotify, Apple Music, Mixcloud and YouTube become the right player addresses. Playback was not tested, because those sites were blocked in the test environment.

## Still open

- Play one real link from each music service.
- Try dragging by touch on a phone, and test in Safari and Firefox.
