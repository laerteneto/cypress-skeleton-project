/**
 * API tests run without a browser page, so they are fast and great for checking
 * contracts, status codes and test-data setup. Relative URLs resolve against apiUrl.
 */
const apiUrl = (path: string) => `${String(Cypress.expose('apiUrl'))}${path}`

describe('HTTP API', { tags: ['@smoke', '@api'] }, () => {
  const statusCodes = [200, 301, 404, 500]

  statusCodes.forEach((statusCode) => {
    it(`returns ${statusCode} from /status_codes/${statusCode}`, () => {
      cy.request({ url: apiUrl(`/status_codes/${statusCode}`), failOnStatusCode: false, followRedirect: false }).then(
        (response) => {
          expect(response.status).to.eq(statusCode)
          expect(response.headers['content-type']).to.include('text/html')
        }
      )
    })
  })

  it('rejects invalid credentials on the authentication endpoint', () => {
    cy.request({
      method: 'POST',
      url: apiUrl('/authenticate'),
      form: true,
      body: { username: 'unknown-user', password: 'wrong' },
      followRedirect: false
    }).then((response) => {
      expect(response.status).to.eq(303)
      expect(response.redirectedToUrl).to.match(/\/login$/)
    })
  })

  it('responds within the performance budget', () => {
    cy.request(apiUrl('/')).its('duration').should('be.lessThan', 3000)
  })
})
