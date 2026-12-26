# Misses

What the AI agent got wrong in this repo, and how it was caught. Newest first.

## 2026-12-26: the first test passed on a broken app
- **What was wrong:** the slice 1 test checked only the confirmation on the screen. It still passed when income and amount were saved swapped, and when nothing was saved at all.
- **How it was caught:** the reviewer agent found it by reading the code. Both breaks were then made on purpose, and the test passed each time.
- **Fix:** the test now finds the saved record by its reference number and checks the name, income, and amount. Both breaks now make it fail.
