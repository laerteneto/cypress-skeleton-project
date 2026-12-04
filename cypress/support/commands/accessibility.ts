import 'cypress-axe'

import type { Result } from 'axe-core'

type Impact = 'minor' | 'moderate' | 'serious' | 'critical'

/** Prints violations as a table in the terminal (CI logs) and in the Command Log. */
const reportViolations = (violations: Result[]) => {
  const rows = violations.map(({ id, impact, description, nodes }) => ({
    id,
    impact,
    description,
    nodes: nodes.length
  }))

  cy.task('log', `${violations.length} accessibility violation(s):\n${JSON.stringify(rows, null, 2)}`, { log: false })
  violations.forEach(({ id, impact, help, nodes }) => {
    Cypress.log({ name: `a11y ${impact ?? ''}`, message: `${id}: ${help} (${nodes.length} element(s))` })
  })
}

Cypress.Commands.add('checkAccessibility', (context?: string, options: { impacts?: Impact[] } = {}) => {
  const impacts = options.impacts ?? ['critical', 'serious']

  cy.injectAxe()
  cy.checkA11y(context, { includedImpacts: impacts }, reportViolations)
})
