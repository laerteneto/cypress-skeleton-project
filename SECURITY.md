# Security policy

## Reporting a vulnerability

Please do **not** open a public issue. Report it privately to the maintainers of this repository and include steps
to reproduce. You can expect a first response within five working days.

<!-- <init:github> -->

On GitHub, use [private vulnerability reporting](../../security/advisories/new).

<!-- </init:github> -->

## Secrets in this repository

- Never commit credentials, tokens or API keys. Local secrets go in `cypress.env.json` (git-ignored);
  CI secrets go in your CI provider's protected variables (see README > CI/CD).
- Use dedicated, low-privilege test accounts, never personal or production admin accounts.
- Read secrets in tests with `cy.env()` and type them with `{ log: false }` so they stay out of
  screenshots, videos and the Command Log.
- Enable secret scanning and push protection if your Git hosting offers them.
