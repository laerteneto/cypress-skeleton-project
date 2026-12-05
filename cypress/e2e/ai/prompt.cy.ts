/**
 * cy.prompt() turns plain-English steps into Cypress commands with AI.
 * https://docs.cypress.io/api/commands/prompt
 *
 * Requirements: a Cypress Cloud account (log in from `cypress open`) or a record key,
 * and a Chromium browser. Usage counts against your Cloud plan, so `requiredTags` keeps these
 * tests out of every run unless the @ai tag is requested explicitly:  pnpm cy:ai
 */
describe('AI-authored steps (cy.prompt)', { requiredTags: '@ai', browser: { family: 'chromium' } }, () => {
  it('logs in and out described in plain English', () => {
    cy.env(['APP_USERNAME', 'APP_PASSWORD'], { log: false }).then((secrets) => {
      cy.prompt(
        [
          'visit /login',
          'type {{username}} in the username field',
          'type {{password}} in the password field',
          'click the login button',
          'verify the page says "You logged into a secure area!"',
          'click the logout link',
          'verify the url contains /login'
        ],
        // Placeholder values are never sent to the AI model.
        { placeholders: { username: secrets['APP_USERNAME'] as string, password: secrets['APP_PASSWORD'] as string } }
      )
    })

    // A plain Cypress assertion as well, so the result does not depend only on the AI-generated steps.
    cy.location('pathname').should('eq', '/login')
  })
})
