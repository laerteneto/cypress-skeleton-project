/**
 * Target environments the suite can run against.
 *
 * Pick one with `--expose environment=<name>` (or the TEST_ENV environment variable).
 * Add your own environments here; keep secrets OUT of this file (see README > Secrets).
 * The shape of each entry is documented in cypress/types/environment.d.ts.
 */
import type { EnvironmentDefinition } from '../types/environment'

export const environments = {
  // <init:examples>
  /** Public demo application used by the example specs. Replace with your own app. */
  demo: {
    baseUrl: 'https://the-internet.herokuapp.com',
    allowTests: true,
    // Published on https://the-internet.herokuapp.com/login, so not a secret.
    publicDefaults: {
      APP_USERNAME: 'tomsmith',
      APP_PASSWORD: 'SuperSecretPassword!'
    }
  },
  // </init:examples>
  local: {
    baseUrl: 'http://localhost:3000',
    allowTests: true
  },
  staging: {
    baseUrl: 'https://staging.example.com',
    allowTests: true
  },
  production: {
    baseUrl: 'https://www.example.com',
    // Flip to true only for a read-only smoke suite you trust to run against production.
    allowTests: false
  }
} satisfies Record<string, EnvironmentDefinition>

export type EnvironmentName = keyof typeof environments

/** Environment used when none is passed on the command line. */
export const DEFAULT_ENVIRONMENT: EnvironmentName = 'demo'
