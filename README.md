# Cypress E2E test suite

[![CI](https://github.com/laerteneto/cypress-skeleton-project/actions/workflows/ci.yml/badge.svg)](https://github.com/laerteneto/cypress-skeleton-project/actions/workflows/ci.yml)
[![Cypress](https://img.shields.io/badge/tested%20with-Cypress%2016-04C38E.svg)](https://www.cypress.io/)
[![pnpm](https://img.shields.io/badge/maintained%20with-pnpm-F69220.svg)](https://pnpm.io/)

<!-- <init:template> -->

A production-ready starting point for end-to-end testing with Cypress. Start a new test project from it in
minutes, in **TypeScript or JavaScript**, with CI, reporting, code quality gates and AI tooling already wired up.

## Highlights

- **Cypress 16** with TypeScript (or JavaScript with type checking), data factories and fixtures
- **Your choice of test structure**: page objects, functional helpers, or custom commands only
- **Environment management** with a safety switch that refuses to run against protected environments
- **Test tags** (`@smoke`, `@regression`…) with typo-proof typing; pull requests run `@smoke`, `main` runs everything
- **GitHub Actions**: static analysis, parallel E2E runs, JUnit + HTML reports, flaky-test detection, nightly
  cross-browser regression, CodeQL and dependency review
- **Parallelization your way**: free with `cypress-split`, or Cypress Cloud (recording, Test Replay, smart balancing)
- **Quality gates**: Prettier, ESLint (type-aware), `tsc`, Husky + lint-staged, Conventional Commits
- **Dependabot**: weekly grouped updates, at most 5 open pull requests
- **AI-ready**: official Cypress agent skills, `AGENTS.md` conventions, optional `cy.prompt()` and AI pull request review

## Start a new project from this template

1. Click **Use this template → Create a new repository** on GitHub (or clone it).
2. Install and run the setup wizard:

   ```bash
   corepack enable
   pnpm install
   pnpm run init
   ```

   The wizard asks for:

   | Question           | Options                                                                         |
   | ------------------ | ------------------------------------------------------------------------------- |
   | Owner              | Company or team: `package.json` author and an all-rights-reserved `LICENSE`     |
   | Language           | TypeScript (recommended) or JavaScript (still type-checked via `checkJs`)       |
   | Test structure     | Page objects, functional helpers, or custom commands only (see `AGENTS.md`)     |
   | CI parallelization | Free `cypress-split`, or Cypress Cloud                                          |
   | Staging URL        | Written to `cypress/config/environments.mts`                                    |
   | Examples           | Keep or remove the demo specs (they run against a public demo site)             |
   | Modules            | Accessibility (axe-core), `cy.prompt()` example (Cloud only), Cypress AI skills |
   | Security scans     | Keep CodeQL and dependency review (private repos need GitHub Advanced Security) |

   It removes what you did not pick (files, dependencies, CI jobs and these template instructions), replaces the
   template's open-source licence and author with your own, points the CI badge at your repository, then
   reinstalls. Every question has a flag for scripted use: `pnpm run init --help`.

3. Commit the result and push. Then follow [CI setup](#ci-setup).

<!-- </init:template> -->

## Requirements

- Node.js 22, 24 or 26 (`.nvmrc` pins 24): `nvm use`
- pnpm, through Corepack: `corepack enable` (the version is pinned in `package.json`)

## Quick start

```bash
pnpm install                                  # also installs the Cypress binary and git hooks
cp cypress.env.example.json cypress.env.json  # local secrets (git-ignored)
pnpm cy:open                                  # interactive runner
```

Fill in `cypress.env.json` with your test user. Values left empty fall back to the environment's `publicDefaults`
(the demo site's published user), so the example specs run without any secrets.

## Project structure

```text
cypress/
├── config/environments.mts   # target environments (URLs, safety switch)
├── e2e/                      # specs, grouped by area: *.cy.ts
├── fixtures/                 # static test data
├── plugins/                  # Node-side code: environment, tasks, reporters, flaky-test report
├── support/
│   ├── commands/             # custom commands (login, network, accessibility, selectors)
│   ├── factories/            # random test data builders (faker)
│   ├── pages/                # page objects
│   ├── utils/                # small helpers
│   ├── e2e.ts                # global setup, loaded before every spec
│   └── index.d.ts            # types for custom commands and test tags
└── types/                    # shared type declarations
cypress.config.mts            # Cypress configuration
```

## Running tests

| Command              | What it does                                                   |
| -------------------- | -------------------------------------------------------------- |
| `pnpm cy:open`       | Interactive runner (Chrome)                                    |
| `pnpm cy:run`        | All specs, headless (Electron is deprecated: pass `--browser`) |
| `pnpm cy:run:chrome` | All specs in Chrome (also `:firefox`, `:edge`)                 |
| `pnpm cy:smoke`      | Only tests tagged `@smoke`                                     |
| `pnpm clean`         | Delete reports, screenshots, videos and downloads              |

<!-- <init:ai-prompt> -->

`pnpm cy:ai` runs only the `cy.prompt()` tests. They are excluded from every other run because they need a
Cypress Cloud login and count against your Cloud plan.

<!-- </init:ai-prompt> -->

Useful options (combine freely):

```bash
pnpm cypress run --browser chrome --spec "cypress/e2e/ui/**"     # a folder
pnpm cypress run --expose grepTags=@api                           # by tag
pnpm cypress run --expose grepTags="@smoke+@auth"                 # tests with both tags
pnpm cypress run --expose grep="login"                            # by title
pnpm cypress run --expose environment=staging                     # another environment
```

### Environments

Environments are defined in `cypress/config/environments.mts`. Pick one with `--expose environment=<name>` or the
`TEST_ENV` variable. An environment with `allowTests: false` (production by default) refuses to run, so nobody
runs destructive tests against it by accident. `CYPRESS_BASE_URL` overrides the URL, for example for per-PR preview
deployments.

### Secrets

| Where     | How                                                                       |
| --------- | ------------------------------------------------------------------------- |
| Local     | `cypress.env.json` (git-ignored), copied from `cypress.env.example.json`  |
| CI        | Repository secrets, exposed to Cypress as `CYPRESS_<NAME>`                |
| Test code | `cy.env(['APP_PASSWORD'])` (never `Cypress.env()`, removed in Cypress 16) |

Public settings (feature flags, API URL) go in the `expose` section of the config and are read with
`Cypress.expose('key')`.

## Writing tests

The conventions are in [AGENTS.md](AGENTS.md) and walkthroughs in [CONTRIBUTING.md](CONTRIBUTING.md). In short:

- Select elements with `cy.getByRole()` or `cy.getByDataCy()`; never XPath or long CSS chains.
- Never `cy.wait(<ms>)`: wait on `cy.intercept()` aliases or assertions.
- Log in with `cy.login()` (cached API session) unless the test is about the login screen.
- Keep tests independent and tag every `describe` (`@smoke` only for critical paths).

## Reports

Each run writes to `cypress/reports/`:

| Report             | Path                               | Used by                                 |
| ------------------ | ---------------------------------- | --------------------------------------- |
| HTML (Mochawesome) | `cypress/reports/html/index.html`  | People: screenshots and videos embedded |
| JUnit XML          | `cypress/reports/junit/*.xml`      | CI annotations, test management tools   |
| Flaky tests        | `cypress/reports/flaky-tests.json` | CI job summary                          |

Merge the JUnit files into one with `pnpm report:junit`.

## Code quality

| Check      | Command             | Runs in                       |
| ---------- | ------------------- | ----------------------------- |
| Prettier   | `pnpm format:check` | CI, pre-commit (staged files) |
| ESLint     | `pnpm lint`         | CI, pre-commit (staged files) |
| TypeScript | `pnpm typecheck`    | CI, pre-push                  |
| All three  | `pnpm verify`       | Run it before every push      |

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org) (checked by a git hook).

## CI/CD

| Workflow                | Trigger                         | What it does                                                     |
| ----------------------- | ------------------------------- | ---------------------------------------------------------------- |
| `ci.yml`                | Pull requests, pushes to `main` | Static analysis → E2E (in parallel) → report                     |
| `nightly.yml`           | Weekdays 03:00 UTC, manual      | Full suite on Chrome, Firefox and Edge; dependency audit         |
| `codeql.yml`            | Pull requests, weekly           | Security analysis of the code and of the workflows               |
| `dependency-review.yml` | Pull requests                   | Blocks new dependencies with known high/critical vulnerabilities |
| `ai-review.yml`         | Pull requests (opt-in)          | Claude reviews test changes against `AGENTS.md`                  |

<!-- <init:code-security> -->

CodeQL and dependency review are free on public repositories; private repositories need GitHub Advanced Security
(Code Security). Without it, delete both workflow files.

<!-- </init:code-security> -->

Pull requests run the `@smoke` tests; pushes to `main` run the full suite. **Run workflow** on the CI workflow lets
you choose the browser, tags and environment.

### CI setup

In **Settings → Secrets and variables → Actions**:

| Name                | Type     | Needed for                                                |
| ------------------- | -------- | --------------------------------------------------------- |
| `APP_USERNAME`      | Secret   | Credentials of the test user (`cy.env(['APP_USERNAME'])`) |
| `APP_PASSWORD`      | Secret   | Credentials of the test user                              |
| `TEST_ENV`          | Variable | Default environment for CI runs (optional)                |
| `AI_REVIEW_ENABLED` | Variable | `true` turns on the AI review workflow                    |
| `ANTHROPIC_API_KEY` | Secret   | AI review workflow                                        |

<!-- <init:cloud> -->

Cypress Cloud also needs the `CYPRESS_RECORD_KEY` secret and, unless the project id is in `cypress.config.mts`,
the `CYPRESS_PROJECT_ID` variable (both in the Cloud project settings).

<!-- </init:cloud> -->
<!-- <init:template> -->

`CYPRESS_CLOUD_ENABLED` (variable, `true`) turns on the Cypress Cloud job in this template repository. Projects
created with `pnpm run init` keep only the job they chose.

<!-- </init:template> -->

Recommended branch protection for `main` (**Settings → Rules → Rulesets**):

- Require a pull request with at least one approval, and review from Code Owners.
- Require status checks: `Static analysis`, the `E2E` jobs and `Test report`.
- Require branches to be up to date and block force pushes.

### Parallelization: cypress-split or Cypress Cloud

|                    | cypress-split (default)          | Cypress Cloud                                  |
| ------------------ | -------------------------------- | ---------------------------------------------- |
| Cost               | Free                             | Free tier, then paid plans                     |
| Spec balancing     | Even split by file               | By historical duration                         |
| Debugging failures | Screenshots, videos, HTML report | Test Replay (DOM, network, console), analytics |
| AI features        | Agent skills                     | `cy.prompt()`, Cloud MCP for agents            |

Increase the `container` list in `ci.yml` as the suite grows.

### Dependency updates

Dependabot (`.github/dependabot.yml`) checks npm packages and GitHub Actions every Monday, groups related
updates into one pull request (Cypress, lint tooling, TypeScript tooling, minor/patch), and keeps at most **5**
open pull requests. Actions are pinned to commit SHAs, which Dependabot also updates.

## AI tooling

<!-- <init:ai-skills> -->

- **Cypress agent skills** (official, from [cypress-io/ai-toolkit](https://github.com/cypress-io/ai-toolkit)) in
  `.claude/skills/` and `.agents/skills/`, so Claude Code, Cursor and GitHub Copilot use them automatically.
  Ask your agent to "write tests for the checkout page" (`cypress-author`), "review this spec" (`cypress-explain`)
  or "run and fix the failing login test" (`cypress-tap`). Update them with `pnpm ai:skills:update`.

<!-- </init:ai-skills> -->

- **[AGENTS.md](AGENTS.md)**: this project's conventions for any AI agent (`CLAUDE.md` imports it).
- **AI pull request review**: `.github/workflows/ai-review.yml`, opt-in.

<!-- <init:ai-prompt> -->

- **`cy.prompt()`** (Cypress Cloud): write steps in plain English, see `cypress/e2e/ai/`.

<!-- </init:ai-prompt> -->
<!-- <init:cloud> -->

- **Cypress Cloud MCP**: `.mcp.json` lets agents read recorded runs and failures (OAuth login on first use).

<!-- </init:cloud> -->

## Troubleshooting

| Problem                                 | Solution                                                                  |
| --------------------------------------- | ------------------------------------------------------------------------- |
| `ERR_PNPM_IGNORED_BUILDS` on install    | Add the package to `allowBuilds` in `pnpm-workspace.yaml` if you trust it |
| `Cypress binary is missing`             | `pnpm cypress install`                                                    |
| `Unknown environment "x"`               | Add it to `cypress/config/environments.mts`                               |
| `Environment "production" is protected` | Intended. Set `allowTests: true` only for a read-only suite               |
| A test is filtered out unexpectedly     | Check its tags and `requiredTags`; run without `--expose grepTags`        |
| Git hooks do not run                    | `pnpm install` (runs `husky` through the `prepare` script)                |
