import { DEFAULT_ENVIRONMENT, environments, type EnvironmentName } from '../config/environments.mjs'
import type { EnvironmentDefinition } from '../types/environment'

const isEnvironmentName = (name: string): name is EnvironmentName => Object.hasOwn(environments, name)

/**
 * Resolves the target environment and applies it to the Cypress config.
 *
 * Precedence: `--expose environment=<name>` > TEST_ENV variable > DEFAULT_ENVIRONMENT.
 * Refuses to start when the environment is unknown or has `allowTests: false`.
 */
export function applyEnvironment(config: Cypress.PluginConfigOptions): Cypress.PluginConfigOptions {
  // `||` (not `??`): CI passes unset variables as empty strings.
  const requested = String(config.expose['environment'] || process.env['TEST_ENV'] || DEFAULT_ENVIRONMENT)

  if (!isEnvironmentName(requested)) {
    throw new Error(`Unknown environment "${requested}". Known environments: ${Object.keys(environments).join(', ')}.`)
  }

  const environment: EnvironmentDefinition = environments[requested]

  if (!environment.allowTests) {
    throw new Error(
      `Environment "${requested}" is protected (allowTests: false). Refusing to run tests against ${environment.baseUrl}.`
    )
  }

  // CYPRESS_BASE_URL (e.g. a per-PR preview deployment) wins over the environment file.
  const baseUrl = process.env['CYPRESS_BASE_URL'] || environment.baseUrl

  config.baseUrl = baseUrl
  config.expose['environment'] = requested
  config.expose['apiUrl'] = environment.apiUrl ?? baseUrl

  // Fill public defaults only where no real value was provided (CI secret, cypress.env.json, --env).
  for (const [key, value] of Object.entries(environment.publicDefaults ?? {})) {
    const current: unknown = config.env[key]
    if (current === undefined || current === null || current === '') config.env[key] = value
  }

  console.log(`[environment] Running against "${requested}" (${baseUrl})`)

  return config
}
