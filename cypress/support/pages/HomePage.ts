import { assertPageLoaded } from '../utils/assertions'
import { BasePage } from './BasePage'

export class HomePage extends BasePage {
  constructor() {
    super('/')
  }

  /** Asserts the page finished loading and rendered something. */
  assertLoaded(): this {
    assertPageLoaded()

    return this
  }
}
