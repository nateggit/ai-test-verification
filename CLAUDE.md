# Commands
- Fast check: `npm run verify` (typecheck, lint, and tests). It also runs when you try to finish.
- One test file: `npx playwright test path/to/file.spec.ts`
- Stability check: `npx playwright test path/to/file.spec.ts --repeat-each=100 --workers=1 --retries=0`
- Gate 1, stable: `npm run gate:stable`
- Gate 2, catches the bug: `npm run gate:catches-bug`

# How we work
- SPEC.md says what to build. GATES.md says what can merge. Read both before you start a slice.
- Build one slice at a time, on its own branch. Stop for Nate's review after each slice.
- If the spec does not answer a question, ask Nate. Do not pick an answer and carry on.
- Have the reviewer agent check the change against SPEC.md before you open a pull request.
- When you report, show the command you ran and its output. "Tests pass" alone is not a report.
- Nate merges. You never do.

# Tests
- Find elements with `getByTestId` or `getByRole`. If a test id is missing, add it to the app.
- Never use fixed waits, retries, or skips to get a pass. Find the cause.
- A failing gate means the test or the app is wrong. If you think the gate is wrong, stop and say why.

# This repo is public
- Everything here is invented: app, data, and names. Nothing comes from a past employer.
- No keys or personal data in any file or commit message.
- Nate writes every file under .github/workflows by hand. You may explain and review those files, but never create or edit them.
