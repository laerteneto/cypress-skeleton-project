/**
 * cy.intercept() patterns: wait on real requests instead of fixed timeouts,
 * and stub responses to test states that are hard to reproduce with real data.
 */
describe('Network control', { tags: ['@regression'] }, () => {
  it('waits on a request alias instead of a fixed cy.wait(ms)', () => {
    cy.intercept('GET', '/status_codes/404').as('notFoundPage')

    cy.visit('/status_codes')
    cy.getByRole('link', { name: '404' }).click()

    cy.wait('@notFoundPage').its('response.statusCode').should('eq', 404)
    cy.contains('This page returned a 404 status code').should('be.visible')
  })

  it('stubs a response with a fixture', () => {
    cy.intercept('GET', '/status_codes/500', {
      fixture: 'stubbed-page.html',
      headers: { 'content-type': 'text/html' }
    }).as('stubbedPage')

    cy.visit('/status_codes/500')

    cy.wait('@stubbedPage')
    cy.getByRole('heading', { name: 'Served by cy.intercept()' }).should('be.visible')
  })

  it('simulates a server error to test error handling', () => {
    cy.intercept('GET', '/status_codes/200', {
      statusCode: 503,
      headers: { 'content-type': 'text/html' },
      body: '<h1>Service Unavailable</h1>'
    }).as('unavailable')

    cy.visit('/status_codes/200', { failOnStatusCode: false })

    cy.wait('@unavailable').its('response.statusCode').should('eq', 503)
    cy.contains('Service Unavailable').should('be.visible')
  })

  // Test-level config: this test only runs in Chromium browsers (it relies on the DevTools Protocol).
  it('still loads the page on a slow connection', { browser: { family: 'chromium' } }, () => {
    cy.setNetworkConditions({ latency: 1500 })

    cy.visit('/login')
    cy.getByRole('heading', { name: 'Login Page' }).should('be.visible')

    cy.resetNetworkConditions()
  })
})
