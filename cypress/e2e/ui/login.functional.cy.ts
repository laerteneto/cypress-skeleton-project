import invalidLogins from '../../fixtures/invalid-logins.json'
import { assertLoginError, assertOnLoginPage, submitCredentials, visitLogin } from '../../support/actions/login'
import { assertOnSecureArea, assertWelcomeShown, logout, visitSecureArea } from '../../support/actions/secure-area'
import { buildUser } from '../../support/factories/user'

describe('Login', { tags: ['@smoke', '@auth'] }, () => {
  context('with valid credentials', () => {
    it('signs in through the login form and signs out', () => {
      cy.env(['APP_USERNAME', 'APP_PASSWORD'], { log: false }).then((secrets) => {
        visitLogin()
        submitCredentials(secrets['APP_USERNAME'] as string, secrets['APP_PASSWORD'] as string)
      })

      assertOnSecureArea()
      assertWelcomeShown()
      logout()
      assertOnLoginPage()
    })

    it('reaches the secure area with a cached API session', () => {
      // Every test that is not about the login form itself should start like this.
      cy.login()

      visitSecureArea()
      assertOnSecureArea()
    })
  })

  context('with invalid credentials', () => {
    it('rejects an unknown user', () => {
      const user = buildUser()

      visitLogin()
      submitCredentials(user.username, user.password)
      assertLoginError('Your username is invalid!')
      assertOnLoginPage()
    })

    // Data-driven tests: one test per fixture row, each with its own name in the report.
    invalidLogins.forEach(({ scenario, username, password, message }) => {
      it(`shows "${message}" for ${scenario}`, () => {
        visitLogin()
        submitCredentials(username, password)
        assertLoginError(message)
        assertOnLoginPage()
      })
    })
  })
})
