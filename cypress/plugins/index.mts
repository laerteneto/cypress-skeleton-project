import registerGrepPlugin from '@bahmutov/cy-grep/src/plugin.js'
import registerMochawesomeReporter from 'cypress-mochawesome-reporter/plugin.js'
// <init:split>
import cypressSplit from 'cypress-split'
// </init:split>

import { registerBrowserLaunchOptions } from './browser.mjs'
import { applyEnvironment } from './environment.mjs'
import { registerFlakyTestReport } from './flaky.mjs'
import { registerTasks } from './tasks.mjs'

/**
 * Single entry point for everything that runs in Node (setupNodeEvents).
 * Order matters: the environment is resolved first, then spec filtering (grep), then splitting.
 */
export function setupNodeEvents(
  on: Cypress.PluginEvents,
  config: Cypress.PluginConfigOptions
): Cypress.PluginConfigOptions {
  applyEnvironment(config)

  registerBrowserLaunchOptions(on, config)
  registerTasks(on, config)
  registerMochawesomeReporter(on)
  registerFlakyTestReport(on)

  // Pre-filters spec files by tag (--expose grepTags=@smoke) before they are split across machines.
  registerGrepPlugin(config)
  // <init:split>
  // Splits specs across parallel CI jobs when SPLIT / SPLIT_INDEX are set; no-op locally.
  cypressSplit(on, config)
  // </init:split>

  return config
}
