// @ts-check
import js from '@eslint/js'
import prettier from 'eslint-config-prettier/flat'
import pluginCypress from 'eslint-plugin-cypress'
import pluginMocha from 'eslint-plugin-mocha'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'
import tseslint from 'typescript-eslint'

/**
 * ESLint flat config. Formatting is Prettier's job; ESLint only reports code-quality problems.
 * Works for both the TypeScript and the JavaScript flavour of the project.
 */
export default defineConfig([
  globalIgnores([
    'node_modules/',
    '.pnpm-store/',
    '.cache/',
    'test-results/',
    'cypress/downloads/',
    'cypress/reports/',
    'cypress/screenshots/',
    'cypress/videos/',
    '.claude/',
    '.agents/'
  ]),

  // Every JavaScript/TypeScript file.
  {
    extends: [js.configs.recommended],
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: {
      eqeqeq: ['error', 'always'],
      'no-console': 'off',
      'no-var': 'error',
      'prefer-const': 'error',
      'object-shorthand': 'error',
      'prefer-template': 'error'
    }
  },

  // TypeScript files: type-aware rules.
  {
    files: ['**/*.{ts,mts,cts}'],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname }
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
      '@typescript-eslint/no-namespace': ['error', { allowDeclarations: true }],
      // Cypress chains are thenables but must never be awaited.
      '@typescript-eslint/no-floating-promises': 'off',
      '@typescript-eslint/no-confusing-void-expression': 'off',
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      // Empty strings are treated as "not set" (CI passes unset variables as '').
      '@typescript-eslint/prefer-nullish-coalescing': ['error', { ignorePrimitives: { string: true } }]
    }
  },

  // Type declaration files describe existing shapes; some strict rules do not apply.
  {
    files: ['**/*.d.ts'],
    rules: {
      '@typescript-eslint/consistent-type-definitions': 'off',
      '@typescript-eslint/method-signature-style': 'off'
    }
  },

  // Code that runs in the browser (specs, support files, page objects).
  {
    files: ['cypress/e2e/**', 'cypress/support/**'],
    extends: [pluginCypress.configs.recommended, pluginMocha.configs.recommended],
    rules: {
      'cypress/no-debug': 'error',
      'cypress/no-pause': 'error',
      'cypress/no-xpath': 'error',
      'cypress/no-force': 'warn',
      'cypress/assertion-before-screenshot': 'error',
      'cypress/no-chained-get': 'error',
      // Block focused/skipped tests from being merged.
      'mocha/no-exclusive-tests': 'error',
      'mocha/no-pending-tests': 'error',
      // Cypress-specific Mocha adjustments.
      'mocha/no-mocha-arrows': 'off',
      'mocha/no-async-in-sync-tests': 'off',
      'mocha/no-setup-in-describe': 'off',
      'mocha/max-top-level-suites': ['error', { limit: 1 }],
      // Specs use chai assertions such as `expect(x).to.be.true`.
      '@typescript-eslint/no-unused-expressions': 'off',
      'no-unused-expressions': 'off'
    }
  },

  // Code that runs in Node (config, plugins, scripts).
  {
    files: [
      '*.{js,mjs,cjs,ts,mts,cts}',
      'cypress/plugins/**',
      'cypress/config/**',
      'scripts/**',
      // <init:template>
      'packages/**'
      // </init:template>
    ],
    languageOptions: { globals: { ...globals.node } }
  },

  // Must stay last: turns off every rule that would fight with Prettier.
  prettier
])
