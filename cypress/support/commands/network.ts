/**
 * Network emulation through the Chrome DevTools Protocol (Chrome, Edge, Chromium only).
 * Useful for testing loading states, timeouts and offline behaviour.
 */

const sendCdp = (command: string, params: Record<string, unknown> = {}) =>
  cy.wrap(Cypress.automation('remote:debugger:protocol', { command, params }), { log: false })

Cypress.Commands.add('setNetworkConditions', (conditions: Cypress.NetworkConditions) => {
  if (Cypress.browser.family !== 'chromium') {
    throw new Error(
      `cy.setNetworkConditions() needs a Chromium browser, but the current browser is ${Cypress.browser.name}.`
    )
  }

  Cypress.log({ name: 'network', message: JSON.stringify(conditions) })

  sendCdp('Network.enable')
  sendCdp('Network.emulateNetworkConditions', {
    offline: conditions.offline ?? false,
    latency: conditions.latency ?? 0,
    downloadThroughput: conditions.downloadThroughput ?? -1,
    uploadThroughput: conditions.uploadThroughput ?? -1
  })
})

Cypress.Commands.add('resetNetworkConditions', () => {
  if (Cypress.browser.family !== 'chromium') {
    return
  }

  sendCdp('Network.emulateNetworkConditions', {
    offline: false,
    latency: 0,
    downloadThroughput: -1,
    uploadThroughput: -1
  })
  sendCdp('Network.disable')
})
