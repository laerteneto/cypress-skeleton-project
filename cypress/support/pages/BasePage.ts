/**
 * Behaviour shared by every page object.
 *
 * Page object conventions used in this project:
 *  - One class per page (or large reusable component), exported as a singleton from pages/index.
 *  - Selectors stay private to the page (#field); tests talk to pages through intention-revealing methods.
 *  - Methods do one user-level thing (`submitCredentials`) or assert one outcome (`assertErrorShown`),
 *    and return `this` so calls can be chained.
 *  - No hard-coded waits: rely on Cypress retry-ability and cy.intercept() aliases.
 *  - Generic assertions (sorting, duplicates, downloads) live in support/utils/assertions.
 */
export class BasePage {
  /** Path of the page relative to baseUrl, e.g. '/login'. */
  readonly path: string

  constructor(path: string) {
    this.path = path
  }

  /** Opens the page directly. */
  visit(options?: Partial<Cypress.VisitOptions>): this {
    cy.visit(this.path, options)

    return this
  }

  /** Asserts the browser is on this page. */
  assertIsOpen(): this {
    cy.location('pathname').should('eq', this.path)

    return this
  }
}
