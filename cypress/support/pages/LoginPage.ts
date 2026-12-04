import { BasePage } from './BasePage'

export class LoginPage extends BasePage {
  constructor() {
    super('/login')
  }

  readonly #usernameInput = () => cy.getByRole('textbox', { name: 'Username' })
  // Password inputs have no ARIA role, so fall back to the id. Prefer a data-cy attribute in your app.
  readonly #passwordInput = () => cy.get('#password')
  readonly #loginButton = () => cy.getByRole('button', { name: /login/i })
  readonly #flashMessage = () => cy.get('#flash')

  /** Fills in and submits the login form. Empty values leave the field blank. */
  submitCredentials(username: string, password: string): this {
    if (username) {
      this.#usernameInput().type(username)
    }
    if (password) {
      // Never print passwords in the Command Log, screenshots or videos.
      this.#passwordInput().type(password, { log: false })
    }
    this.#loginButton().click()

    return this
  }

  assertErrorShown(message: string): this {
    this.#flashMessage().should('be.visible').and('contain.text', message)

    return this
  }
}
