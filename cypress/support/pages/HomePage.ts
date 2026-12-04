import { BasePage } from './BasePage'

export class HomePage extends BasePage {
  constructor() {
    super('/')
  }

  /** Asserts the page finished loading and rendered something. */
  assertLoaded(): this {
    cy.document().its('readyState').should('eq', 'complete')
    cy.title().should('not.be.empty')
    cy.get('body').should('be.visible')

    return this
  }
}
