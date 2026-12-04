/**
 * Type declarations for the custom commands in cypress/support/commands/.
 *
 * Every command added with Cypress.Commands.add() needs a matching signature here,
 * otherwise the type checker (and your editor's autocomplete) will not know it exists.
 */

declare namespace Cypress {
  /**
   * Allowed test tags (cy-grep). Keeping them in a union catches typos like '@smok' at compile time.
   * Run a subset with: pnpm cypress run --expose grepTags=@smoke
   */
  type TestTag = '@smoke' | '@regression' | '@auth' | '@api' | '@a11y' | '@ai'

  interface SuiteConfigOverrides {
    /** Tags for every test in this suite, e.g. { tags: ['@smoke'] }. */
    tags?: TestTag | TestTag[]
    /** Tests in this suite run only when one of these tags is requested explicitly. */
    requiredTags?: TestTag | TestTag[]
  }

  interface TestConfigOverrides {
    /** Tags for this test, e.g. { tags: '@regression' }. */
    tags?: TestTag | TestTag[]
    /** This test runs only when one of these tags is requested explicitly. */
    requiredTags?: TestTag | TestTag[]
  }

  interface NetworkConditions {
    /** Simulate being offline. */
    offline?: boolean
    /** Extra round-trip latency in milliseconds. */
    latency?: number
    /** Max download speed in bytes/second (-1 = unlimited). */
    downloadThroughput?: number
    /** Max upload speed in bytes/second (-1 = unlimited). */
    uploadThroughput?: number
  }

  interface Chainable {
    /**
     * Selects elements by their `data-cy` attribute, the most resilient selector strategy.
     * @example cy.getByDataCy('submit-order').click()
     */
    getByDataCy<E extends Node = HTMLElement>(
      value: string,
      options?: Partial<Loggable & Timeoutable & Withinable & Shadow>
    ): Chainable<JQuery<E>>

    /**
     * Logs in through the API (no UI) and caches the session across specs with cy.session().
     * Credentials default to the APP_USERNAME / APP_PASSWORD secrets.
     * @example cy.login()
     */
    login(username?: string, password?: string): Chainable<void>

    /**
     * Emulates network conditions through the Chrome DevTools Protocol. Chromium browsers only.
     * The emulation persists for the whole browser session: call cy.resetNetworkConditions() when done.
     * @example cy.setNetworkConditions({ latency: 2000 })
     * @example cy.setNetworkConditions({ offline: true })
     */
    setNetworkConditions(conditions: NetworkConditions): Chainable<void>

    /** Removes any network emulation set by cy.setNetworkConditions(). */
    resetNetworkConditions(): Chainable<void>
    // <init:a11y>

    /**
     * Runs axe-core accessibility checks on the current page and logs a readable table of violations.
     * Fails only on the given impact levels (default: critical and serious).
     * @example cy.checkAccessibility()
     * @example cy.checkAccessibility('#main', { impacts: ['critical'] })
     */
    checkAccessibility(
      context?: string,
      options?: { impacts?: ('minor' | 'moderate' | 'serious' | 'critical')[] }
    ): Chainable<void>
    // </init:a11y>
    // <init:commands>

    // ---- Application commands (support/commands/app/) -------------------------------------------

    /** Opens the home page. */
    visitHome(): Chainable<void>

    /** Asserts the home page finished loading and rendered something. */
    assertHomeLoaded(): Chainable<void>
    // <init:examples>

    /**
     * Fills in and submits the login form. Empty values leave the field blank.
     * @example cy.submitCredentials('tomsmith', password)
     */
    submitCredentials(username: string, password: string): Chainable<void>

    /** Asserts the login form shows the given error message. */
    assertLoginError(message: string): Chainable<void>

    /** Asserts the secure area shows its welcome message. */
    assertWelcomeShown(): Chainable<void>

    /** Clicks the logout link in the secure area. */
    logout(): Chainable<void>
    // </init:examples>
    // </init:commands>
  }
}
