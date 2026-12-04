/** Functional helpers for the login page. */

const path = '/login'

const selectors = {
  usernameInput: () => cy.getByRole('textbox', { name: 'Username' }),
  // Password inputs have no ARIA role, so fall back to the id. Prefer a data-cy attribute in your app.
  passwordInput: () => cy.get('#password'),
  loginButton: () => cy.getByRole('button', { name: /login/i }),
  flashMessage: () => cy.get('#flash')
}

export const visitLogin = (): void => {
  cy.visit(path)
}

/** Fills in and submits the login form. Empty values leave the field blank. */
export const submitCredentials = (username: string, password: string): void => {
  if (username) {
    selectors.usernameInput().type(username)
  }
  if (password) {
    // Never print passwords in the Command Log, screenshots or videos.
    selectors.passwordInput().type(password, { log: false })
  }
  selectors.loginButton().click()
}

export const assertOnLoginPage = (): void => {
  cy.location('pathname').should('eq', path)
}

export const assertLoginError = (message: string): void => {
  selectors.flashMessage().should('be.visible').and('contain.text', message)
}
