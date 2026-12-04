/**
 * Browser launch tweaks that make headless CI runs deterministic.
 */
export function registerBrowserLaunchOptions(on: Cypress.PluginEvents, config: Cypress.PluginConfigOptions): void {
  on('before:browser:launch', (browser, launchOptions) => {
    if (browser.family === 'chromium' && browser.isHeadless) {
      // Match the configured viewport so screenshots and videos are not cropped.
      launchOptions.args.push(`--window-size=${config.viewportWidth},${config.viewportHeight}`)
      // Containers often have a tiny /dev/shm, which crashes Chrome on heavy pages.
      launchOptions.args.push('--disable-dev-shm-usage')
    }

    if (browser.family === 'firefox' && browser.isHeadless) {
      launchOptions.args.push(`--width=${config.viewportWidth}`, `--height=${config.viewportHeight}`)
    }

    return launchOptions
  })
}
