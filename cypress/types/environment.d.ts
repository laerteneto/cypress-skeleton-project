/** Shape of an entry in cypress/config/environments.mts. */
export interface EnvironmentDefinition {
  /** Root URL used by cy.visit() and relative cy.request() calls. */
  baseUrl: string
  /** Root URL for API tests. Defaults to baseUrl. */
  apiUrl?: string
  /**
   * Safety switch. When false, the run is refused before any test starts,
   * so nobody can accidentally run destructive tests against this environment.
   */
  allowTests: boolean
  /**
   * Non-secret defaults for secrets. Only use this for public, throw-away credentials
   * (like the demo site's published test user). Real secrets come from CI secrets
   * or a git-ignored cypress.env.json.
   */
  publicDefaults?: Record<string, string>
}
