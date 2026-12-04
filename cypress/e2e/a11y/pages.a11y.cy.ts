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

      cy.checkAccessibility(undefined, { impacts: ['critical'] })
    })
  })
})
