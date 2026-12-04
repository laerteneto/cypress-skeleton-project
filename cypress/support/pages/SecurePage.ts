import { BasePage } from './BasePage'

export class SecurePage extends BasePage {
  constructor() {
    super('/secure')
  }

  readonly #logoutLink = () => cy.getByRole('link', { name: /logout/i })
  readonly #flashMessage = () => cy.get('#flash')

  logout(): this {
    this.#logoutLink().click()

    return this
  }

  assertWelcomeShown(): this {
    this.#flashMessage().should('be.visible').and('contain.text', 'You logged into a secure area!')

    return this
  }
}
