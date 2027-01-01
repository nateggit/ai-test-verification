# Gates

Gates 1 and 2 approved by Nate on 2026-12-31. Gates 3 to 6 remain draft.

A test written by an agent merges only when every blocking gate passes. Each gate is one script in `gates/` and one required check on GitHub.

| # | Gate | Passes when |
|---|---|---|
| 1 | Stable | Every new or changed test gives the same result 100 times in a row, with retries off. A skipped test fails. So does a test marked test.fail() that does not fail. |
| 2 | Catches the bug | Each test passes on the good app and catches at least one planted bug for its requirement, and every planted bug is caught by at least one test. Caught means a failed assertion, including one that ran out of waiting. A crash or a whole-test timeout does not count. A failure in a test marked test.fail() does not count either. A test whose tag or title is missing, or whose tag and title name different requirements, fails. |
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
