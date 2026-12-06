# SIS 3 — CI pipeline for Playwright

**Student:** Kabdoldayev Abzal · Software Testing and Debugging · KBTU 2026

Playwright + TypeScript end-to-end tests (from SIS 2) for the demo shop
<https://practicesoftwaretesting.com>, run automatically by GitHub Actions.

## Tests

5 suites, 15 tests, Chromium. Locators use the site's `data-test` attributes.

| Suite | File | Tests |
|---|---|---|
| Login | `tests/login.spec.ts` | valid login, wrong password, empty form |
| Search | `tests/search.spec.ts` | search "pliers", no results, reset |
| Sorting | `tests/sorting.spec.ts` | name A–Z, price ↑, price ↓ |
| Product page + cart | `tests/cart.spec.ts` | add 1, add 3, cart page |
| Contact form | `tests/contact.spec.ts` | valid form, empty form, invalid email |

## CI

[![Playwright Tests](https://github.com/<OWNER>/<REPO>/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/<OWNER>/<REPO>/actions/workflows/playwright.yml)

**CI system:** GitHub Actions. It is built into GitHub, where the repository already lives. It needs no own
server, is free for public repositories and supports matrix jobs for sharding.

**Pipeline** (`.github/workflows/playwright.yml`):
- runs on every push (any branch) and every pull request, plus manual runs (`workflow_dispatch`);
- `npm ci` with the npm cache (`actions/setup-node`, `cache: npm`); Chromium installed with system
  dependencies (`npx playwright install --with-deps chromium`);
- the full Playwright suite, with no `--grep` or `--project` filters, split into 4 shards (`--shard=i/4`) that run in parallel;
- the `merge-reports` job merges the shards' blob reports into one HTML report and one JUnit file;
- artefacts: `playwright-report` (HTML), `test-results-1..4` (traces, screenshots, videos, JUnit),
  `junit-report`; kept for **14 days**.

**CI settings** (`playwright.config.ts`, active when `CI=true`): `forbidOnly: true`, `retries: 2`,
`workers: 2`, reporters `list` + `blob` + `junit` (`reports/junit.xml`), `trace: 'on-first-retry'`.

**Configuration and secrets:** `BASE_URL` comes from *Settings → Secrets and variables → Actions → Variables*.
`USER_EMAIL` / `USER_PASSWORD` come from *Secrets*. If they are not set, the tests use the site's public
demo account.

### Runtime

| Configuration | Total run time | Run tests step (slowest shard) | Run |
|---|---|---|---|
| 1 job, no sharding | <X min Y s> | <X min Y s> | [run](<LINK>) |
| 4 shards + merge | <X min Y s> | <X min Y s> | [run](<LINK>) |

Median of 3 runs started with *Run workflow* (`workflow_dispatch`).
**Conclusion:** <ONE SENTENCE, e.g. "The test step became N× faster, but the total time dropped only a little,
because every shard repeats about 1 minute of setup (checkout, npm ci, browser install) and the merge job adds
about 30 s; sharding pays off on a bigger suite.">

### Running locally

```bash
npm ci
npx playwright install --with-deps chromium
npx playwright test                  # normal mode, HTML report
CI=true npx playwright test          # CI mode: forbidOnly, retries, blob + junit
npx playwright show-report
```

Shards and merge locally:

```bash
mkdir -p all-blob-reports
CI=true npx playwright test --shard=1/2 && cp blob-report/*.zip all-blob-reports/
CI=true npx playwright test --shard=2/2 && cp blob-report/*.zip all-blob-reports/
npx playwright merge-reports --config merge.config.ts ./all-blob-reports
```

## AI use

See [AI_APPENDIX.md](AI_APPENDIX.md).
