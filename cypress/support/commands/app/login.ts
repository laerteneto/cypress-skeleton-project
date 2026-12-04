/** Application commands for the login page and the secure area behind it. */

const selectors = {
  usernameInput: () => cy.getByRole('textbox', { name: 'Username' }),
  // Password inputs have no ARIA role, so fall back to the id. Prefer a data-cy attribute in your app.
  passwordInput: () => cy.get('#password'),
  loginButton: () => cy.getByRole('button', { name: /login/i }),
  logoutLink: () => cy.getByRole('link', { name: /logout/i }),
  flashMessage: () => cy.get('#flash')
}

Cypress.Commands.add('submitCredentials', (username: string, password: string) => {
  if (username) {
    selectors.usernameInput().type(username)
  }
  if (password) {
    // Never print passwords in the Command Log, screenshots or videos.
    selectors.passwordInput().type(password, { log: false })
  }
  selectors.loginButton().click()
})

Cypress.Commands.add('assertLoginError', (message: string) => {
  selectors.flashMessage().should('be.visible').and('contain.text', message)
})

Cypress.Commands.add('assertWelcomeShown', () => {
  selectors.flashMessage().should('be.visible').and('contain.text', 'You logged into a secure area!')
})

Cypress.Commands.add('logout', () => {
  selectors.logoutLink().click()
})
