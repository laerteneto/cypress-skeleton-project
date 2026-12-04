# AGENTS.md

Instructions for AI coding agents (Claude Code, Cursor, GitHub Copilot, Codex…) working in this repository.
Humans: the same rules are explained in more detail in [README.md](README.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## Project

End-to-end test suite built with **Cypress 16**, **pnpm** and **Node.js 24** (see `.nvmrc`).
The suite tests a web application; it is not an application itself.

<!-- <init:in-app> -->

The suite lives in `e2e/` inside the application's repository and has its own `package.json`, lockfile, ESLint,
Prettier and TypeScript setup. Run every command below from `e2e/`, and keep suite changes inside it (the CI files
at the repository root are the exception). Do not add the suite's dependencies to the app's `package.json`.

<!-- </init:in-app> -->

## Commands

| Task                                 | Command                                         |
| ------------------------------------ | ----------------------------------------------- |
| Install                              | `pnpm install`                                  |
| Run every check CI runs (fast)       | `pnpm verify` (Prettier + ESLint + type check)  |
| Run one spec headless                | `pnpm cypress run --spec cypress/e2e/<path>`    |
| Run by tag                           | `pnpm cypress run --expose grepTags=@smoke`     |
| Run against another environment      | `pnpm cypress run --expose environment=staging` |
| Open the interactive runner (humans) | `pnpm cy:open`                                  |

Before you say a change is done: run `pnpm verify` and the specs you touched, and report the real result.

## Where things go

| What                                        | Where                                                                |
| ------------------------------------------- | -------------------------------------------------------------------- |
| Specs, grouped by area                      | `cypress/e2e/<area>/<feature>.cy.ts` (kebab-case, one feature each)  |
| Page/feature abstractions                   | See [Test structure](#test-structure)                                |
| Cross-cutting commands (login, network…)    | `cypress/support/commands/` + signature in `support/index.d.ts`      |
| Generic assertions (sorting, downloads…)    | `cypress/support/utils/assertions.ts`                                |
| Test data builders (random, unique data)    | `cypress/support/factories/` (e.g. `buildUser({ password: '' })`)    |
| Static test data (data-driven rows, stubs)  | `cypress/fixtures/` (imported as JSON or used with `cy.intercept()`) |
| Node-side code (tasks, config, reporters)   | `cypress/plugins/`                                                   |
| Target environments (URLs, safety switches) | `cypress/config/environments.mts`                                    |

## Conventions (follow them in every change)

- **Selectors**, in order of preference: `cy.getByRole(role, { name })` → `cy.getByDataCy('…')` → `#id`.
  Never XPath, long CSS chains, generated class names or nth-child. Selectors never appear in specs
  (checking visible text with `cy.contains('…')` is fine).
- **No fixed waits.** Never `cy.wait(<ms>)`. Wait on `cy.intercept()` aliases (`cy.wait('@createOrder')`) or on
  assertions (Cypress retries them).
- **Authentication:** `cy.login()` is an app action (API login cached with `cy.session`). Use it to set up every test
  that is not testing the login screen itself.
- **Secrets** (passwords, tokens) are read with `cy.env(['KEY'])` and typed with `{ log: false }`.
  Public settings are read with `Cypress.expose('key')`. `Cypress.env()` was removed in Cypress 16: never use it.
- **Independent tests:** each `it` sets up its own state; never rely on test order or data from another test.
  Use factories for unique data and fixtures for fixed data sets.
- **Tags:** every `describe` gets tags from the `TestTag` union in `cypress/support/index.d.ts`
  (`@smoke` = critical paths that run on every pull request). Add new tags to that union first.
- **No `.only` / `.skip`** in committed code (ESLint blocks them). Use tags or `requiredTags` instead.

<!-- <init:ts> -->

- TypeScript is strict: no `any`, no non-null assertions, no `@ts-ignore`. Fix the type instead.

<!-- </init:ts> -->

## Test structure

<!-- <init:template> -->

This template ships three interchangeable structures, each with its own version of the login example
(`login.cy.ts`, `login.functional.cy.ts`, `login.commands.cy.ts`). `pnpm run init` keeps the one the team picks
and removes this paragraph and the other two sections below.

<!-- </init:template> -->
<!-- <init:pom> -->

This project uses **page objects**.

- One class per page (or large reusable component) in `cypress/support/pages/`, extending `BasePage`
  (`super('/path')` gives `visit()` and `assertIsOpen()`).
- Selectors are private fields (`readonly #loginButton = () => cy.getByRole('button', { name: 'Log in' })`).
- Methods do one user-level thing (`submitCredentials(u, p)`) or assert one outcome (`assertErrorShown(msg)`) and
  return `this`, so specs chain them: `loginPage.visit().submitCredentials(u, p)`. Never `cy.wrap` a page object.
- Register every page as a singleton in `cypress/support/pages/index.ts` and import it from there.
- Smallest example: `cypress/support/pages/HomePage.ts`.

<!-- <init:examples> -->

- Full example: `cypress/support/pages/LoginPage.ts` used by `cypress/e2e/ui/login.cy.ts`.

<!-- </init:examples> -->

<!-- </init:pom> -->
<!-- <init:functional> -->

This project uses **functional helpers**.

- One module per feature or page in `cypress/support/actions/` (`login.ts`, `secure-area.ts`), made of plain
  exported functions. No classes, no shared state.
- Selectors live in a private (non-exported) `selectors` map at the top of the module.
- Functions do one user-level thing (`submitCredentials(u, p)`, `visitLogin()`) or assert one outcome
  (`assertLoginError(msg)`, `assertOnLoginPage()`). Specs import exactly the functions they use.
- Smallest example: `cypress/support/actions/home.ts`.

<!-- <init:examples> -->

- Full example: `cypress/support/actions/login.ts` used by `cypress/e2e/ui/login.cy.ts`.

<!-- </init:examples> -->

<!-- </init:functional> -->
<!-- <init:commands> -->

This project uses **custom commands only**.

- Application commands live in `cypress/support/commands/app/`, one file per feature or page, imported from
  `cypress/support/e2e.ts`. Each one needs a typed signature in `cypress/support/index.d.ts`.
- Selectors live in a private `selectors` map inside the command file.
- Commands do one user-level thing (`cy.submitCredentials(u, p)`) or assert one outcome (`cy.assertLoginError(msg)`).
  Specs navigate with `cy.visit()` and check URLs with `cy.location('pathname')`.
- Do not override built-in commands, and keep names specific (`cy.submitCredentials`, not `cy.submit`).
- Smallest example: `cypress/support/commands/app/home.ts`.

<!-- <init:examples> -->

- Full example: `cypress/support/commands/app/login.ts` used by `cypress/e2e/ui/login.cy.ts`.

<!-- </init:examples> -->

<!-- </init:commands> -->

Cross-cutting commands (`cy.login()`, `cy.getByDataCy()`, `cy.setNetworkConditions()`, `cy.checkAccessibility()`)
are shared by every structure and stay in `cypress/support/commands/`.

## CI pipeline contract

Every CI file in this project implements the same contract. Follow it when changing the pipeline or porting it to
another provider (Azure DevOps, Jenkins, CircleCI…). The existing pipeline file is the reference implementation.

| Job             | When                               | Commands                                                                          |
| --------------- | ---------------------------------- | --------------------------------------------------------------------------------- |
| Static analysis | Every pull request and `main` push | `pnpm install --frozen-lockfile` (`CYPRESS_INSTALL_BINARY=0`), then `pnpm verify` |
| E2E             | After static analysis passes       | `pnpm cypress run --browser <browser>`, split across machines (below)             |
| Nightly         | Scheduled, weekdays                | Full suite once per browser: chrome, firefox, edge                                |
| Audit           | Scheduled, with the nightly run    | `pnpm audit --audit-level high`                                                   |

- **Runtime:** the `cypress/browsers` Docker image whose Node.js major matches `.nvmrc`, or a machine with that
  Node.js version and the browsers installed. Enable pnpm with `corepack enable`.
- **Pull requests** run only `@smoke`: add `--expose grepTags=@smoke`. `main` runs everything.
- **Splitting without Cypress Cloud:** set `SPLIT=<machine count>` and `SPLIT_INDEX=<0-based index>` on each
  machine (cypress-split). With Cypress Cloud: `--record --parallel --group <browser>` and the
  `CYPRESS_RECORD_KEY` secret.
- **Secrets:** expose the app credentials as `CYPRESS_APP_USERNAME` / `CYPRESS_APP_PASSWORD`. Optional settings:
  `TEST_ENV` (environment name), `CYPRESS_BASE_URL` (overrides the environment's URL).
- **Caching:** the pnpm store (key: `pnpm-lock.yaml`) and the Cypress binary (`CYPRESS_CACHE_FOLDER`).
- **Results:** publish `cypress/reports/junit/*.xml` as test results; keep `cypress/reports/`,
  `cypress/screenshots/` and `cypress/videos/` as artifacts for 14 days. Flaky tests are listed in
  `cypress/reports/flaky-tests.json` and in the run log.

<!-- <init:in-app> -->

In this repository the CI files live at the root and run from `e2e/` (the paths above are relative to it), only
when `e2e/` or the CI file changes. E2E jobs start the app from the repository root in the background, then wait
for its URL with `pnpm exec wait-on`, before running Cypress.

<!-- </init:in-app> -->

<!-- <init:ai-skills> -->

## Cypress AI skills

The official Cypress skills are installed in `.claude/skills/` (Claude Code) and `.agents/skills/` (Cursor, Copilot):

- `cypress-author`: write, update or fix tests.
- `cypress-explain`: explain or review existing tests.
- `cypress-tap`: run specs and debug failures against a live `cypress open --headless` session.
- `cypress-docs`: answer questions from the official Cypress documentation.
- `cypress-cloud-cli`: triage recorded Cypress Cloud runs (needs a Cloud login).

When a skill's generic advice conflicts with this file (for example the test structure), this file wins.
Do not edit the skill files; update them with `pnpm ai:skills:update`.

<!-- </init:ai-skills> -->
