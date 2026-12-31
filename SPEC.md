# Spec

Slices 1 and 2 approved by Nate (slice 1 on 2026-12-26, slice 2 on 2026-12-31). Slices 3 to 6 remain draft.

## Goal
Show an engineering manager, in about five minutes, that AI agents can write tests safely when the gates around them are good.

## Decision this supports
"Can Nate build and run AI-assisted test automation hands-on?"

## What we build
- A small loan application web app for an invented company, Ecureil Pay. (PROPOSED)
- Playwright tests in TypeScript, written by agents using BMAD TEA.
- The gates in GATES.md, run by GitHub Actions.

## Requirements for the app (PROPOSED)
- REQ-1: A customer can submit an application with a name, an income, and an amount.
- REQ-2: A missing or invalid field shows an error, and nothing is submitted.
- REQ-3: The decision is approved, declined, or needs review, from a written rule.
- REQ-4: Submitting the same application twice creates one record.
- REQ-5: One customer can never see another customer's application.
- REQ-6 (draft): An in-flight application from an older version can be completed on the current version, or is updated by a script. It never gets stuck.
- REQ-7 (draft): Every customer action is recorded as an event, so one customer's history can be read from start to finish.

Each requirement gets at least one planted bug, off by default.

## Out of scope for version 1
- An LLM inside the app, real credit data, real logins, a database server, and mobile.

## Slices, one pull request each
1. The app with REQ-1, one hand-reviewed test, and CI running it.
2. Gate 1 (stable) and gate 2 (catches the bug), each shown going red.
3. REQ-2 and REQ-3, with tests written by TEA.
4. Gate 3 (coverage) and gate 4 (traceable), each shown going red.
5. REQ-4 and REQ-5, with tests written by TEA.
6. Gate 5 (speed, report only), and the README.

## Done
- Every slice is merged, and gates 1 to 4 are required checks on `main`.
- The README links one red pull request per gate and says who wrote what.

## Open decisions
- [ ] Nate: is Ecureil Pay's loan app the right thing to test?
- [ ] Nate: REQ-2 needs a definition of "invalid" for each field before the slice that builds it starts.
  Accepted today with no rule:
  - negative numbers
  - zero
  - decimals
  - very large numbers
  - a 5,000-character name
  - duplicate fields
  - a non-form content type
- [ ] Nate: REQ-3 needs the decision rule written out before the slice that builds it starts.
- [ ] Nate: which slice builds REQ-6, and which slice builds REQ-7?
- [ ] Nate: what happens when the log file is corrupted?
