/**
 * Selector helpers.
 *
 * Preferred order (most to least resilient):
 *   1. cy.getByRole(role, { name })  – built into Cypress 16.2+, mirrors how users and assistive tech see the page
 *   2. cy.getByDataCy(value)         – dedicated test attributes that never change for styling reasons
 *   3. cy.get('#id') / cy.contains() – only when the app offers nothing better
 * Avoid long CSS chains and XPath: they break with every markup change.
 */
Cypress.Commands.add('getByDataCy', (value: string, options = {}) => cy.get(`[data-cy="${value}"]`, options))
