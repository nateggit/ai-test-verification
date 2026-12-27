# Misses

What the AI agent got wrong in this repo, and how it was caught. Newest first.

## 2026-12-26: the first test passed on a broken app
- **What was wrong:** the slice 1 test checked only the confirmation on the screen. It still passed when income and amount were saved swapped, and when nothing was saved at all.
- **How it was caught:** the reviewer agent found it by reading the code. Both breaks were then made on purpose, and the test passed each time.
- **Fix:** the test now finds the saved record by its reference number and checks the name, income, and amount. Both breaks now make it fail.

## Known limits
- Two test runs at once collide on port 3101. The second one stops with an error.
- The protect-gates hook blocks the Edit and Write tools, but not shell edits or renames. Setting `GATES_UNLOCKED=1` disables it.
- Gate 6 (human sign-off) cannot be enforced while I work alone.
- Submitting twice creates two records. That is REQ-4, which has its own slice. It is not a slice 1 bug.
