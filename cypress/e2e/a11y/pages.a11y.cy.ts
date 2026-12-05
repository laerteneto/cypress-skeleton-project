/**
 * Automated accessibility checks with axe-core. They catch roughly a third of WCAG issues
 * (contrast, labels, landmarks, ARIA misuse); keep manual audits for the rest.
 *
 * Add the key pages of your application to the list below.
 */
const pagesToAudit = ['/']

describe('Accessibility', { tags: ['@a11y'] }, () => {
  pagesToAudit.forEach((path) => {
    it(`${path} has no critical accessibility violations`, () => {
      cy.visit(path)
      // Make sure the audit runs on the requested page, not on a page it redirected to (a login page, for example).
      cy.location('pathname').should('eq', path)

      cy.checkAccessibility(undefined, { impacts: ['critical'] })
    })
  })
})
