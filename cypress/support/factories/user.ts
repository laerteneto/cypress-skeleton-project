// Import a single locale: the full faker bundle slows down spec bundling noticeably.
import { faker } from '@faker-js/faker/locale/en'

export interface User {
  username: string
  password: string
  email: string
  firstName: string
  lastName: string
}

/**
 * Builds a random, unique user. Override only the fields a test cares about:
 *   buildUser({ password: '' })
 */
export const buildUser = (overrides: Partial<User> = {}): User => {
  const firstName = faker.person.firstName()
  const lastName = faker.person.lastName()

  return {
    firstName,
    lastName,
    username: faker.internet.username({ firstName, lastName }).toLowerCase(),
    email: faker.internet.email({ firstName, lastName }).toLowerCase(),
    password: faker.internet.password({ length: 16, prefix: 'Aa1!' }),
    ...overrides
  }
}
