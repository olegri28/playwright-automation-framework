# Playwright UI & API Test Automation

[![Playwright tests](https://github.com/olegri28/playwright-automation-framework/actions/workflows/playwright.yml/badge.svg?branch=main)](https://github.com/olegri28/playwright-automation-framework/actions/workflows/playwright.yml)

UI and API test automation built with Playwright Test and strict TypeScript.
The suite tests two public demo services:
[TodoMVC](https://demo.playwright.dev/todomvc/) for UI and
[JSONPlaceholder](https://jsonplaceholder.typicode.com/) for API.
No credentials, proprietary code, or paid services are required.

![Playwright HTML report showing the UI tests passing](docs/report.png)

*Excerpt of the HTML report from a local run: 24 tests, all passed.*

## What This Project Demonstrates

- **UI automation with Page Object Model:** a single `TodoPage` object holds
  locators and user actions; a custom Playwright fixture provides it to each test.
- **API testing with Playwright `APIRequestContext`:** `GET`, `POST`, `PUT`,
  `PATCH`, and `DELETE` requests with checks of status codes, `Content-Type`,
  response structure, and field values.
- **Negative and boundary test design:** invalid and out-of-range post IDs, the
  last valid ID, an empty filter result, an update of a nonexistent post, and
  whitespace-only UI input. Expected results are based on the service's
  observed behavior.
- **Strict TypeScript:** strict compiler settings, typed test data, and
  assertion functions that validate API JSON before it is treated as typed data.
- **CI with GitHub Actions:** type checking, the full test run, and downloadable
  HTML reports, screenshots, and traces.

## Quick Start

Requires Node.js 24 and npm.

```bash
nvm use                          # optional; reads .nvmrc
npm ci
npx playwright install chromium
npm test                         # runs all UI and API tests
npm run report                   # opens the HTML report
```

On Debian or Ubuntu, if Chromium's system libraries are missing, use
`npx playwright install --with-deps chromium` instead. The `--with-deps` option
installs system packages through `sudo apt-get`, so it does not work on other
Linux distributions.

API tests do not need a browser, so `npm run test:api` works without the
Chromium install step.

## Test Coverage

24 tests: 10 UI and 14 API.

**UI – TodoMVC (10 tests)**

| Scenario | Checks |
|---|---|
| Add a todo | Title, unchecked state, "1 item left" count, input cleared |
| Complete a todo | Todo marked completed; the other item stays active |
| Edit a todo | New title replaces the old one; the other item is unchanged |
| Toggle all | All todos marked completed; counter changes from "2 items left" to "0 items left" |
| Clear completed | Completed todos are removed; the active one stays |
| Reload the page | Todos and their completed state are kept |
| Delete a todo | Only the selected todo is removed |
| Active filter | Shows only active todos, then restores All |
| Completed filter | Shows only completed todos, then restores All |
| **Negative:** whitespace-only input | No blank todo is created; a valid todo added afterwards is the only item |

**API – JSONPlaceholder `/posts` (14 tests)**

| Request | Expected result |
|---|---|
| `GET /posts` | 200, JSON `Content-Type`, non-empty list, valid structure for every post, unique positive IDs |
| `GET /posts/1` | 200, requested post and owner |
| **Boundary:** `GET /posts/100` (last ID) | 200, valid post with `id` 100 |
| `POST /posts` | 201, submitted fields returned, positive integer ID |
| `PUT /posts/1` | 200, replaced post returned with `id` 1 |
| `PATCH /posts/1` | 200, only the title differs from the original post |
| `DELETE /posts/1` | 200, `{}` |
| **Negative:** `PUT /posts/999999` | 404, `{}` |
| **Negative:** `GET /posts/999999` | 404, `{}` |
| **Negative / boundary:** `GET /posts/0`, `/posts/101`, `/posts/abc` (3 separate tests) | 404, `{}` |
| `GET /posts?userId=1` | 200, only that user's posts |
| **Negative:** `GET /posts?userId=999999` | 200, `[]` |

## Project Structure

```text
.github/workflows/
  playwright.yml        # CI: install, type-check, test, upload artifacts
docs/
  report.png            # HTML report screenshot used in this README
fixtures/
  ui.fixture.ts         # todoPage fixture: creates the page object and opens TodoMVC
pages/
  todo.page.ts          # TodoMVC locators and user actions
test-data/
  posts.ts              # Post type and API test data (IDs, user IDs, new post)
  todos.ts              # Todo titles
tests/
  api/posts.spec.ts     # JSONPlaceholder /posts tests
  ui/todo.spec.ts       # TodoMVC tests
utils/
  api-assertions.ts     # expectPost / expectPosts response structure checks
.nvmrc                  # Node.js 24
package.json
package-lock.json
playwright.config.ts    # ui-chromium and api projects
tsconfig.json
```

## Running Tests

| Command | Description |
|---|---|
| `npm test` | All tests (UI and API) in parallel |
| `npm run test:ui` | TodoMVC tests (`ui-chromium` project) |
| `npm run test:api` | JSONPlaceholder tests (`api` project) |
| `npm run test:headed` | UI tests in a visible browser |
| `npm run typecheck` | TypeScript check (`tsc --noEmit`) |
| `npm run report` | Open the last HTML report |

Playwright CLI options can be passed after `--`, for example
`npm run test:ui -- --debug` or `npm test -- --workers=2`.

Timeouts: 30 s per test, 5 s per retrying assertion, 10 s per action, and
15 s per navigation.

## Reports and Debugging

- **HTML report:** with the default configuration, written to
  `playwright-report/` after both passing and failing runs. Each run overwrites
  the previous report. It does not open automatically. Passing a custom
  `--reporter` on the command line replaces the configured reporters, so no
  HTML report is written. View it with `npm run report`.
- **Screenshots:** taken when a UI test fails and saved in `test-results/`.
  API tests have no page, so they produce no screenshots.
- **Traces:** recorded on the first retry. Retries are enabled only in CI, so
  CI failures include a trace in `test-results/<test-folder>-retry1/trace.zip`.
  To record traces locally, run `npm run test:ui -- --trace=on`.
  Open a trace with `npx playwright show-trace <path-to-trace.zip>`.

`playwright-report/` and `test-results/` are excluded from Git.

## Continuous Integration

The workflow in [`.github/workflows/playwright.yml`](.github/workflows/playwright.yml)
runs on pushes to `main`, pull requests, and manual dispatch. A newer run for
the same branch or pull request cancels the one in progress.

Steps on `ubuntu-latest` (15-minute job timeout):

1. Check out the code (read-only token, credentials not persisted).
2. Set up the Node.js version from `.nvmrc`, with npm caching.
3. `npm ci`
4. `npx playwright install --with-deps chromium`
5. `npm run typecheck`
6. `npm test` — in CI, Playwright uses 1 retry and 2 workers, and fails the run
   if a `test.only` is committed.
7. Upload `playwright-report/` and `test-results/` as the `playwright-results`
   artifact, kept for 14 days. This also runs when tests fail; it is skipped
   only if the workflow is cancelled.

To view a CI report, download and extract the artifact, then run
`npx playwright show-report <path-to-playwright-report>`.

## Design Decisions

- **Two Playwright projects in one config:** `ui-chromium` and `api` have their
  own test folders and base URLs, and can run together or separately.
- **Thin page object:** `TodoPage` holds locators and actions only; assertions
  stay in the tests. There is no base page or generic API client, because this
  project is too small to need them.
- **Fixture instead of `beforeEach`:** the `todoPage` fixture builds on
  Playwright's built-in `page` fixture, which gives every test a new browser
  context. Todo data therefore never leaks between tests, whether they run in
  sequence or in parallel.
- **Reliable locators and auto-waiting:** test IDs, roles, and the input
  placeholder; Playwright's retrying assertions instead of fixed waits.
- **Runtime checks for API data:** responses are read as `unknown` and checked by
  `expectPost` / `expectPosts` before TypeScript treats them as `Post` objects.
  These are response structure checks, not consumer-driven contract tests.
- **Retries only in CI:** local failures appear immediately; in CI one retry
  records a trace, and the HTML report marks tests that passed only on retry.
- **Minimal dependencies:** `@playwright/test`, `typescript`, and `@types/node`.

## Known Limitations

- **Live services:** tests call the real TodoMVC and JSONPlaceholder sites, so
  outages, rate limits, or upstream changes can fail the suite.
- **Fixed JSONPlaceholder dataset:** the boundary tests assume exactly 100
  posts (IDs 1–100). If the dataset changes, they will fail.
- **Observed API behavior, not REST best practice:** the service returns 404
  for non-numeric IDs such as `abc` (not 400) and `200 []` for unknown user IDs.
  The tests assert this observed behavior.
- **Simulated writes:** JSONPlaceholder does not persist `POST`, `PUT`, `PATCH`,
  or `DELETE` changes, so these tests check only the response. They cannot
  verify that a change was stored, and input-validation failures cannot be
  tested.
- **Chromium only:** UI tests run on desktop Chromium; other browsers, mobile,
  visual, accessibility, and performance testing are out of scope.
- **Unique todo titles:** the page object finds todo items by title, which
  assumes titles are unique within a test.
