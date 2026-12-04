/**
 * Authentication commands.
 *
 * Log in through the API rather than the UI in every test that is not about the login screen itself:
 * it is faster, less flaky, and cy.session() caches the result across tests and specs.
 */
Cypress.Commands.add('login', (username?: string, password?: string) => {
  cy.env(['APP_USERNAME', 'APP_PASSWORD'], { log: false }).then((secrets) => {
    const user = username ?? (secrets['APP_USERNAME'] as string)
    const pass = password ?? (secrets['APP_PASSWORD'] as string)

    cy.session(
      ['login', user],
      () => {
        // Replace with your application's authentication endpoint.
        cy.request({
          method: 'POST',
          url: '/authenticate',
          form: true,
          body: { username: user, password: pass },
          log: false
        })
      },
      {
        // Re-authenticate automatically if the cached session has expired.
        validate() {
          cy.request({ url: '/secure', followRedirect: false, log: false }).its('status').should('eq', 200)
        },
        cacheAcrossSpecs: true
      }
    )
  })
})
