# Misses

What the AI agent got wrong in this repo, and how it was caught. Newest first.

## 2026-12-26: the first test passed on a broken app
- **What was wrong:** the slice 1 test checked only the confirmation on the screen. It still passed when income and amount were saved swapped, and when nothing was saved at all.
- **How it was caught:** the reviewer agent found it by reading the code. Both breaks were then made on purpose, and the test passed each time.
- **Fix:** the test now finds the saved record by its reference number and checks the name, income, and amount. Both breaks now make it fail.

## 2026-12-31: both gates trusted "passed" from a test marked to fail
- **What was wrong:** Playwright gives a test marked `test.fail()` the status "passed" when it does not fail, then reports the run as failed. Both gates read only the status, so both passed it.
- **How it was caught:** an independent review with a different model. The repo's own reviewer agent had missed it.
- **Fix:** the gates now also read what the test was expected to do and whether the result matched.

## 2026-12-31: both new gates could pass when they should fail
- **What was wrong:** gate 2 counted a click timeout, a closed page, or a thrown error as a catch when it happened inside an `expect` call. Gate 1 passed a test that was skipped all 100 times.
- **How it was caught:** the reviewer agent found both by reading the code. Both were then reproduced.
- **Fix:** gate 2 now needs the message of a real failed assertion. Gate 1 now fails a test that did not run every time.

## Known limits
- Two test runs at once collide on port 3101. The second one stops with an error.
- The protect-gates hook blocks the Edit and Write tools, but not shell edits or renames. Setting `GATES_UNLOCKED=1` disables it.
- Gate 6 (human sign-off) cannot be enforced while I work alone.
- Submitting twice creates two records. That is REQ-4, which has its own slice. It is not a slice 1 bug.

### What gate 1 (stable) does not catch
- A test that always fails, or is always wrong, passes. It gives the same result every time.
- A rare flake can get through. A test that fails 1 run in 100 has about a 37% chance of 100 clean runs.
- It only runs test files that changed. A change to the app, the config, or a shared helper can make an untouched test flaky. The monitor for that is not built.
- It compares pass or fail, not the reason. A test that fails 100 times for two different reasons passes.
- It ignores deleted test files. Nothing checks yet that a requirement still has a test after one is removed. That is gate 4's job.
- It runs one test at a time, so it does not find tests that break each other when run in parallel.

### What gate 2 (catches the bug) does not catch
- It only proves the tests catch the bugs we planted.
- A test can fail on an unrelated assertion while a bug is on, and that still counts as a catch.
- The planted bug code under `app/` is unprotected. An edit there could make a bug easier to catch.
- If a bug makes the app hang, an assertion that waits for the screen fails when its wait runs out. That counts as a catch.
- The test runner is never told which bug is on. A test that inspects the app's process could still find out.
- The runs always go in the same order: good app, planted bug, decoy. A test that keeps a counter between runs can fail only on the second one, on an assertion that has nothing to do with the bug, and that counts as a catch.

### Both gates
- `package.json` and `playwright.config.ts` are unprotected. An edit there could weaken either gate. The gates reuse the normal Playwright config so the two cannot drift apart.
- The proofs that each gate goes red ran in throwaway copies that are now deleted. They cannot be rerun yet.
