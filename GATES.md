# Gates

DRAFT: not approved by Nate yet.

A test written by an agent merges only when every blocking gate passes. Each gate is one script in `gates/` and one required check on GitHub.

| # | Gate | Passes when |
|---|---|---|
| 1 | Stable | Every new or changed test gives the same result 100 times in a row, with retries off. |
| 2 | Catches the bug | The test passes on the good app and fails when its planted bug is switched on. |
| 3 | Coverage holds | Code coverage is not lower than on `main`. |
| 4 | Traceable | Every test names a requirement in SPEC.md, and every requirement in the slice has a test. |
| 5 | Not slower | No API call is more than 3% slower than on `main`. Reports only in version 1. |
| 6 | Human sign-off | Nate has read the change and merges it himself. |

## Prove the gates
A gate counts as built only when a linked pull request shows it going red for the right reason.

## Known limits
- Gate 1 proves a test is consistent. It does not prove the test is right. Gate 2 covers that.
- Gate 2 only proves the test catches the bugs we planted.
- Gate 5 is advisory because shared GitHub runners may vary by more than 3% on their own. Measure that noise before it blocks anything.
- Gate 6 is a habit backed by a rule, not proof. GitHub does not let an author approve their own pull request, and Nate works alone here.
