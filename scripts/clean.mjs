/**
 * Removes generated Cypress output (reports, screenshots, videos, downloads).
 * Cross-platform replacement for `rm -rf`.
 */
import { rmSync } from 'node:fs'

const generatedFolders = ['cypress/reports', 'cypress/screenshots', 'cypress/videos', 'cypress/downloads']

for (const folder of generatedFolders) {
  rmSync(folder, { recursive: true, force: true })
  console.log(`removed ${folder}`)
}
