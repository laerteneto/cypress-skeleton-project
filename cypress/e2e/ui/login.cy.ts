import invalidLogins from '../../fixtures/invalid-logins.json'
import { buildUser } from '../../support/factories/user'
import { loginPage, securePage } from '../../support/pages'

describe('Login', { tags: ['@smoke', '@auth'] }, () => {
  context('with valid credentials', () => {
    it('signs in through the login form and signs out', () => {
      cy.env(['APP_USERNAME', 'APP_PASSWORD'], { log: false }).then((secrets) => {
        loginPage.visit().submitCredentials(secrets['APP_USERNAME'] as string, secrets['APP_PASSWORD'] as string)
      })

      securePage.assertIsOpen().assertWelcomeShown().logout()
      loginPage.assertIsOpen()
    })

    it('reaches the secure area with a cached API session', () => {
      // Every test that is not about the login form itself should start like this.
      cy.login()

      securePage.visit().assertIsOpen()
    })
  })

  context('with invalid credentials', () => {
    it('rejects an unknown user', () => {
      const user = buildUser()

      loginPage.visit().submitCredentials(user.username, user.password).assertErrorShown('Your username is invalid!')
      loginPage.assertIsOpen()
    })

    // Data-driven tests: one test per fixture row, each with its own name in the report.
    invalidLogins.forEach(({ scenario, username, password, message }) => {
      it(`shows "${message}" for ${scenario}`, () => {
        loginPage.visit().submitCredentials(username, password).assertErrorShown(message).assertIsOpen()
      })
    })
  })
})
