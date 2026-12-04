/**
 * Authentication commands.
 *
 * Log in through the API rather than the UI in every test that is not about the login screen itself:
 * it is faster, less flaky, and cy.session() caches the result across tests and specs.
 */
Cypress.Commands.add('login', (username?: string, password?: string) => {
  cy.env(['APP_USERNAME', 'APP_PASSWORD'], { log: false }).then((secrets) => {
    const user: unknown = username ?? secrets['APP_USERNAME']
    const pass: unknown = password ?? secrets['APP_PASSWORD']

    // Fail fast with a clear message instead of a confusing failure later on.
    if (typeof user !== 'string' || !user || typeof pass !== 'string' || !pass) {
      throw new Error(
        'cy.login() needs APP_USERNAME and APP_PASSWORD: set them in cypress.env.json locally ' +
          '(copy cypress.env.example.json) or as CI secrets, or pass them to cy.login(username, password).'
      )
    }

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
