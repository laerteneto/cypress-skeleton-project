import { assertPageLoaded } from '../../support/utils/assertions'

/**
 * Generic health check that works for any web application: run it first after
 * pointing the suite at a new environment.
 */
describe('Application health', { tags: ['@smoke'] }, () => {
  it('serves the home page without server errors', () => {
    cy.request('/').its('status').should('be.lessThan', 400)
  })

  it('renders the home page', () => {
    cy.visit('/')

    assertPageLoaded()
  })
})
