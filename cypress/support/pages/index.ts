/**
 * Single import point for page objects:
 *   import { homePage } from '../../support/pages'
 *
 * Page objects are stateless, so one shared instance per page is enough.
 * Register every new page here.
 */
import { HomePage } from './HomePage'
// <init:examples>
import { LoginPage } from './LoginPage'
import { SecurePage } from './SecurePage'
// </init:examples>

export const homePage = new HomePage()
// <init:examples>
export const loginPage = new LoginPage()
export const securePage = new SecurePage()
// </init:examples>
