# Cypress E2E test suite

[![CI](https://github.com/laerteneto/cypress-skeleton-project/actions/workflows/ci.yml/badge.svg)](https://github.com/laerteneto/cypress-skeleton-project/actions/workflows/ci.yml)
[![Cypress](https://img.shields.io/badge/tested%20with-Cypress%2016-04C38E.svg)](https://www.cypress.io/)
[![pnpm](https://img.shields.io/badge/maintained%20with-pnpm-F69220.svg)](https://pnpm.io/)

<!-- <init:in-app> -->

End-to-end tests for this application. The suite is self-contained in this `e2e/` folder, with its own
`package.json`, lockfile and tooling, so the application's package manager does not matter.
**Run every command in this file from `e2e/`.**

<!-- </init:in-app> -->

<!-- <init:template> -->

A production-ready starting point for end-to-end testing with Cypress. Start a new test project from it in
minutes, in **TypeScript or JavaScript**, with CI, reporting, code quality gates and AI tooling already wired up.

## Highlights

- **Cypress 16** with TypeScript (or JavaScript with type checking), data factories and fixtures
- **Your choice of test structure**: page objects, functional helpers, or custom commands only
- **Environment management** with a safety switch that refuses to run against protected environments
- **Test tags** (`@smoke`, `@regression`…) with typo-proof typing; pull requests run `@smoke`, `main` runs everything
- **Your CI provider**: GitHub Actions, GitLab CI/CD or Bitbucket Pipelines, with static analysis, parallel E2E
  runs, JUnit + HTML reports, flaky-test detection and a nightly cross-browser regression
- **Parallelization your way**: free with `cypress-split`, or Cypress Cloud (recording, Test Replay, smart balancing)
- **Quality gates**: Prettier, ESLint (type-aware), `tsc`, Husky + lint-staged, Conventional Commits
- **Dependency updates**: Dependabot (GitHub) or Renovate (GitLab, Bitbucket), weekly and grouped, at most 5 open
- **Security** (GitHub): CodeQL and dependency review
- **AI-ready**: official Cypress agent skills, `AGENTS.md` conventions, optional `cy.prompt()` and AI pull request review

## Start a new project from this template

One command downloads the template, installs it and runs the setup wizard (needs pnpm: `corepack enable`):

```bash
npm create cypress-skeleton@latest            # anywhere: a standalone test project in cypress-tests/
cd my-app && npm create cypress-skeleton@latest   # in your app repository: the suite in e2e/
```

Pass a folder name to choose another one, and wizard options after `--`
(`npm create cypress-skeleton@latest my-tests -- --language js`).

**Which way to start:**

| Way                                                   | Use it when                          | What to know                                                                                                                                                       |
| ----------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm create cypress-skeleton@latest` (recommended)    | Almost always                        | Installs the latest release, which is tested from npm after each publish. The new folder has no git remote yet, so the CI badge is removed: add it after you push. |
| **Use this template** on GitHub, then the steps below | You want the GitHub repository first | The wizard points the CI badge at your repository. You get the template's current `main`, not a release.                                                           |
| `git clone`, then the steps below                     | You are changing the template itself | Keeps the template's history, and `origin` still points at the template.                                                                                           |

Either way, the wizard ends with a numbered list of next steps: point the suite at your app
(`cypress/config/environments.mts`), add your local secrets, run `pnpm cy:open`, then set up your CI provider
([CI/CD](#cicd)).

By hand:

1. Click **Use this template → Create a new repository** on GitHub (or clone it).
2. Install and run the setup wizard:

   ```bash
   corepack enable
   pnpm install
   pnpm run init
   ```

   The wizard asks for:

   | Question           | Options                                                                          |
   | ------------------ | -------------------------------------------------------------------------------- |
   | Layout             | Own repository, or inside your app repository (see below)                        |
   | Owner              | Company or team: `package.json` author and an all-rights-reserved `LICENSE`      |
   | Language           | TypeScript (recommended) or JavaScript (still type-checked via `checkJs`)        |
   | Test structure     | Page objects, functional helpers, or custom commands only (see `AGENTS.md`)      |
   | CI provider        | GitHub Actions, GitLab CI/CD or Bitbucket Pipelines                              |
   | CI parallelization | Free `cypress-split`, or Cypress Cloud                                           |
   | Staging URL        | Written to `cypress/config/environments.mts`                                     |
   | Examples           | Keep or remove the demo specs (they run against a public demo site)              |
   | Modules            | Accessibility (axe-core), `cy.prompt()` example (Cloud only), Cypress AI skills  |
   | Security scans     | GitHub only: CodeQL and dependency review (private repos need Advanced Security) |

   It removes what you did not pick (files, dependencies, CI jobs and these template instructions), replaces the
   template's open-source licence and author with your own, points the CI badge at your repository, then
   reinstalls. Every question has a flag for scripted use: `pnpm run init --help`.

3. Commit the result and push. Then follow the setup steps for your CI provider in [CI/CD](#cicd).

### Inside an app repository

To keep the tests next to the application's code, run `npm create cypress-skeleton@latest` in the app repository.
It puts the template in `e2e/` (or the folder you pass) and runs the wizard there. By hand, that is:

```bash
cd my-app
git clone --depth 1 https://github.com/laerteneto/cypress-skeleton-project.git e2e
cd e2e
corepack enable
pnpm install
pnpm run init
```

The wizard sees that it is inside another repository and offers **Inside this repository** (`--layout app`). It
then:

- keeps the suite in that folder, self-contained, with its own `package.json`, `pnpm-lock.yaml`, ESLint, Prettier
  and `tsconfig.json`, so the app's package manager and tooling do not matter (it also removes the template's
  `.git` folder);
- writes the CI files to the repository root. A CI, Dependabot or Renovate file the repository already has is never
  overwritten: the wizard puts its version in `e2e/ci-to-merge/` for you to merge by hand;
- runs the CI jobs from the suite folder, and only when it or the CI file changes. GitHub files get names that do
  not clash with yours: `e2e.yml`, `e2e-nightly.yml`, `e2e-ai-review.yml`, `actions/setup-e2e`;
- starts the app before the tests: it asks for the start command (`--app-start`, default `npm start`) and the URL
  to wait for (`--app-url`, default `http://localhost:3000`, also the suite's `local` environment);
- drops what the app repository already owns: git hooks, commitlint, `LICENSE`, `SECURITY.md`, code owners, issue
  and pull request templates. CodeQL and dependency review are left to the app repository too.

Then check the **Start your app here** step: it runs from the repository root, so install the app's dependencies
there first if it needs them. Any folder name works (`e2e`, `tests/e2e`…). Run with `--layout app` in a standalone
copy of the template instead, and the wizard prepares an `e2e/` folder and the CI files for you to copy over.
If the app uses a pnpm workspace that would include `e2e/`, exclude it (`'!e2e'` in its `pnpm-workspace.yaml`).
Component testing is not set up in this layout.

### Publishing the npm launcher (maintainers)

`packages/create-cypress-skeleton` is the `npm create cypress-skeleton` launcher, published on npm as
[`create-cypress-skeleton`](https://www.npmjs.com/package/create-cypress-skeleton). release-please gives it the
template's version number, and each GitHub release publishes it from `release.yml`, so a launcher always installs
the template release with the same number. Nothing to do by hand: merging a release PR publishes it.

After publishing, the `Check the published launcher` job installs the new version from npm the way users do, inside
a fresh app repository and as a standalone project, then runs `pnpm verify` in both and the smoke tests in the
standalone one. It also checks that `@latest` points to the new version. To check a published version again, run the
**Release** workflow by hand (**Actions → Release → Run workflow**) with that version: it releases nothing. With staged
publishing (below), the check fails until the version is approved; run it by hand after approving.

How it is set up (already done; repeat only to rebuild it):

- **Trusted publishing:** the package's **Settings → Trusted Publisher** on npmjs.com has a GitHub Actions
  connection for repository `laerteneto/cypress-skeleton-project` and workflow `release.yml`. The job signs in with
  OpenID Connect, so no npm token is stored, and npm adds provenance to each version.
- **Direct publishing:** that connection has **Allow npm publish** ticked, so releases go live without approval.
  npm marks this "not recommended": unticked, a release only stages the new version, which a maintainer approves on
  npmjs.com with two-factor authentication. To switch, untick it and change `npm publish` to `npm stage publish` in
  `release.yml`.
- **Switch:** the repository variable `NPM_PUBLISH_ENABLED` (`true`) turns the publish job on
  (**Settings → Secrets and variables → Actions → Variables**).
- **A new package name** needs its first version published by hand, signed in to npm
  (`cd packages/create-cypress-skeleton && npm publish`), before a trusted publisher can be added.

## More tools by the same author

- [cypress-locator-analyses](https://github.com/laerteneto/cypress-locator-analyses): grades Cypress selector fragility (A–F) and ranks the tests most likely to break
- [playwright-locator-analyses](https://github.com/laerteneto/playwright-locator-analyses): grades Playwright locator fragility (A–F) and ranks the tests most likely to break
- [create-playwright-skeleton](https://github.com/laerteneto/playwright-skeleton-project): start a production-ready Playwright suite with `npm create playwright-skeleton`
- [cypress-retry-after-run](https://github.com/laerteneto/cypress-retry-after-run): re-run only the failed specs after the full run

See everything at [github.com/laerteneto](https://github.com/laerteneto) and [npmjs.com/~laerteneto](https://www.npmjs.com/~laerteneto).

<!-- </init:template> -->

## Requirements

- Node.js 22, 24 or 26 (`.nvmrc` pins 24): `nvm use`
- pnpm, through Corepack: `corepack enable` (the version is pinned in `package.json`). Node 25 and later no
  longer include Corepack: `npm install -g corepack` first.

## Quick start

<!-- <init:standalone> -->

```bash
pnpm install                                  # also installs the Cypress binary and git hooks
cp cypress.env.example.json cypress.env.json  # local secrets (git-ignored)
pnpm cy:open                                  # interactive runner
```

<!-- </init:standalone> -->
<!-- <init:in-app> -->

```bash
cd e2e
pnpm install                                  # also installs the Cypress binary
cp cypress.env.example.json cypress.env.json  # local secrets (git-ignored)
pnpm cy:open                                  # interactive runner
```

<!-- </init:in-app> -->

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

<!-- <init:standalone> -->

## Component testing

This project tests the running application end to end. Cypress component tests mount single components
(React, Angular, Vue…) and need the application's source code and build setup, so they belong **in the
application's repository**, next to the components:

1. In the application repository: `pnpm add -D cypress`, then `pnpm cypress open` → **Component Testing**.
   Cypress detects the framework and bundler and writes the configuration.
2. Reuse this project's conventions there: the selector order and "no fixed waits" rules from
   [AGENTS.md](AGENTS.md), the ESLint setup in `eslint.config.mjs`, and the `cypress-author` skill to write tests.

<!-- </init:standalone> -->

## Reports

Each run writes to `cypress/reports/`:

| Report             | Path                               | Used by                                 |
| ------------------ | ---------------------------------- | --------------------------------------- |
| HTML (Mochawesome) | `cypress/reports/html/index.html`  | People: screenshots and videos embedded |
| JUnit XML          | `cypress/reports/junit/*.xml`      | CI annotations, test management tools   |
| Flaky tests        | `cypress/reports/flaky-tests.json` | CI job summary                          |

Merge the JUnit files into one with `pnpm report:junit`.

## Code quality

<!-- <init:standalone> -->

| Check      | Command             | Runs in                       |
| ---------- | ------------------- | ----------------------------- |
| Prettier   | `pnpm format:check` | CI, pre-commit (staged files) |
| ESLint     | `pnpm lint`         | CI, pre-commit (staged files) |
| TypeScript | `pnpm typecheck`    | CI, pre-push                  |
| All three  | `pnpm verify`       | Run it before every push      |

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org) (checked by a git hook).

<!-- </init:standalone> -->
<!-- <init:in-app> -->

| Check      | Command             | Runs in                  |
| ---------- | ------------------- | ------------------------ |
| Prettier   | `pnpm format:check` | CI                       |
| ESLint     | `pnpm lint`         | CI                       |
| TypeScript | `pnpm typecheck`    | CI                       |
| All three  | `pnpm verify`       | Run it before every push |

Git hooks and commit conventions are the app repository's.

<!-- </init:in-app> -->

## CI/CD

Every provider runs the same pipeline: static analysis → E2E tests split across machines → JUnit report. Pull
requests run the `@smoke` tests and `main` runs the full suite. A nightly run covers Chrome, Firefox and Edge and
audits the dependencies. To port it to another provider (Azure DevOps, Jenkins…), see the CI contract in
[AGENTS.md](AGENTS.md#ci-pipeline-contract).

<!-- <init:in-app> -->

The CI files live at the repository root and run from `e2e/`. They run only when `e2e/` or the CI file changes:
add the app's folders to the filter (`paths`, `changes` or `includePaths`) to also run the tests when the app
changes. Before the tests, CI starts the app (**Start your app here**: it runs from the repository root, so install
the app's dependencies first if it needs them) and waits for its URL; the app's output is kept as `app.log`.

<!-- </init:in-app> -->

<!-- <init:github> -->

### GitHub Actions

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

**Run workflow** on the CI workflow lets you choose the browser, tags and environment.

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

Add machines to the `container` list in `ci.yml` as the suite grows.

<!-- </init:github> -->
<!-- <init:gitlab> -->

### GitLab CI/CD

`.gitlab-ci.yml` runs on merge requests, on the default branch, on schedules and on manual runs
(**Build → Pipelines → Run pipeline**, where you can set `BROWSER`, `GREP_TAGS` and `TEST_ENV`). Test results
appear in the merge request and in the pipeline's **Tests** tab.

In **Settings → CI/CD → Variables**:

| Name                   | Settings | Needed for                                 |
| ---------------------- | -------- | ------------------------------------------ |
| `CYPRESS_APP_USERNAME` | Masked   | Credentials of the test user               |
| `CYPRESS_APP_PASSWORD` | Masked   | Credentials of the test user               |
| `TEST_ENV`             |          | Default environment for CI runs (optional) |

<!-- <init:cloud> -->

Cypress Cloud also needs the masked `CYPRESS_RECORD_KEY` variable and, unless the project id is in
`cypress.config.mts`, the `CYPRESS_PROJECT_ID` variable.

<!-- </init:cloud> -->

- **Nightly run:** create a schedule in **Build → Pipeline schedules** (for example `0 3 * * 1-5` on the
  default branch). It runs the `nightly` and `audit` jobs.
- **Protect the default branch:** require merge requests with an approval, and **Pipelines must succeed**
  (Settings → Merge requests). Code owners are in `.gitlab/CODEOWNERS` (enforced on GitLab Premium).
- **More machines:** raise `parallel:` on the `e2e` job as the suite grows.

<!-- </init:gitlab> -->
<!-- <init:bitbucket> -->

### Bitbucket Pipelines

`bitbucket-pipelines.yml` runs on pull requests and on `main`. Two custom pipelines (**Pipelines → Run pipeline**):
`run-tests` lets you pick the browser, tags and environment; `nightly` runs Chrome, Firefox and Edge plus the
dependency audit. Test results appear in each step's **Tests** tab.

Enable Pipelines in **Repository settings → Pipelines → Settings**, then add in **Repository variables**:

| Name                   | Settings | Needed for                                 |
| ---------------------- | -------- | ------------------------------------------ |
| `CYPRESS_APP_USERNAME` | Secured  | Credentials of the test user               |
| `CYPRESS_APP_PASSWORD` | Secured  | Credentials of the test user               |
| `TEST_ENV`             |          | Default environment for CI runs (optional) |

<!-- <init:cloud> -->

Cypress Cloud also needs the secured `CYPRESS_RECORD_KEY` variable and, unless the project id is in
`cypress.config.mts`, the `CYPRESS_PROJECT_ID` variable.

<!-- </init:cloud> -->

- **Nightly run:** schedule the `nightly` custom pipeline in **Pipelines → Schedules**.
- **Protect `main`:** in **Repository settings → Branch restrictions**, require an approval and a passing build
  before merging. Set default reviewers in **Repository settings → Default reviewers**.
- **More machines:** add copies of the E2E step to the `parallel` blocks as the suite grows. E2E steps use
  `size: 2x` (8 GB), which counts double against your build minutes.

<!-- </init:bitbucket> -->

### Parallelization: cypress-split or Cypress Cloud

|                    | cypress-split (default)          | Cypress Cloud                                  |
| ------------------ | -------------------------------- | ---------------------------------------------- |
| Cost               | Free                             | Free tier, then paid plans                     |
| Spec balancing     | Even split by file               | By historical duration                         |
| Debugging failures | Screenshots, videos, HTML report | Test Replay (DOM, network, console), analytics |
| AI features        | Agent skills                     | `cy.prompt()`, Cloud MCP for agents            |

### Dependency updates

<!-- <init:in-app> -->

The dependency-update configuration below covers only the suite in `e2e/` (and the CI file). If the repository
already has one, merge these settings into it.

<!-- </init:in-app> -->

<!-- <init:github> -->

Dependabot (`.github/dependabot.yml`) checks npm packages and GitHub Actions every Monday, groups related
updates into one pull request (Cypress, lint tooling, TypeScript tooling, minor/patch), and keeps at most **5**
open pull requests. Actions are pinned to commit SHAs, which Dependabot also updates.

<!-- </init:github> -->
<!-- <init:template> -->

GitLab and Bitbucket projects use Renovate instead:

<!-- </init:template> -->
<!-- <init:gitlab> -->

[Renovate](https://docs.renovatebot.com/) (`renovate.json`) checks npm packages and the CI image every Monday,
groups related updates into one merge request, and keeps at most **5** open. Install it once for your group or
project: [Renovate on GitLab](https://docs.renovatebot.com/modules/platform/gitlab/).

<!-- </init:gitlab> -->
<!-- <init:bitbucket> -->

[Renovate](https://docs.renovatebot.com/) (`renovate.json`) checks npm packages and the CI image every Monday,
groups related updates into one pull request, and keeps at most **5** open. Install the
[Mend Renovate app for Bitbucket](https://docs.renovatebot.com/modules/platform/bitbucket/) once for your workspace.

<!-- </init:bitbucket> -->

## AI tooling

<!-- <init:ai-skills> -->

- **Cypress agent skills** (official, from [cypress-io/ai-toolkit](https://github.com/cypress-io/ai-toolkit)) in
  `.claude/skills/` and `.agents/skills/`, so Claude Code, Cursor and GitHub Copilot use them automatically.
  Ask your agent to "write tests for the checkout page" (`cypress-author`), "review this spec" (`cypress-explain`)
  or "run and fix the failing login test" (`cypress-tap`). Update them with `pnpm ai:skills:update`.

<!-- <init:in-app> -->

- The skills, `AGENTS.md` and `CLAUDE.md` live in `e2e/`: start your agent in `e2e/` (or point it there), because
  some tools only read them at the folder they were started in.

<!-- </init:in-app> -->

<!-- </init:ai-skills> -->

- **[AGENTS.md](AGENTS.md)**: this project's conventions for any AI agent (`CLAUDE.md` imports it).

<!-- <init:github> -->

- **AI pull request review**: `.github/workflows/ai-review.yml`, opt-in.

<!-- </init:github> -->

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
