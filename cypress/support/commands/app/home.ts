/**
 * Application commands for the home page.
 *
 * Custom command conventions used in this project:
 *  - Application commands live under support/commands/app/, one file per feature or page.
 *  - Every command has a typed signature in support/index.d.ts (autocomplete + type checking).
 *  - Selectors live in a private map inside the command file, never in specs.
 *  - Actions are named after what the user does (cy.submitCredentials); assertions start with `assert`.
 *  - Generic assertions (sorting, duplicates, downloads) live in support/utils/assertions.
 */
import { assertPageLoaded } from '../../utils/assertions'

Cypress.Commands.add('visitHome', () => {
  cy.visit('/')
})

Cypress.Commands.add('assertHomeLoaded', () => {
  assertPageLoaded()
})
