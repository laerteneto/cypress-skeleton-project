/**
 * Functional helpers for the home page.
 *
 * Functional helper conventions used in this project:
 *  - One module per feature or page under support/actions/, made of plain exported functions.
 *  - Selectors live in a private (non-exported) map at the top of the module.
 *  - Actions are named after what the user does (`submitCredentials`); assertions start with `assert`.
 *  - No hidden state and no classes: import exactly the functions a spec needs.
 *  - Generic assertions (sorting, duplicates, downloads) live in support/utils/assertions.
 */

const path = '/'

export const visitHome = (): void => {
  cy.visit(path)
}

/** Asserts the page finished loading and rendered something. */
export const assertHomeLoaded = (): void => {
  cy.document().its('readyState').should('eq', 'complete')
  cy.title().should('not.be.empty')
  cy.get('body').should('be.visible')
}
