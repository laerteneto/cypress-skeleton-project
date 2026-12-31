# Changelog

## [3.2.6](https://github.com/laerteneto/cypress-skeleton-project/compare/cypress-skeleton-project-v3.2.5...cypress-skeleton-project-v3.2.6) (2026-12-31)


### Bug Fixes

* **deps:** override vulnerable ws, js-yaml and minimatch versions ([#35](https://github.com/laerteneto/cypress-skeleton-project/issues/35)) ([f713360](https://github.com/laerteneto/cypress-skeleton-project/commit/f7133601f757218aa7b40731fd67f8a1da397c90))

## [3.2.5](https://github.com/laerteneto/cypress-skeleton-project/compare/cypress-skeleton-project-v3.2.4...cypress-skeleton-project-v3.2.5) (2026-12-07)


### Miscellaneous Chores

* release 3.2.5 ([4fe0e09](https://github.com/laerteneto/cypress-skeleton-project/commit/4fe0e09de8c32e2579de3e2bcba88deeabd7f12f))

## [3.2.4](https://github.com/laerteneto/cypress-skeleton-project/compare/cypress-skeleton-project-v3.2.3...cypress-skeleton-project-v3.2.4) (2026-12-05)


### Tests

* **examples:** check that the example tests end on the expected page: failed logins stay on `/login`, the accessibility audit checks it was not redirected, and the `cy.prompt()` example adds a plain Cypress assertion ([6a58e5e](https://github.com/laerteneto/cypress-skeleton-project/commit/6a58e5e))

## [3.2.3](https://github.com/laerteneto/cypress-skeleton-project/compare/cypress-skeleton-project-v3.2.2...cypress-skeleton-project-v3.2.3) (2026-12-04)


### Bug Fixes

* **init:** say that one AI skills answer covers Claude Code, Cursor and Copilot ([#16](https://github.com/laerteneto/cypress-skeleton-project/issues/16)) ([3ccb072](https://github.com/laerteneto/cypress-skeleton-project/commit/3ccb072dc30457a8a4c00f33704dc87c0bcb4a12))

## [3.2.2](https://github.com/laerteneto/cypress-skeleton-project/compare/cypress-skeleton-project-v3.2.1...cypress-skeleton-project-v3.2.2) (2026-12-04)


### Bug Fixes

* **init:** stop printing git's error when the project has no remote ([#14](https://github.com/laerteneto/cypress-skeleton-project/issues/14)) ([5fd7145](https://github.com/laerteneto/cypress-skeleton-project/commit/5fd714525aa83505ea27902d8236fe92d3fe89d5))

## [3.2.1](https://github.com/laerteneto/cypress-skeleton-project/compare/cypress-skeleton-project-v3.2.0...cypress-skeleton-project-v3.2.1) (2026-12-04)


### Bug Fixes

* **deps:** override vulnerable minimatch and glob versions ([#11](https://github.com/laerteneto/cypress-skeleton-project/issues/11)) ([455d3fb](https://github.com/laerteneto/cypress-skeleton-project/commit/455d3fbf2696a14756e25cebe57089c92d5b7770))

## [3.2.0](https://github.com/laerteneto/cypress-skeleton-project/compare/cypress-skeleton-project-v3.1.0...cypress-skeleton-project-v3.2.0) (2026-12-04)


### Features

* add the npm create cypress-skeleton launcher ([#8](https://github.com/laerteneto/cypress-skeleton-project/issues/8)) ([90a9537](https://github.com/laerteneto/cypress-skeleton-project/commit/90a9537c7b8d6e864fe55c4aba1075e3ebc65a10))
* **init:** set up the app layout in place, inside the app repository ([#7](https://github.com/laerteneto/cypress-skeleton-project/issues/7)) ([31136ee](https://github.com/laerteneto/cypress-skeleton-project/commit/31136ee49e6f0b1ca4aea8d9e24e0fa9d21d6f53))

## [3.1.0](https://github.com/laerteneto/cypress-skeleton-project/compare/cypress-skeleton-project-v3.0.0...cypress-skeleton-project-v3.1.0) (2026-12-04)


### Features

* **init:** choose GitHub Actions, GitLab CI/CD or Bitbucket Pipelines ([#3](https://github.com/laerteneto/cypress-skeleton-project/issues/3)) ([58c7482](https://github.com/laerteneto/cypress-skeleton-project/commit/58c7482f98f20e27edef5771814832242ca474dc))
* **init:** set up the suite inside an app repository ([#5](https://github.com/laerteneto/cypress-skeleton-project/issues/5)) ([ad5515c](https://github.com/laerteneto/cypress-skeleton-project/commit/ad5515c7f51ea09f01c00d619424923bd724d7f4))

## [3.0.0](https://github.com/laerteneto/cypress-skeleton-project/compare/cypress-skeleton-project-v2.0.0...cypress-skeleton-project-v3.0.0) (2026-12-04)


### ⚠ BREAKING CHANGES

* yarn, Bitbucket pipelines and cypress/integration are removed; specs now live in cypress/e2e as *.cy.ts.

### Features

* modernize skeleton with Cypress 16, pnpm, CI and init wizard ([#1](https://github.com/laerteneto/cypress-skeleton-project/issues/1)) ([f377128](https://github.com/laerteneto/cypress-skeleton-project/commit/f3771282d68e6dc719b7951fb0c1f51a2c8b98ff))
