/** Functional helpers for the secure area (the page shown after logging in). */

const path = '/secure'

const selectors = {
  logoutLink: () => cy.getByRole('link', { name: /logout/i }),
  flashMessage: () => cy.get('#flash')
}

export const visitSecureArea = (): void => {
  cy.visit(path)
}

export const logout = (): void => {
  selectors.logoutLink().click()
}

export const assertOnSecureArea = (): void => {
  cy.location('pathname').should('eq', path)
}

export const assertWelcomeShown = (): void => {
  selectors.flashMessage().should('be.visible').and('contain.text', 'You logged into a secure area!')
}
