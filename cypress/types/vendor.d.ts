/**
 * Type declarations for third-party entry points that ship without types.
 */

declare module '@bahmutov/cy-grep/src/plugin.js' {
  /** Pre-filters spec files by grep / grepTags before the run starts. */
  export default function registerGrepPlugin(config: Cypress.PluginConfigOptions): Cypress.PluginConfigOptions
}

declare module '@bahmutov/cy-grep/src/support.js' {
  /** Registers the grep filtering in the browser. */
  export default function registerCypressGrep(): void
}

declare module 'cypress-mochawesome-reporter/plugin.js' {
  /** Registers the before:run / after:run hooks that build the HTML report. */
  export default function registerMochawesomeReporter(on: Cypress.PluginEvents): void
}
