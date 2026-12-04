# Contributing

Thanks for improving the test suite. This guide covers the day-to-day workflow; the coding conventions
are in [AGENTS.md](AGENTS.md) (written for AI agents, and just as valid for humans).

## Workflow

1. Create a branch from `main`: `git switch -c feat/checkout-tests`.
2. Write or change tests. Run them while you work with `pnpm cy:open`.
3. Before pushing, run `pnpm verify` and the specs you touched:
   `pnpm cypress run --spec cypress/e2e/<area>/<file>.cy.ts`.
4. Commit with a [Conventional Commit](https://www.conventionalcommits.org) message (enforced by a git hook):
   - `feat: cover guest checkout` (new tests or capabilities)
   - `fix: stabilise login spec on slow networks`
   - `refactor:`, `chore:`, `ci:`, `docs:`, `test:`
5. Open a pull request. CI runs static analysis and the `@smoke` suite; the full suite runs after merge.

<!-- <init:standalone> -->

Git hooks (installed automatically by `pnpm install`):

| Hook         | What it runs                                    |
| ------------ | ----------------------------------------------- |
| `pre-commit` | ESLint + Prettier on staged files (lint-staged) |
| `commit-msg` | commitlint (Conventional Commits)               |
| `pre-push`   | Type check of the whole project                 |

<!-- </init:standalone> -->

## Adding a feature to the suite

The example below adds a checkout test. Follow the section for this project's test structure
(see [AGENTS.md › Test structure](AGENTS.md#test-structure)).

<!-- <init:pom> -->

### With page objects

1. Create `cypress/support/pages/CheckoutPage.ts`:

   ```ts
   import { BasePage } from './BasePage'

   export class CheckoutPage extends BasePage {
     constructor() {
       super('/checkout')
     }

     readonly #payButton = () => cy.getByRole('button', { name: 'Pay now' })

     pay(): this {
       this.#payButton().click()

       return this
     }
   }
   ```

2. Register it in `cypress/support/pages/index.ts`: `export const checkoutPage = new CheckoutPage()`.
3. Write `cypress/e2e/checkout/checkout.cy.ts`:

   ```ts
   import { checkoutPage } from '../../support/pages'

   describe('Checkout', { tags: ['@regression'] }, () => {
     beforeEach(() => {
       cy.login()
     })

     it('pays for the cart', () => {
       cy.intercept('POST', '/api/orders').as('createOrder')

       checkoutPage.visit().pay()

       cy.wait('@createOrder').its('response.statusCode').should('eq', 201)
     })
   })
   ```

<!-- </init:pom> -->
<!-- <init:functional> -->

### With functional helpers

1. Create `cypress/support/actions/checkout.ts`:

   ```ts
   const selectors = {
     payButton: () => cy.getByRole('button', { name: 'Pay now' })
   }

   export const visitCheckout = (): void => {
     cy.visit('/checkout')
   }

   export const pay = (): void => {
     selectors.payButton().click()
   }
   ```

2. Write `cypress/e2e/checkout/checkout.cy.ts`:

   ```ts
   import { pay, visitCheckout } from '../../support/actions/checkout'

   describe('Checkout', { tags: ['@regression'] }, () => {
     beforeEach(() => {
       cy.login()
     })

     it('pays for the cart', () => {
       cy.intercept('POST', '/api/orders').as('createOrder')

       visitCheckout()
       pay()

       cy.wait('@createOrder').its('response.statusCode').should('eq', 201)
     })
   })
   ```

<!-- </init:functional> -->
<!-- <init:commands> -->

### With custom commands

1. Create `cypress/support/commands/app/checkout.ts` and import it from `cypress/support/e2e.ts`:

   ```ts
   const selectors = {
     payButton: () => cy.getByRole('button', { name: 'Pay now' })
   }

   Cypress.Commands.add('pay', () => {
     selectors.payButton().click()
   })
   ```

2. Add the signature to `cypress/support/index.d.ts`, inside `interface Chainable`:

   ```ts
   /** Pays for the current cart on the checkout page. */
   pay(): Chainable<void>
   ```

3. Write `cypress/e2e/checkout/checkout.cy.ts`:

   ```ts
   describe('Checkout', { tags: ['@regression'] }, () => {
     beforeEach(() => {
       cy.login()
     })

     it('pays for the cart', () => {
       cy.intercept('POST', '/api/orders').as('createOrder')

       cy.visit('/checkout')
       cy.pay()

       cy.wait('@createOrder').its('response.statusCode').should('eq', 201)
     })
   })
   ```

<!-- </init:commands> -->

## Adding a cross-cutting command

For behaviour every feature needs (authentication, network, data seeding), whatever the test structure:

1. Add the implementation to a file in `cypress/support/commands/` (imported from `cypress/support/e2e.ts`).
2. Add its signature to `cypress/support/index.d.ts` so autocomplete and the type checker know about it.

## Fixing a flaky test

The CI job summary lists tests that only passed after a retry. Common causes and fixes:

| Symptom                                 | Fix                                                           |
| --------------------------------------- | ------------------------------------------------------------- |
| Element found before the page finished  | Assert on the state you need (`should('be.enabled')`) first   |
| Depends on a request finishing          | `cy.intercept()` + `cy.wait('@alias')`                        |
| Depends on data created by another test | Create the data in the test (API call or factory)             |
| Different result on a slow machine      | Remove fixed waits; never assert on durations shorter than 1s |
| Passes alone, fails in the full suite   | State leaks: clear it in `beforeEach`, or use `cy.session()`  |
