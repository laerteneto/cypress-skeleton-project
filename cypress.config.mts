import { defineConfig } from 'cypress'

import { setupNodeEvents } from './cypress/plugins/index.mjs'

const isCI = Boolean(process.env['CI'])

export default defineConfig({
  // <init:cloud>
  // Cypress Cloud project id (https://docs.cypress.io/cloud/get-started/setup). Safe to commit.
  projectId: process.env['CYPRESS_PROJECT_ID'] || null,
  // </init:cloud>

  viewportWidth: 1440,
  viewportHeight: 900,

  defaultCommandTimeout: 8000,
  requestTimeout: 15000,
  pageLoadTimeout: 60000,

  // Retries absorb infrastructure noise in CI only. A test that needs a retry is reported as flaky.
  retries: { runMode: 2, openMode: 0 },

  video: isCI,
  screenshotOnRunFailure: true,
  trashAssetsBeforeRuns: true,

  downloadsFolder: 'cypress/downloads',
  screenshotsFolder: 'cypress/screenshots',
  videosFolder: 'cypress/videos',
  fixturesFolder: 'cypress/fixtures',

  reporter: 'cypress-multi-reporters',
  reporterOptions: {
    reporterEnabled: 'cypress-mochawesome-reporter, mocha-junit-reporter',
    cypressMochawesomeReporterReporterOptions: {
      reportDir: 'cypress/reports/html',
      reportPageTitle: 'E2E test report',
      charts: true,
      embeddedScreenshots: true,
      inlineAssets: true,
      saveAllAttempts: false
    },
    mochaJunitReporterReporterOptions: {
      mochaFile: 'cypress/reports/junit/results-[hash].xml',
      testsuitesTitle: 'Cypress E2E',
      jenkinsMode: true
    }
  },

  // Non-secret values, readable synchronously with Cypress.expose(). Override with --expose key=value.
  expose: {
    // Pre-filter spec files and hide filtered tests when running by tag (cy-grep).
    grepFilterSpecs: true,
    grepOmitFiltered: true
  },

  e2e: {
    specPattern: 'cypress/e2e/**/*.cy.{js,ts}',
    // Tests slower than this are highlighted in the results.
    slowTestThreshold: 15000,
    // Adds a "Run all specs" button to `cypress open`.
    experimentalRunAllSpecs: true,
    setupNodeEvents
  }
})
