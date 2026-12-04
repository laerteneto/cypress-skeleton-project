import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const REPORT_FILE = 'cypress/reports/flaky-tests.json'

/**
 * Lists tests that failed at least once and then passed on retry.
 *
 * Retries keep CI green through infrastructure noise, but they also hide real problems.
 * This report (printed at the end of the run and published in the CI job summary) makes
 * flaky tests visible so they get fixed instead of silently retried forever.
 */
export function registerFlakyTestReport(on: Cypress.PluginEvents): void {
  on('after:run', (results) => {
    if (!('runs' in results)) return

    const flakyTests = results.runs.flatMap((run) =>
      run.tests
        .filter((test) => test.state === 'passed' && test.attempts.length > 1)
        .map((test) => ({ spec: run.spec.relative, title: test.title.join(' › '), attempts: test.attempts.length }))
    )

    mkdirSync(path.dirname(REPORT_FILE), { recursive: true })
    writeFileSync(REPORT_FILE, `${JSON.stringify(flakyTests, null, 2)}\n`)

    if (flakyTests.length > 0) {
      console.warn(`\n⚠ ${flakyTests.length} flaky test(s) passed only after a retry:`)
      for (const { spec, title, attempts } of flakyTests) console.warn(`  - ${spec}: ${title} (${attempts} attempts)`)
    }
  })
}
