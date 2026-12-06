# AI appendix

**Tool:** Claude (claude.ai), model: <EXACT MODEL NAME>, date: <DATE>

## Prompts (exact text)

```
<PASTE YOUR PROMPT 1>
```

```
<PASTE YOUR PROMPT 2>
```

## Raw output

<PASTE THE AI ANSWER WITHOUT CHANGES, OR LINK TO A FILE>

## What I reviewed and changed

| # | AI output | My change | Why |
|---|---|---|---|
| 1 | Tests used `process.env.X ?? 'default'` | Changed to `\|\|` | An unset GitHub secret arrives as an empty string; `??` does not fall back for `""`, so login would run with an empty email |
| 2 | Toast checked with `getByRole('alert')` | `getByText('Product added to shopping cart')` | Two alerts can be on the page at once, so the role locator can match more than one element |
| 3 | Sorting checked once after the API response | `expect.poll` until the list is sorted | The response comes before Angular re-renders the list, so the check could read the old order (flaky) |
| 4 | Cart title checked with `toHaveText(name)` | `toContainText(name)` | The cart cell adds a `&nbsp;` and a discount label after the name |
| 5 | <YOUR OWN CHANGE> | | |

## How I checked

- Compared every `data-test` locator and UI text with the Toolshop source code
  (github.com/testsmith-io/practice-software-testing, `sprint5/UI`).
- Ran `CI=true npx playwright test` locally and checked that `blob-report/` and `reports/junit.xml` exist.
- Added a temporary `test.only` and confirmed that the CI-mode run fails.
