# ai-test-verification

Tests written by AI agents, verified by gates I define.

**Status:**
- Only REQ-1 is built: a customer can submit an application.
- REQ-2 to REQ-7 are planned. They are listed in [SPEC.md](SPEC.md).
- Gates 1 and 2 are written and run locally. Neither has been shown going red on a pull request yet, and neither is enforced.
- Gates 3 to 6 are planned.

The app under test is a small loan application for Ecureil Pay, an invented company. All names and data are invented.

## What works today
- **One page:** a loan application form with a name, an income, and an amount. Submitting it shows a reference number.
- **One test:** a Playwright test in TypeScript submits the form in Chromium, then checks the confirmation and the saved record.
- **One CI check:** GitHub Actions runs `npm run verify` (type check, lint, and the test) on every push and pull request.

Claude Code, an AI agent, wrote the app, the test, the gate scripts, and the workflow under my direction. [MISSES.md](MISSES.md) logs what the agent got wrong and how it was caught.

## The gates
Six gates that an AI-written test must pass before it merges. None of them is enforced yet. Details are in [GATES.md](GATES.md), and what gates 1 and 2 do not catch is in [MISSES.md](MISSES.md).

| # | Gate | Passes when | Status |
|---|---|---|---|
| 1 | Stable | Every new or changed test gives the same result 100 times in a row, with retries off. | Runs locally |
| 2 | Catches the bug | Each test passes on the good app and catches at least one planted bug for its requirement, and every planted bug is caught. A crash or a timeout does not count. The test's tag and title must name the same requirement. | Runs locally |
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
npm run gate:stable
npm run gate:catches-bug
```

To use the app, run `npm start` and open http://127.0.0.1:3100. Submissions are saved to `data/applications.jsonl` on your machine, which git ignores.
