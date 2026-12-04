/**
 * Reusable assertions that do not belong to a single page or feature.
 * Shared by every test structure (page objects, functional helpers, custom commands).
 */

/** Asserts the current page finished loading and rendered something. Works for any web application. */
export const assertPageLoaded = (): void => {
  cy.document().its('readyState').should('eq', 'complete')
  cy.title().should('not.be.empty')
  cy.get('body').should('be.visible')
}

const textsOf = (selector: string) =>
  cy.get(selector).then(($elements) => Cypress._.map($elements, (element) => element.innerText.trim()))

/** Asserts the text of the matched elements is sorted alphabetically (case-insensitive). */
export const assertSortedAlphabetically = (selector: string): void => {
  textsOf(selector).then((texts) => {
    const sorted = [...texts].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))

    expect(texts, 'items are sorted alphabetically').to.deep.equal(sorted)
  })
}

/** Asserts the text of the matched elements has no duplicates. */
export const assertNoDuplicates = (selector: string): void => {
  textsOf(selector).then((texts) => {
    expect(Cypress._.uniq(texts), 'items are unique').to.have.length(texts.length)
  })
}

/** Asserts a file was downloaded to the downloads folder and is not empty. */
export const assertFileDownloaded = (fileName: string): void => {
  cy.readFile(`${Cypress.config('downloadsFolder')}/${fileName}`, { timeout: 15000 }).should('not.be.empty')
}
