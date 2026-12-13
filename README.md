# FORMA

**A multi-seller marketplace and a Playwright test framework**

[Live demo](https://marinakravchuk.github.io/forma/) · [Storefront](web/src/) · [Test cases](docs/test-cases/) · [Framework](framework/src/) · [Workflows](.github/workflows/)

FORMA models a clothing marketplace where buyers order from several sellers in one checkout. Sellers manage their own inventory and fulfil their part of each order. The application simulates payments, deliveries and refunds.

The test suite checks what happens when two tabs submit the same bag, a seller cancels part of an order, a request fails mid-checkout or a buyer switches accounts.

## Quick start

Requires Node.js 22.12 or later and npm. Run all commands from the repository root.

```sh
npm ci
npx playwright install chromium
npm run dev
```

Open [the development server](http://127.0.0.1:5173/). The account menu offers demo access for buyers and sellers. All accounts, inventory and purchases are sample data.

To run the tests directly, Playwright can start its own server.

```sh
npm run check:code
npm run test:smoke
npm test
npm run report
```

## Runtime architecture

```mermaid
flowchart LR
  UI[React storefront] -->|Development| API[Vite API middleware]
  PW[Playwright] -->|Browser actions| UI
  PW -->|Requests and setup| API
  API --> Session[Session state]
  UI -->|GitHub Pages| Local[Browser storage]
  Session --> Market[Shared marketplace rules]
  Local --> Market
```

| Module | Responsibility |
| --- | --- |
| [web](web/src/) | React views, hash routing, buyer checkout and seller dashboard |
| [shared](shared/) | Inventory, order transitions, refund calculations, seed data and types |
| [backend](backend/) | Session-scoped API handlers for development and integration testing |
| [framework](framework/src/) | Typed API client, Playwright fixtures, page objects, mocks and reporting |
| [tests](tests/) | Independent specifications and matching JSON data |
| [docs/test-cases](docs/test-cases/) | Manual steps and expected results linked by case ID |

## Test coverage

The suite contains **99 automated cases** with a matching manual case for each ID.

| Layer | Cases | Example | Risk |
| --- | ---: | --- | --- |
| [API](tests/api/) | 53 | [API-ORDER-005](docs/test-cases/API-ORDER-005.md) | Refunding delivery more than once across two sellers |
| [UI](tests/ui/) | 30 | [AUTH-006](docs/test-cases/AUTH-006.md) | Losing form data after a duplicate email error |
| [End to end](tests/e2e/) | 11 | [E2E-TABS-004](docs/test-cases/E2E-TABS-004.md) | Creating two orders for one bag |
| [Mocked](tests/mocked/) | 5 | [MOCK-CHECKOUT-003](docs/test-cases/MOCK-CHECKOUT-003.md) | Blocking a retry after an HTTP 500 response |

### Follow one case

[Manual case](docs/test-cases/E2E-TABS-004.md) → [Test data](tests/e2e/multitab/E2E-TABS-004/E2E-TABS-004.data.json) → [Playwright spec](tests/e2e/multitab/E2E-TABS-004/E2E-TABS-004.spec.ts)

Two tabs share a buyer session. Both submit checkout concurrently. The test accepts either tab as the winner, then checks the confirmation, the rejected submission and the single matching purchase in order history.

```sh
npm run test:case -- E2E-TABS-004
npm run test:debug -- E2E-TABS-004
```

The [case validator](scripts/check-step-order.mjs) checks file names, tag consistency, test data, manual references and step structure. Browser tests prepare state through the API. The entry point opens the page. Numbered steps end with assertions that describe the expected result.

### Execution and diagnostics

| Command | Scope |
| --- | --- |
| `npm run check:code` | Case validation and TypeScript checks |
| `npm test -- --grep @api` | API suite |
| `npm run test:headed` | Interactive browser run |
| `npm run test:regression` | Full CI suite with coverage and result checks |
| `npm run report` | HTML report from the default Playwright run |
| `npx playwright show-report ci-results/full/report` | HTML report from the regression run |

Browser tests tagged `@screenshots` attach step evidence. Failed browser runs retain traces, video and screenshots. The CI runner rejects incomplete coverage, failures, flaky outcomes and skipped tests.

## Continuous integration

| Workflow | Trigger | Scope |
| --- | --- | --- |
| [Test code review](.github/workflows/case-quality.yml) | Pull request, submitted review or manual run | Static checks for test structure and types |
| [Branch QA](.github/workflows/branch-qa.yml) | Manual run with a case ID | One test on the GitHub runner or an API-enabled QA deployment |
| [Product checks](.github/workflows/forma.yml) | Push to `main`, nightly schedule or manual run | Regression or a selected suite. A successful push also verifies the compiled storefront with the API enabled |
| [GitHub Pages](.github/workflows/pages.yml) | After successful delivery checks on `main` or a manual run on `main` | Build and test the static storefront, then publish. Manual deployments run regression first |

Branch QA starts a temporary storefront and API on the GitHub runner by default. To use a deployed environment, select `qa`. This option reads `FORMA_QA_BASE_URL` from the `qa` environment. It expects an HTTPS origin serving both the storefront and the FORMA API.

## Static deployment

```sh
npm run build
npm run check:pages
npm run preview
```

[Local preview](http://127.0.0.1:4174/) serves the contents of `web/dist/`. The GitHub Pages build uses relative assets and browser storage. The static check opens the catalog under `/forma/`, decodes a product image and signs in as a demo buyer with external requests blocked.

The Pages publishing source is GitHub Actions. Only `web/dist/` is deployed. The API, test fixtures and reports stay outside the published storefront.
