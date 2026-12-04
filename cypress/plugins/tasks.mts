import { existsSync, readdirSync, rmSync } from 'node:fs'

/**
 * Node-side helpers callable from tests with cy.task().
 * Every task must return a value or null (never undefined).
 */
export function registerTasks(on: Cypress.PluginEvents, config: Cypress.PluginConfigOptions): void {
  const downloadsFolder = config.downloadsFolder

  on('task', {
    /** Prints a message in the terminal running Cypress (useful in CI logs). */
    log(message: string) {
      console.log(message)

      return null
    },

    /** Lists the files currently in the downloads folder. */
    listDownloads(): string[] {
      return existsSync(downloadsFolder) ? readdirSync(downloadsFolder) : []
    },

    /** Empties the downloads folder so download assertions start from a clean state. */
    clearDownloads() {
      rmSync(downloadsFolder, { recursive: true, force: true })

      return null
    }
  })
}
