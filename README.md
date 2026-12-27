# ai-test-verification

Tests written by AI agents, verified by gates i define.

**Status:**
- Only REQ-1 is built: a customer can submit an application.
- REQ-2 to REQ-7 are planned. They are listed in [SPEC.md](SPEC.md).
- None of the six gates is built or enforced yet.

The app under test is a small loan application for Ecureil Pay, an invented company. All names and data are invented.

## What works today
- **One page:** a loan application form with a name, an income, and an amount. Submitting it shows a reference number.
- **One test:** a Playwright test in TypeScript submits the form in Chromium, then checks the confirmation and the saved record.
- **One CI check:** GitHub Actions runs `npm run verify` (type check, lint, and the test) on every push and pull request.

Claude Code, an AI agent, wrote the app, the test, and the workflow under my direction. [MISSES.md](MISSES.md) logs what the agent got wrong and how it was caught.

## Planned, not done
Six gates that an AI-written test must pass before it merges. None of them is built or enforced yet. Details are in [GATES.md](GATES.md).

| # | Gate | Passes when | Status |
|---|---|---|---|
| 1 | Stable | The test gives the same result 100 times in a row, with retries off. | Planned |
| 2 | Catches the bug | The test passes on the good app and fails when its planted bug is switched on. | Planned |
| 3 | Coverage holds | Code coverage is not lower than on `main`. | Planned |
| 4 | Traceable | Every test names a requirement in SPEC.md, and every requirement in the slice has a test. | Planned |
| 5 | Not slower | No API call is more than 3% slower than on `main`. Report only at first. | Planned |
| 6 | Human sign-off | I have read the change and merged it myself. | Planned |

## Run it
You need Node 24 or newer.

```sh
npm ci
npx playwright install chromium
npm run verify
```

To use the app, run `npm start` and open http://127.0.0.1:3100. Submissions are saved to `data/applications.jsonl` on your machine, which git ignores.
