## What does this change?

<!-- One or two sentences. Link the ticket / user story if there is one. -->

## Type of change

- [ ] New tests
- [ ] Fix for a failing or flaky test
- [ ] Framework change (commands, page objects, config, CI)
- [ ] Dependency update

## Checklist

- [ ] `pnpm verify` passes locally
- [ ] New or changed specs pass locally (`pnpm cypress run --spec <path>`)
- [ ] Tests are independent: no reliance on order or data from other tests
- [ ] No fixed waits (`cy.wait(<ms>)`), no `.only` / `.skip`
- [ ] Selectors use `getByRole` / `data-cy` where possible
- [ ] New `describe` blocks have tags (`@smoke` only for critical paths)
- [ ] Secrets are read with `cy.env()`, never committed
