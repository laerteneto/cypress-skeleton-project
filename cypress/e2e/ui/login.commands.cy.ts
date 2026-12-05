import invalidLogins from '../../fixtures/invalid-logins.json'
import { buildUser } from '../../support/factories/user'

describe('Login', { tags: ['@smoke', '@auth'] }, () => {
  context('with valid credentials', () => {
    it('signs in through the login form and signs out', () => {
      cy.env(['APP_USERNAME', 'APP_PASSWORD'], { log: false }).then((secrets) => {
        cy.visit('/login')
        cy.submitCredentials(secrets['APP_USERNAME'] as string, secrets['APP_PASSWORD'] as string)
      })

      cy.location('pathname').should('eq', '/secure')
      cy.assertWelcomeShown()
      cy.logout()
      cy.location('pathname').should('eq', '/login')
    })

    it('reaches the secure area with a cached API session', () => {
      // Every test that is not about the login form itself should start like this.
      cy.login()

      cy.visit('/secure')
      cy.location('pathname').should('eq', '/secure')
    })
  })

  context('with invalid credentials', () => {
    it('rejects an unknown user', () => {
      const user = buildUser()

      cy.visit('/login')
      cy.submitCredentials(user.username, user.password)
      cy.assertLoginError('Your username is invalid!')
      cy.location('pathname').should('eq', '/login')
    })

    // Data-driven tests: one test per fixture row, each with its own name in the report.
    invalidLogins.forEach(({ scenario, username, password, message }) => {
      it(`shows "${message}" for ${scenario}`, () => {
        cy.visit('/login')
        cy.submitCredentials(username, password)
        cy.assertLoginError(message)
        cy.location('pathname').should('eq', '/login')
      })
    })
  })
})
