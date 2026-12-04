/**
 * Loaded by Cypress before every spec file. Keep it to global setup only:
 * custom commands, plugins that must register in the browser, and global hooks.
 */
import registerCypressGrep from '@bahmutov/cy-grep/src/support.js'
import 'cypress-mochawesome-reporter/register'

import './commands/auth'
import './commands/network'
import './commands/selectors'
// <init:a11y>
import './commands/accessibility'
// </init:a11y>
// <init:commands>
import './commands/app/home'
// <init:examples>
import './commands/app/login'
// </init:examples>
// </init:commands>

// Enables filtering tests by title or tag: --expose grepTags=@smoke / --expose grep="login"
registerCypressGrep()

/**
 * Application errors that are known and safe to ignore.
 *
 * Cypress fails a test when the app throws an uncaught exception, and that is usually what you want:
 * it is a real bug. Add a pattern here only for errors you have triaged (ideally with a ticket link).
 */
const IGNORED_APPLICATION_ERRORS: RegExp[] = [
  // Benign browser warning raised by many UI libraries.
  /ResizeObserver loop (limit exceeded|completed with undelivered notifications)/
]

Cypress.on('uncaught:exception', (error) => {
  if (IGNORED_APPLICATION_ERRORS.some((pattern) => pattern.test(error.message))) {
    return false
  }

  return undefined
})
