# After action record: npx installer

## Intent

Give Scrumptious UI one command that carries its own name and shows up in npm's download counts: `npx scrumptious-ui`.

## What happened

- The old command, `npx skills add quarterback/scrumptious-ui`, fetches from GitHub, so npm counted no downloads of this package.
- `bin/scrumptious-ui.mjs` now runs from the npm package. It passes the work to the skills CLI, which finds the person's agents and copies the files.
- The files still come from GitHub. That keeps `npx skills update` working and gives the lock file a usable source. An earlier version installed from the npm copy and recorded a temporary folder as the source.
- The README uses the new command. The version is 0.2.0.
- `.github/workflows/publish.yml` publishes from the Actions tab.

## Checks

- Packed the release and ran it with npx on Linux, for Claude Code and Codex. It installed all three skills, and `--skill ux-writing` installed one.
- Windows was not tested. The publish workflow has not been run.

## Know this about the counts

- npm counts downloads of the package. Automated mirrors add to the number, and npx reuses a saved copy, so repeat runs may not count.
- Version 0.1.0 has no command, so `npx scrumptious-ui` fails until 0.2.0 is published.
