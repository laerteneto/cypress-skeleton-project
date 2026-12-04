/**
 * cy.intercept() patterns: wait on real requests instead of fixed timeouts,
 * and stub responses to test states that are hard to reproduce with real data.
 *
 * These patterns work with every test structure, so the spec only checks visible text (cy.contains).
 */
describe('Network control', { tags: ['@regression'] }, () => {
  it('waits on a request alias instead of a fixed cy.wait(ms)', () => {
    cy.intercept('GET', '/status_codes/404').as('notFoundPage')

    cy.visit('/status_codes')
    cy.contains('404').click()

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
    cy.contains('Served by cy.intercept()').should('be.visible')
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

  // Config on a block: these tests only run in Chromium browsers (they rely on the DevTools Protocol).
  context('on a slow connection', { browser: { family: 'chromium' } }, () => {
    // Network emulation outlives the test: reset it even when the test fails, so later tests are not slowed down.
    afterEach(() => {
      cy.resetNetworkConditions()
    })

    it('still loads the page', () => {
      cy.setNetworkConditions({ latency: 1500 })

      cy.visit('/login')
      cy.contains('Login Page').should('be.visible')
    })
  })
})
