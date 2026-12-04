#!/usr/bin/env node
/**
 * One-time project setup for teams adopting this skeleton.
 *
 *   pnpm run init                         interactive
 *   pnpm run init --yes --language js     non-interactive (CI); every question has a flag
 *
 * What it does:
 *   - asks a few questions (layout, owner, language, test structure, CI provider, Cypress Cloud, modules, URLs)
 *   - removes what you did not choose (files, dependencies, CI jobs, docs sections)
 *   - converts the project to JavaScript if asked (keeps type checking through jsconfig + checkJs)
 *   - for the "inside an app repository" layout, moves the suite into a self-contained e2e/ folder
 *   - removes itself, then reinstalls dependencies
 *
 * Optional code is wrapped in marker comments in the template:
 *   <init:feature> ... </init:feature>     kept only when the feature is selected
 * The marker lines are always removed, so the result is clean code.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import path from 'node:path'
import { parseArgs } from 'node:util'

import * as prompts from '@clack/prompts'

const ROOT = path.resolve(import.meta.dirname, '..')
/** GitHub repository of the template itself (owner/name). */
const TEMPLATE_REPOSITORY = 'laerteneto/cypress-skeleton-project'
const SELF = path.relative(ROOT, import.meta.filename)

const SKIPPED_DIRECTORIES = new Set([
  'node_modules',
  '.git',
  '.pnpm-store',
  'reports',
  'videos',
  'screenshots',
  'downloads'
])
const TEXT_EXTENSIONS = new Set(['.ts', '.mts', '.js', '.mjs', '.cjs', '.json', '.md', '.yml', '.yaml', ''])

// ---------------------------------------------------------------------------------------------------------------------
// Command line
// ---------------------------------------------------------------------------------------------------------------------

const { values: flags } = parseArgs({
  allowNegative: true,
  options: {
    yes: { type: 'boolean', short: 'y', default: false },
    name: { type: 'string' },
    layout: { type: 'string' },
    'app-start': { type: 'string' },
    'app-url': { type: 'string' },
    company: { type: 'string' },
    language: { type: 'string' },
    structure: { type: 'string' },
    ci: { type: 'string' },
    cloud: { type: 'boolean' },
    'project-id': { type: 'string' },
    'staging-url': { type: 'string' },
    examples: { type: 'boolean' },
    a11y: { type: 'boolean' },
    'ai-prompt': { type: 'boolean' },
    'ai-skills': { type: 'boolean' },
    'code-security': { type: 'boolean' },
    install: { type: 'boolean', default: true },
    help: { type: 'boolean', short: 'h', default: false }
  }
})

if (flags.help) {
  console.log(`Usage: pnpm run init [options]

  -y, --yes                 Accept defaults for every question that has no flag
      --name <name>         package.json name
      --layout <standalone|app>
                            Where the tests live: their own repository, or inside the application's repository.
                            Run from a folder inside the app repository (e.g. my-app/e2e) to set it up in place;
                            app is then the default
      --app-start <command> app layout: command that starts the app in CI (default: npm start)
      --app-url <url>       app layout: URL to wait for before the tests run (default: http://localhost:3000)
      --company <name>      Company or team that owns the project (package.json author, LICENSE copyright)
      --language <ts|js>    TypeScript (default) or JavaScript
      --structure <pom|functional|commands>
                            Test structure: page objects (default), functional helpers, or custom commands only
      --ci <github|gitlab|bitbucket>
                            CI provider: GitHub Actions (default), GitLab CI/CD or Bitbucket Pipelines
      --[no-]cloud          Use Cypress Cloud for recording/parallelization (default: no, uses cypress-split)
      --project-id <id>     Cypress Cloud project id
      --staging-url <url>   Base URL of your staging environment
      --[no-]examples       Keep the example specs and page objects (default: yes)
      --[no-]a11y           Keep accessibility testing with axe-core (default: yes)
      --[no-]ai-prompt      Keep the cy.prompt() example (Cloud only, default: yes)
      --[no-]ai-skills      Keep the official Cypress AI agent skills, which work with
                            Claude Code, Cursor and Copilot (default: yes)
      --[no-]code-security  GitHub only: keep the CodeQL and dependency review workflows (default: yes).
                            Private repositories need GitHub Advanced Security (Code Security) for them
      --no-install          Skip "pnpm install" at the end (standalone layout only)`)
  process.exit(0)
}

// ---------------------------------------------------------------------------------------------------------------------
// Questions
// ---------------------------------------------------------------------------------------------------------------------

const exitIfCancelled = (value) => {
  if (prompts.isCancel(value)) {
    prompts.cancel('Setup cancelled. Nothing was changed.')
    process.exit(1)
  }

  return value
}

/** Uses the flag when given, the default with --yes, otherwise asks. */
const ask = async (flag, fallback, question) => {
  if (flag !== undefined) return flag
  if (flags.yes) return fallback

  return exitIfCancelled(await question())
}

const readJson = (file) => JSON.parse(readFileSync(path.join(ROOT, file), 'utf8'))
const writeJson = (file, data) => writeFileSync(path.join(ROOT, file), `${JSON.stringify(data, null, 2)}\n`)

/** Runs git and returns its output, or undefined when git fails (not a repository, git not installed…). */
const git = (cwd, ...args) => {
  try {
    return execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    return undefined
  }
}

/**
 * The repository this copy was placed in, e.g. my-app/ for a copy in my-app/e2e/. Undefined for a copy that is a
 * repository of its own, and for one the surrounding repository ignores (a scratch copy, for example).
 */
const HOST = (() => {
  const host = git(path.dirname(ROOT), 'rev-parse', '--show-toplevel')
  if (!host) return undefined
  const ignored = git(host, 'check-ignore', `${ROOT}/`) !== undefined

  return ignored ? undefined : host
})()

prompts.intro('Cypress skeleton setup')

if (!existsSync(path.join(ROOT, 'tsconfig.json'))) {
  prompts.cancel('This project has already been initialised (tsconfig.json not found).')
  process.exit(1)
}

const currentName = readJson('package.json').name

const answers = {
  name: await ask(flags.name, currentName, () =>
    prompts.text({
      message: 'Project name (package.json "name")',
      initialValue: currentName,
      validate: (value) => (/^[a-z0-9@][a-z0-9._/-]*$/.test(value ?? '') ? undefined : 'Use lowercase, digits, - . _ /')
    })
  ),

  // Inside an existing repository, the app layout is the natural choice.
  layout: await ask(flags.layout, HOST ? 'app' : 'standalone', () =>
    prompts.select({
      message: 'Where will the tests live?',
      initialValue: HOST ? 'app' : 'standalone',
      options: HOST
        ? [
            {
              value: 'app',
              label: `Inside this repository (${path.basename(HOST)})`,
              hint: `the suite stays in ${path.relative(HOST, ROOT)}/, CI files go to the repository root`
            },
            { value: 'standalone', label: 'In their own repository', hint: 'a separate project in this folder' }
          ]
        : [
            { value: 'standalone', label: 'In their own repository', hint: 'this template as it is' },
            {
              value: 'app',
              label: 'Inside an app repository',
              hint: 'a self-contained e2e/ folder to copy next to the app code; CI starts the app first'
            }
          ]
    })
  ),

  company: await ask(flags.company, '', () =>
    prompts.text({
      message: 'Company or team that owns this project (package.json author and LICENSE; leave empty to skip)',
      placeholder: 'Acme Corp'
    })
  ),

  language: await ask(flags.language, 'ts', () =>
    prompts.select({
      message: 'Language',
      options: [
        { value: 'ts', label: 'TypeScript', hint: 'recommended: autocomplete and compile-time checks' },
        { value: 'js', label: 'JavaScript', hint: 'still type-checked through jsconfig.json + checkJs' }
      ]
    })
  ),

  structure: await ask(flags.structure, 'pom', () =>
    prompts.select({
      message: 'Which test structure do you want?',
      options: [
        { value: 'pom', label: 'Page objects', hint: 'one class per page under support/pages/' },
        {
          value: 'functional',
          label: 'Functional helpers',
          hint: 'plain exported functions per feature under support/actions/'
        },
        { value: 'commands', label: 'Custom commands only', hint: 'typed cy.* commands under support/commands/app/' }
      ]
    })
  ),

  ci: await ask(flags.ci, 'github', () =>
    prompts.select({
      message: 'Which CI provider does your company use?',
      options: [
        { value: 'github', label: 'GitHub Actions', hint: 'full setup: Dependabot, CodeQL, AI review' },
        { value: 'gitlab', label: 'GitLab CI/CD', hint: 'pipeline + Renovate for dependency updates' },
        { value: 'bitbucket', label: 'Bitbucket Pipelines', hint: 'pipeline + Renovate for dependency updates' }
      ]
    })
  ),

  cloud: await ask(flags.cloud, false, () =>
    prompts.select({
      message: 'How should CI record and parallelize test runs?',
      options: [
        { value: false, label: 'Free: cypress-split on your CI machines', hint: 'no account needed' },
        {
          value: true,
          label: 'Cypress Cloud',
          hint: 'recording, smart parallelization, Test Replay, cy.prompt (paid plans)'
        }
      ]
    })
  ),

  stagingUrl: await ask(flags['staging-url'], '', () =>
    prompts.text({
      message: 'Base URL of your staging environment (leave empty to fill in later)',
      placeholder: 'https://staging.example.com',
      validate: (value) =>
        !value || /^https?:\/\/\S+$/.test(value) ? undefined : 'Must start with http:// or https://'
    })
  ),

  examples: await ask(flags.examples, true, () =>
    prompts.confirm({ message: 'Keep the example specs? (they run against a public demo site)' })
  ),

  a11y: await ask(flags.a11y, true, () => prompts.confirm({ message: 'Include accessibility testing (axe-core)?' })),

  aiSkills: await ask(flags['ai-skills'], true, () =>
    prompts.confirm({
      message: 'Include the official Cypress AI agent skills? (works with Claude Code, Cursor and Copilot)'
    })
  )
}
answers.company = (answers.company ?? '').trim()

const STRUCTURES = {
  pom: 'Page objects',
  functional: 'Functional helpers',
  commands: 'Custom commands only'
}
if (!(answers.structure in STRUCTURES)) {
  prompts.cancel(`Unknown --structure "${answers.structure}". Use one of: ${Object.keys(STRUCTURES).join(', ')}.`)
  process.exit(1)
}
if (!['ts', 'js'].includes(answers.language)) {
  prompts.cancel(`Unknown --language "${answers.language}". Use ts or js.`)
  process.exit(1)
}
const CI_PROVIDERS = {
  github: 'GitHub Actions',
  gitlab: 'GitLab CI/CD',
  bitbucket: 'Bitbucket Pipelines'
}
if (!(answers.ci in CI_PROVIDERS)) {
  prompts.cancel(`Unknown --ci "${answers.ci}". Use one of: ${Object.keys(CI_PROVIDERS).join(', ')}.`)
  process.exit(1)
}

const LAYOUTS = {
  standalone: 'Standalone repository',
  app: 'Inside an app repository'
}
if (!(answers.layout in LAYOUTS)) {
  prompts.cancel(`Unknown --layout "${answers.layout}". Use one of: ${Object.keys(LAYOUTS).join(', ')}.`)
  process.exit(1)
}
const inApp = answers.layout === 'app'
if (inApp && !flags.install) {
  // The suite gets its own node_modules in e2e/, which the final formatting step needs.
  prompts.cancel('--no-install is not supported with --layout app.')
  process.exit(1)
}

// Where the app layout puts things. In place (this copy sits inside the app repository): the suite stays in this
// folder and the CI files go to the repository root. Otherwise the suite moves into e2e/ next to the CI files, and
// both are copied into the app repository by hand.
const inPlace = inApp && HOST !== undefined
const CI_ROOT = inPlace ? HOST : ROOT
const SUITE = inPlace ? ROOT : path.join(ROOT, 'e2e')
/** The suite's folder relative to the repository root, with forward slashes, as CI paths and globs need it. */
const SUITE_DIR = path.relative(CI_ROOT, SUITE).split(path.sep).join('/')
if (inApp && !/^[\w.-]+(\/[\w.-]+)*$/.test(SUITE_DIR)) {
  prompts.cancel(`Rename the folder "${SUITE_DIR}": CI paths need letters, digits, "-", "." or "_" only.`)
  process.exit(1)
}

// The app layout: CI starts the application before the tests and waits for its URL.
const APP_URL = /^https?:\/\/[^\s'"`]+$/
answers.appStart = inApp
  ? await ask(flags['app-start'], 'npm start', () =>
      prompts.text({
        message: 'Command that starts your app in CI (runs from the repository root)',
        initialValue: 'npm start',
        validate: (value) => (value?.trim() ? undefined : 'Enter a command')
      })
    )
  : ''
answers.appUrl = inApp
  ? await ask(flags['app-url'], 'http://localhost:3000', () =>
      prompts.text({
        message: 'URL to wait for before the tests run (also the "local" environment of the suite)',
        initialValue: 'http://localhost:3000',
        validate: (value) => (APP_URL.test(value ?? '') ? undefined : 'Must start with http:// or https://')
      })
    )
  : ''
answers.appStart = answers.appStart.trim()
if (inApp && (!answers.appStart || answers.appStart.includes('\n') || !APP_URL.test(answers.appUrl))) {
  prompts.cancel('--app-start must be a one-line command and --app-url must start with http:// or https://.')
  process.exit(1)
}

// CodeQL and dependency review are GitHub features. Inside an app repository they scan the whole repository,
// which the app's owners set up (CodeQL refuses to run next to an existing default setup).
answers.codeSecurity =
  answers.ci === 'github' && !inApp
    ? await ask(flags['code-security'], true, () =>
        prompts.confirm({
          message:
            'Include the CodeQL and dependency review workflows? On private repositories they need ' +
            'GitHub Advanced Security (Code Security); public repositories always have it.'
        })
      )
    : false

answers.projectId = answers.cloud
  ? await ask(flags['project-id'], '', () =>
      prompts.text({ message: 'Cypress Cloud project id (leave empty to set CYPRESS_PROJECT_ID later)' })
    )
  : ''

answers.aiPrompt = answers.cloud
  ? await ask(flags['ai-prompt'], true, () => prompts.confirm({ message: 'Include the cy.prompt() AI example spec?' }))
  : false

/** CI and dependency-update files the app layout writes to the repository root. */
const CI_OUTPUTS = {
  github: [
    '.github/workflows/e2e.yml',
    '.github/workflows/e2e-nightly.yml',
    '.github/workflows/e2e-ai-review.yml',
    '.github/actions/setup-e2e/action.yml',
    '.github/dependabot.yml'
  ],
  gitlab: ['.gitlab-ci.yml', 'renovate.json'],
  bitbucket: ['bitbucket-pipelines.yml', 'renovate.json']
}
/** Other names under which a repository may already have the same file. */
const SAME_PURPOSE = {
  '.github/dependabot.yml': ['.github/dependabot.yml', '.github/dependabot.yaml'],
  '.gitlab-ci.yml': ['.gitlab-ci.yml', '.gitlab-ci.yaml'],
  'renovate.json': [
    'renovate.json',
    'renovate.json5',
    '.renovaterc',
    '.renovaterc.json',
    '.renovaterc.json5',
    '.github/renovate.json',
    '.github/renovate.json5',
    '.gitlab/renovate.json',
    '.gitlab/renovate.json5'
  ]
}
/** Inside the suite: our version of every CI file the repository already has, to merge by hand. */
const MERGE_FOLDER = 'ci-to-merge'
const conflicts = inPlace
  ? CI_OUTPUTS[answers.ci].filter((file) =>
      (SAME_PURPOSE[file] ?? [file]).some((existing) => existsSync(path.join(CI_ROOT, existing)))
    )
  : []

// ---------------------------------------------------------------------------------------------------------------------
// Plan
// ---------------------------------------------------------------------------------------------------------------------

/** Feature flags matching the <init:feature> markers used across the template. */
const features = {
  template: false,
  standalone: !inApp,
  'in-app': inApp,
  ts: answers.language === 'ts',
  pom: answers.structure === 'pom',
  functional: answers.structure === 'functional',
  commands: answers.structure === 'commands',
  github: answers.ci === 'github',
  gitlab: answers.ci === 'gitlab',
  bitbucket: answers.ci === 'bitbucket',
  cloud: answers.cloud,
  split: !answers.cloud,
  examples: answers.examples,
  a11y: answers.a11y,
  'ai-prompt': answers.aiPrompt,
  'ai-skills': answers.aiSkills,
  'code-security': answers.codeSecurity
}

prompts.note(
  [
    `Layout:          ${LAYOUTS[answers.layout]}`,
    ...(inApp
      ? [
          `Suite folder:    ${inPlace ? `${SUITE_DIR}/ (stays here)` : 'e2e/ (copy it into your app repository)'}`,
          `CI files:        ${inPlace ? `${path.basename(CI_ROOT)}/ (repository root)` : 'next to e2e/'}`,
          ...(conflicts.length > 0
            ? [`Already there:   ${conflicts.join(', ')} (not overwritten: ours go to ${SUITE_DIR}/${MERGE_FOLDER}/)`]
            : []),
          `App in CI:       ${answers.appStart}, then wait for ${answers.appUrl}`
        ]
      : []),
    `Owner:           ${answers.company || `(none: ${inApp ? '' : 'LICENSE and '}author removed)`}`,
    `Language:        ${answers.language === 'ts' ? 'TypeScript' : 'JavaScript'}`,
    `Test structure:  ${STRUCTURES[answers.structure]}`,
    `CI provider:     ${CI_PROVIDERS[answers.ci]}`,
    `CI runs:         ${answers.cloud ? 'Cypress Cloud (record + parallel)' : 'cypress-split (free)'}`,
    `Examples:        ${answers.examples ? 'kept' : 'removed'}`,
    `Accessibility:   ${answers.a11y ? 'kept' : 'removed'}`,
    `cy.prompt():     ${answers.aiPrompt ? 'kept' : 'removed'}`,
    `AI skills:       ${answers.aiSkills ? 'kept' : 'removed'}`,
    `Security scans:  ${answers.codeSecurity ? 'CodeQL + dependency review kept' : inApp ? 'left to the app repository' : 'removed'}`,
    `Dependency bot:  ${answers.ci === 'github' ? 'Dependabot' : 'Renovate'}`
  ].join('\n'),
  'Summary'
)

if (!flags.yes) {
  const proceed = exitIfCancelled(await prompts.confirm({ message: 'Apply these changes? (this removes files)' }))
  if (!proceed) {
    prompts.cancel('Setup cancelled. Nothing was changed.')
    process.exit(1)
  }
}

// ---------------------------------------------------------------------------------------------------------------------
// Apply
// ---------------------------------------------------------------------------------------------------------------------

const remove = (...relativePaths) => {
  for (const relativePath of relativePaths) rmSync(path.join(ROOT, relativePath), { recursive: true, force: true })
}

/** Moves a file, creating the target folder. Files that do not exist are skipped. */
const moveFile = (from, to) => {
  if (!existsSync(path.join(ROOT, from))) return
  mkdirSync(path.dirname(path.join(ROOT, to)), { recursive: true })
  renameSync(path.join(ROOT, from), path.join(ROOT, to))
}

/** Rewrites a file in place. Files that do not exist (removed by an earlier step) are skipped. */
const editFile = (file, transform) => {
  const filePath = path.join(ROOT, file)
  let content
  try {
    content = readFileSync(filePath, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return
    throw error
  }
  writeFileSync(filePath, transform(content))
}

const walk = (directory = ROOT) =>
  readdirSync(directory).flatMap((entry) => {
    const fullPath = path.join(directory, entry)
    if (statSync(fullPath).isDirectory()) return SKIPPED_DIRECTORIES.has(entry) ? [] : walk(fullPath)

    return [path.relative(ROOT, fullPath)]
  })

/** Keeps or drops every <init:feature> block, and always drops the marker lines themselves. */
const applyMarkers = (content, file) => {
  const lines = content.split('\n')
  const output = []
  const open = []

  for (const [index, line] of lines.entries()) {
    const marker = /<(\/)?init:([\w-]+)>/.exec(line)

    if (!marker) {
      if (open.every((feature) => features[feature])) output.push(line)
      continue
    }

    const [, closing, feature] = marker
    if (!(feature in features)) throw new Error(`${file}:${index + 1}: unknown init feature "${feature}"`)

    if (closing) {
      if (open.pop() !== feature) throw new Error(`${file}:${index + 1}: unbalanced </init:${feature}>`)
    } else {
      open.push(feature)
    }
  }

  if (open.length > 0) throw new Error(`${file}: unclosed <init:${open.at(-1)}>`)

  return output.join('\n').replace(/\n{3,}/g, '\n\n')
}

const spinner = prompts.spinner()
spinner.start('Applying your choices')

// 1. Files that belong to features you did not pick.
if (!features.examples) {
  remove(
    'cypress/e2e/ui',
    'cypress/e2e/api',
    'cypress/support/pages/LoginPage.ts',
    'cypress/support/pages/SecurePage.ts',
    'cypress/support/actions/login.ts',
    'cypress/support/actions/secure-area.ts',
    'cypress/support/commands/app/login.ts',
    'cypress/fixtures/invalid-logins.json',
    'cypress/fixtures/stubbed-page.html'
  )
  editFile('cypress/config/environments.mts', (code) =>
    code.replace(
      "DEFAULT_ENVIRONMENT: EnvironmentName = 'demo'",
      `DEFAULT_ENVIRONMENT: EnvironmentName = '${inApp ? 'local' : 'staging'}'`
    )
  )
}

// Test structure: keep the chosen folder and its version of the example login spec.
const STRUCTURE_FILES = {
  pom: { folder: 'cypress/support/pages', spec: 'cypress/e2e/ui/login.cy.ts' },
  functional: { folder: 'cypress/support/actions', spec: 'cypress/e2e/ui/login.functional.cy.ts' },
  commands: { folder: 'cypress/support/commands/app', spec: 'cypress/e2e/ui/login.commands.cy.ts' }
}
for (const [structure, { folder, spec }] of Object.entries(STRUCTURE_FILES)) {
  if (structure !== answers.structure) remove(folder, spec)
}
const chosenSpec = STRUCTURE_FILES[answers.structure].spec
if (answers.structure !== 'pom' && existsSync(path.join(ROOT, chosenSpec))) {
  renameSync(path.join(ROOT, chosenSpec), path.join(ROOT, 'cypress/e2e/ui/login.cy.ts'))
}
editFile('README.md', (markdown) =>
  markdown.replace(
    /^(│ {3}├── )pages\/( +)# page objects\n/m,
    {
      pom: '$1pages/$2# page objects\n',
      functional: '$1actions/$2# functional helpers, one module per feature\n',
      commands: ''
    }[answers.structure]
  )
)
if (!features.a11y) remove('cypress/e2e/a11y', 'cypress/support/commands/accessibility.ts')
if (!features['ai-prompt']) remove('cypress/e2e/ai')
if (!features['ai-skills']) {
  remove('.claude/skills', '.agents', 'skills-lock.json')
  const claudeFolder = path.join(ROOT, '.claude')
  if (existsSync(claudeFolder) && readdirSync(claudeFolder).length === 0) remove('.claude')
}

// 2. Values from the answers.
if (inApp) {
  editFile('cypress/config/environments.mts', (code) => code.replace("'http://localhost:3000'", `'${answers.appUrl}'`))
}
if (answers.stagingUrl) {
  editFile('cypress/config/environments.mts', (code) => code.replace('https://staging.example.com', answers.stagingUrl))
}
if (answers.projectId) {
  editFile('cypress.config.mts', (code) =>
    code.replace("process.env['CYPRESS_PROJECT_ID'] || null", `'${answers.projectId}'`)
  )
  // The id now lives in the config file; CI no longer needs the repository variable.
  editFile('.github/workflows/ci.yml', (yaml) => yaml.replace(/\n\s*CYPRESS_PROJECT_ID: .*/, ''))
}
if (features.cloud) {
  // Lets AI agents (Claude Code, Cursor, VS Code) read Cypress Cloud runs. Authenticates with OAuth on first use.
  writeJson('.mcp.json', { mcpServers: { 'cypress-cloud': { type: 'http', url: 'https://mcp.cypress.io/mcp' } } })
}

if (!answers.codeSecurity) {
  remove('.github/workflows/codeql.yml', '.github/workflows/dependency-review.yml')
  editFile('README.md', (markdown) => markdown.replace(/^\| `(codeql|dependency-review)\.yml` .*\n/gm, ''))
}

// CI provider: keep only the chosen pipeline and its dependency-update bot (Dependabot on GitHub, Renovate elsewhere).
if (answers.ci === 'github') {
  remove('renovate.json')
} else {
  if (answers.ci === 'gitlab') {
    // GitLab reads code owners and merge request templates from .gitlab/.
    moveFile('.github/CODEOWNERS', '.gitlab/CODEOWNERS')
    editFile('.gitlab/CODEOWNERS', (codeowners) =>
      codeowners
        .replace(/^# https:\/\/docs\.github\.com.*$/m, '# https://docs.gitlab.com/user/project/codeowners/')
        .replace('# .github/             @your-org/platform-team', '# .gitlab-ci.yml       @your-org/platform-team')
    )
    moveFile('.github/pull_request_template.md', '.gitlab/merge_request_templates/Default.md')
  }
  remove('.github')
}
// Recommend the editor extension of the chosen provider.
editFile('.vscode/extensions.json', (json) =>
  json.replace(
    '"github.vscode-github-actions"',
    {
      github: '"github.vscode-github-actions"',
      gitlab: '"gitlab.gitlab-workflow"',
      bitbucket: '"atlassian.atlascode"'
    }[answers.ci]
  )
)
if (answers.ci !== 'gitlab') remove('.gitlab-ci.yml')
if (answers.ci !== 'bitbucket') remove('bitbucket-pipelines.yml')

// CI badge (GitHub only): point it at the new repository, or drop it when that cannot be determined.
// A new project has no remote yet: git() returns undefined without printing git's error.
const repositorySlug = /github\.com[:/]([\w.-]+\/[\w.-]+?)(?:\.git)?$/.exec(
  git(ROOT, 'remote', 'get-url', 'origin') ?? ''
)?.[1]
editFile('README.md', (markdown) =>
  answers.ci === 'github' && !inApp && repositorySlug && repositorySlug !== TEMPLATE_REPOSITORY
    ? markdown.replaceAll(TEMPLATE_REPOSITORY, repositorySlug)
    : markdown.replace(/^\[!\[CI\]\(.*\n/m, '')
)

// Ownership: the template's open-source licence and author do not apply to the new project.
// Inside an app repository, the app's licence covers the suite.
if (answers.company && !inApp) {
  writeFileSync(
    path.join(ROOT, 'LICENSE'),
    `Copyright (c) ${new Date().getFullYear()} ${answers.company}. All rights reserved.\n\n` +
      `This software is proprietary and confidential. It may not be copied, modified or distributed\n` +
      `without the written permission of ${answers.company}.\n`
  )
} else {
  remove('LICENSE')
}

// 3. package.json: identity, scripts and dependencies.
const packageJson = readJson('package.json')
packageJson.name = answers.name
packageJson.version = '0.1.0'
packageJson.description = 'End-to-end tests with Cypress'
packageJson.license = 'UNLICENSED'
if (answers.company) packageJson.author = answers.company
else delete packageJson.author
delete packageJson.keywords
delete packageJson.repository
delete packageJson.scripts.init

const removedDependencies = ['@clack/prompts']
if (inApp) {
  // Git hooks and commit conventions belong to the app repository.
  delete packageJson.scripts.prepare
  removedDependencies.push('husky', 'lint-staged', '@commitlint/cli', '@commitlint/config-conventional')
} else {
  // Only CI in the app layout waits for the app to start.
  removedDependencies.push('wait-on')
}
if (!features.split) removedDependencies.push('cypress-split')
if (!features.a11y) removedDependencies.push('cypress-axe', 'axe-core')
if (!features['ai-prompt']) delete packageJson.scripts['cy:ai']
if (!features['ai-skills']) delete packageJson.scripts['ai:skills:update']
for (const dependency of removedDependencies) delete packageJson.devDependencies[dependency]
writeJson('package.json', packageJson)

// 4. Template-only files (versioning of the skeleton itself, the npm launcher).
remove(
  SELF,
  'packages',
  '.github/workflows/release.yml',
  'release-please-config.json',
  '.release-please-manifest.json',
  'CHANGELOG.md'
)

// 5. Marker blocks everywhere.
for (const file of walk()) {
  if (!TEXT_EXTENSIONS.has(path.extname(file))) continue
  const content = readFileSync(path.join(ROOT, file), 'utf8')
  if (/<\/?init:[\w-]+>/.test(content)) writeFileSync(path.join(ROOT, file), applyMarkers(content, file))
}

if (!features.a11y) {
  editFile('tsconfig.json', (json) => json.replace(', "cypress-axe"', ''))
  editFile('pnpm-workspace.yaml', (yaml) => yaml.replace(/\n# Only silences[\s\S]*$/, '\n'))
}

// 6. TypeScript -> JavaScript.
if (answers.language === 'js') {
  const sources = walk().filter((file) => /\.m?ts$/.test(file) && !file.endsWith('.d.ts'))

  // stripTypeScriptTypes() is stable enough for erasable syntax (enforced by "erasableSyntaxOnly"),
  // but Node still prints an ExperimentalWarning for it. Keep the output clean.
  const emitWarning = process.emitWarning.bind(process)
  process.emitWarning = (warning, ...rest) => {
    if (!String(warning).includes('stripTypeScriptTypes')) emitWarning(warning, ...rest)
  }

  for (const file of sources) {
    const javascript = stripTypeScriptTypes(readFileSync(path.join(ROOT, file), 'utf8'), { mode: 'strip' })
    writeFileSync(path.join(ROOT, file), javascript)
    renameSync(path.join(ROOT, file), path.join(ROOT, file.replace(/\.ts$/, '.js').replace(/\.mts$/, '.mjs')))
  }

  const { compilerOptions } = readJson('tsconfig.json')
  // TypeScript-syntax-only options that do not apply to JavaScript files.
  delete compilerOptions.verbatimModuleSyntax
  delete compilerOptions.erasableSyntaxOnly
  writeJson('jsconfig.json', {
    $schema: 'https://json.schemastore.org/jsconfig',
    compilerOptions: {
      ...compilerOptions,
      allowJs: true,
      // Type-check JavaScript files with the same strictness, minus mandatory annotations.
      checkJs: true,
      noImplicitAny: false,
      // Do not type-check the JavaScript inside node_modules; use the published type declarations instead.
      maxNodeModuleJsDepth: 0
    },
    include: ['cypress.config.mjs', 'cypress/**/*']
  })
  remove('tsconfig.json')

  const pkg = readJson('package.json')
  pkg.scripts.typecheck = 'tsc --project jsconfig.json'
  writeJson('package.json', pkg)

  // Keep file references in the docs accurate.
  for (const doc of ['README.md', 'AGENTS.md', 'CONTRIBUTING.md']) {
    editFile(doc, (markdown) =>
      markdown
        .replaceAll('.cy.ts', '.cy.js')
        .replaceAll('.mts', '.mjs')
        .replaceAll('pages/index.ts', 'pages/index.js')
        .replaceAll('tsconfig.json', 'jsconfig.json')
    )
  }
}

// 7. Inside an app repository: a self-contained suite folder, with the CI files at the repository root.
const CI_FILES = { github: '.github', gitlab: '.gitlab-ci.yml', bitbucket: 'bitbucket-pipelines.yml' }

/** CI files written to the repository root (in place), formatted at the end. */
const placedCiFiles = []

/**
 * Rewrites a CI file for the app layout. Every search must match the template: a miss means the template changed,
 * and generating a broken pipeline silently would be worse than failing here.
 */
const rewrite = (file, replacements) =>
  editFile(file, (content) =>
    replacements.reduce((text, [search, replacement]) => {
      const updated =
        typeof search === 'string' ? text.replaceAll(search, () => replacement) : text.replace(search, replacement)
      if (updated === text) throw new Error(`${file}: "${String(search)}" not found. Update the app layout in ${SELF}.`)

      return updated
    }, content)
  )

if (inApp) {
  const START_COMMENT = [
    "Start your app here, in the background, from the repository root. Install the app's",
    'dependencies first if it needs them (for example `npm ci && npm start`). Output: app.log.'
  ]
  const comment = (indent) => START_COMMENT.map((line) => `${indent}# ${line}\n`).join('')
  const waitForApp = `pnpm exec wait-on --timeout 120000 ${answers.appUrl}`
  const dir = SUITE_DIR

  // Files the app repository already owns.
  remove(
    '.husky',
    'commitlint.config.mjs',
    'lint-staged.config.mjs',
    'LICENSE',
    'SECURITY.md',
    '.github/CODEOWNERS',
    '.github/ISSUE_TEMPLATE',
    '.github/pull_request_template.md',
    '.gitlab'
  )

  if (features.github) {
    const pathFilter = (workflow) =>
      [`${dir}/**`, `.github/workflows/${workflow}`, '.github/actions/setup-e2e/**']
        .map((filePath) => `      - '${filePath}'\n`)
        .join('')
    const workingDirectory = `defaults:\n  run:\n    working-directory: ${dir}\n\njobs:\n`
    const startSteps = [
      comment('      '),
      '      - name: Start the app\n',
      '        working-directory: .\n',
      '        run: |\n',
      `          (${answers.appStart}) > app.log 2>&1 &\n\n`,
      '      - name: Wait for the app\n',
      `        run: ${waitForApp}\n\n`
    ].join('')
    const e2eSteps = [
      ['uses: ./.github/actions/setup\n', 'uses: ./.github/actions/setup-e2e\n'],
      ['          install: false\n', `          working-directory: ${dir}\n          install: false\n`],
      ['      - name: Run Cypress', `${startSteps}      - name: Run Cypress`]
    ]
    const failureArtifacts = [
      ['            cypress/', `            ${dir}/cypress/`],
      [`            ${dir}/cypress/videos\n`, `            ${dir}/cypress/videos\n            app.log\n`]
    ]

    rewrite('.github/workflows/ci.yml', [
      ['name: CI\n', 'name: E2E\n'],
      [
        '# Pull requests run',
        `# Runs only when ${dir}/ or this workflow changes (\`paths\`): add the app's folders to test app changes too.\n` +
          '# Pull requests run'
      ],
      [
        '  pull_request:\n  push:\n    branches: [main]\n',
        `  pull_request:\n    paths:\n${pathFilter('e2e.yml')}  push:\n    branches: [main]\n    paths:\n${pathFilter('e2e.yml')}`
      ],
      ['\njobs:\n', `\n${workingDirectory}`],
      [
        '    name: Test report\n',
        '    name: Test report\n    # No checkout in this job: results are downloaded to the workspace root.\n' +
          '    defaults:\n      run:\n        working-directory: .\n'
      ],
      ['"::warning file=\\(.spec)', `"::warning file=${dir}/\\(.spec)`],
      ['path: cypress/reports', `path: ${dir}/cypress/reports`],
      ...e2eSteps,
      ...(features.split ? failureArtifacts : [])
    ])
    rewrite('.github/workflows/nightly.yml', [
      ['name: Nightly regression\n', 'name: E2E nightly regression\n'],
      ['\njobs:\n', `\n${workingDirectory}`],
      ...e2eSteps,
      ...failureArtifacts
    ])
    rewrite('.github/workflows/ai-review.yml', [
      ['name: AI review\n', 'name: E2E AI review\n'],
      [
        '    types: [opened, synchronize, ready_for_review, reopened]\n',
        `    types: [opened, synchronize, ready_for_review, reopened]\n    paths:\n      - '${dir}/**'\n`
      ],
      ['Read AGENTS.md first', `Read ${dir}/AGENTS.md first`],
      ['Review only the diff of this pull request', `Review only the ${dir}/ changes of this pull request`]
    ])
    rewrite('.github/actions/setup/action.yml', [
      [
        'Installs pnpm, Node.js (from .nvmrc) and dependencies,',
        `Installs pnpm, Node.js (from ${dir}/.nvmrc) and the dependencies of the E2E suite in ${dir}/,`
      ],
      [/(uses: pnpm\/action-setup@.*\n)/, `$1      with:\n        package_json_file: ${dir}/package.json\n`],
      [
        'node-version-file: .nvmrc\n        cache: pnpm\n',
        `node-version-file: ${dir}/.nvmrc\n        cache: pnpm\n        cache-dependency-path: ${dir}/pnpm-lock.yaml\n`
      ],
      ["'.devDependencies.cypress' package.json", `'.devDependencies.cypress' ${dir}/package.json`],
      ['      shell: bash\n      run: pnpm', `      shell: bash\n      working-directory: ${dir}\n      run: pnpm`]
    ])
    rewrite('.github/dependabot.yml', [
      [
        '# Dependabot: weekly',
        `# The E2E suite lives in ${dir}/. If the repository already has a dependabot.yml, merge these entries into it.\n` +
          '# Dependabot: weekly'
      ],
      [
        '  - package-ecosystem: npm # also handles pnpm-lock.yaml\n    directory: /\n',
        `  - package-ecosystem: npm # also handles pnpm-lock.yaml\n    directory: /${dir}\n`
      ]
    ])

    // Names that cannot clash with the app's own workflows and actions.
    moveFile('.github/workflows/ci.yml', '.github/workflows/e2e.yml')
    moveFile('.github/workflows/nightly.yml', '.github/workflows/e2e-nightly.yml')
    moveFile('.github/workflows/ai-review.yml', '.github/workflows/e2e-ai-review.yml')
    moveFile('.github/actions/setup', '.github/actions/setup-e2e')
  }

  if (features.gitlab) {
    const changes = '      changes: *e2e-changes\n'
    rewrite('.gitlab-ci.yml', [
      [
        '# GitLab CI/CD for the Cypress suite.\n',
        `# GitLab CI/CD for the Cypress suite in ${dir}/. If the repository already has a .gitlab-ci.yml, move these\n` +
          `# jobs into it. Merge requests and the default branch run them only when ${dir}/ or this file changed.\n`
      ],
      ['$CI_PROJECT_DIR/.cache/Cypress', `$CI_PROJECT_DIR/${dir}/.cache/Cypress`],
      ['.install:\n  script:\n', `.install:\n  script:\n    - cd ${dir}\n`],
      [
        '.run-cypress:\n  script:\n',
        `.run-cypress:\n  script:\n${comment('    ')}    - |\n` +
          `      (cd "$CI_PROJECT_DIR" && ${answers.appStart}) > "$CI_PROJECT_DIR/app.log" 2>&1 &\n` +
          `    - ${waitForApp}\n`
      ],
      ['files: [pnpm-lock.yaml]', `files: [${dir}/pnpm-lock.yaml]`],
      ['paths: [.pnpm-store/, .cache/Cypress/]', `paths: [${dir}/.pnpm-store/, ${dir}/.cache/Cypress/]`],
      ['paths: [.pnpm-store/]', `paths: [${dir}/.pnpm-store/]`],
      [
        'paths: [cypress/reports/, cypress/screenshots/, cypress/videos/]',
        `paths: [${dir}/cypress/reports/, ${dir}/cypress/screenshots/, ${dir}/cypress/videos/, app.log]`
      ],
      ['junit: cypress/reports/junit/*.xml', `junit: ${dir}/cypress/reports/junit/*.xml`],
      [
        '\nstatic-analysis:\n',
        '\n# Merge requests and default-branch pipelines run the suite only when these files changed.\n' +
          `.e2e-changes: &e2e-changes\n  - ${dir}/**/*\n  - .gitlab-ci.yml\n\nstatic-analysis:\n`
      ],
      ['    - if: $CI_PIPELINE_SOURCE != "schedule"\n', `    - if: $CI_PIPELINE_SOURCE != "schedule"\n${changes}`],
      [
        '    - if: $CI_PIPELINE_SOURCE == "merge_request_event"\n      variables:\n',
        `    - if: $CI_PIPELINE_SOURCE == "merge_request_event"\n${changes}      variables:\n`
      ],
      ['    - when: on_success\n', '    - changes: *e2e-changes\n      when: on_success\n']
    ])
  }

  if (features.bitbucket) {
    // Custom pipelines (run-tests, nightly) always run: Bitbucket would only look at the last commit there.
    const onChange = [
      ['static-analysis', true],
      ['e2e', features.split],
      ['e2e-cloud', features.cloud]
    ].filter(([, kept]) => kept)
    const condition = [
      '&e2e-changed\n',
      '          changesets:\n',
      `            includePaths: ['${dir}/**', bitbucket-pipelines.yml]\n`
    ].join('')
    const onChangeSteps = [
      `    # Pull requests and main run these copies, which skip the suite unless ${dir}/ or this file changed.\n`,
      ...onChange.map(
        ([step], index) =>
          `    - step: &${step}-on-change\n        <<: *${step}\n        condition: ${index === 0 ? condition : '*e2e-changed\n'}`
      )
    ].join('')

    rewrite('bitbucket-pipelines.yml', [
      [
        '# Bitbucket Pipelines for the Cypress suite.\n',
        `# Bitbucket Pipelines for the Cypress suite in ${dir}/. If the repository already has a bitbucket-pipelines.yml,\n` +
          '# move these steps into it.\n'
      ],
      ['files: [pnpm-lock.yaml]', `files: [${dir}/pnpm-lock.yaml]`],
      ['      path: .pnpm-store\n', `      path: ${dir}/.pnpm-store\n`],
      ['      path: .cache/Cypress\n', `      path: ${dir}/.cache/Cypress\n`],
      [
        '- &install >-\n            export CYPRESS_CACHE_FOLDER="$BITBUCKET_CLONE_DIR/.cache/Cypress"',
        `- &install >-\n            cd "$BITBUCKET_CLONE_DIR/${dir}" &&\n` +
          `            export CYPRESS_CACHE_FOLDER="$BITBUCKET_CLONE_DIR/${dir}/.cache/Cypress"`
      ],
      [
        '          - &run-cypress |\n',
        `          - &run-cypress |\n${comment('            ')}` +
          `            (cd "$BITBUCKET_CLONE_DIR" && ${answers.appStart}) > "$BITBUCKET_CLONE_DIR/app.log" 2>&1 &\n` +
          `            ${waitForApp}\n`
      ],
      ['          - cypress/', `          - ${dir}/cypress/`],
      [`          - ${dir}/cypress/videos/**\n`, `          - ${dir}/cypress/videos/**\n          - app.log\n`],
      ['\npipelines:\n', `${onChangeSteps}\npipelines:\n`],
      [
        /(\npipelines:\n[\s\S]*?)(\n {2}custom:\n)/,
        (_match, automatic, custom) =>
          automatic
            .replaceAll('- step: *static-analysis\n', '- step: *static-analysis-on-change\n')
            .replaceAll('- step: *e2e\n', '- step: *e2e-on-change\n')
            .replaceAll('- step: *e2e-cloud\n', '- step: *e2e-cloud-on-change\n') + custom
      ]
    ])
  }

  if (!features.github) {
    // Renovate: only the suite and the pipeline file (the app keeps its own dependency updates).
    const { $schema, description, extends: presets, ...rest } = readJson('renovate.json')
    writeJson('renovate.json', {
      $schema,
      description: `${description} Limited to the E2E suite in ${dir}/ and the CI file: remove includePaths to cover the whole repository.`,
      extends: presets,
      includePaths: [`${dir}/**`, CI_FILES[answers.ci]],
      ...rest
    })
  }

  // The docs describe the renamed workflows, and no longer the files dropped above.
  editFile('README.md', (markdown) =>
    markdown
      .replaceAll('`ci.yml`', '`e2e.yml`')
      .replaceAll('`nightly.yml`', '`e2e-nightly.yml`')
      .replaceAll('`ai-review.yml`', '`e2e-ai-review.yml`')
      .replace('.github/workflows/ai-review.yml', '.github/workflows/e2e-ai-review.yml')
      .replace(' Code owners are in `.gitlab/CODEOWNERS` (enforced on GitLab Premium).', '')
      .replace(/^\| Git hooks do not run .*\n/m, '')
  )

  rewrite('CONTRIBUTING.md', [
    [
      /^4\. Commit with a \[Conventional Commit\][\s\S]*?(?=^5\. )/m,
      "4. Commit following the application repository's conventions.\n"
    ]
  ])
  if (dir !== 'e2e') {
    for (const doc of ['README.md', 'AGENTS.md', 'CONTRIBUTING.md']) {
      editFile(doc, (markdown) => markdown.replaceAll('`e2e/`', `\`${dir}/\``).replaceAll('cd e2e\n', `cd ${dir}\n`))
    }
  }

  if (inPlace) {
    // The CI files go to the repository root. Files the repository already has are never overwritten: ours go to
    // the merge folder instead, to be merged by hand.
    for (const file of CI_OUTPUTS[answers.ci]) {
      const target = conflicts.includes(file) ? path.join(ROOT, MERGE_FOLDER, file) : path.join(CI_ROOT, file)
      mkdirSync(path.dirname(target), { recursive: true })
      renameSync(path.join(ROOT, file), target)
      if (!conflicts.includes(file)) placedCiFiles.push(target)
    }
    const leftovers = existsSync(path.join(ROOT, '.github'))
      ? readdirSync(path.join(ROOT, '.github'), { recursive: true }).filter((entry) =>
          statSync(path.join(ROOT, '.github', entry)).isFile()
        )
      : []
    if (leftovers.length > 0) throw new Error(`Unexpected files left in .github/: ${leftovers.join(', ')}`)
    remove('.github')

    // A copy cloned with git still has the template's history; the suite now belongs to the app repository.
    const gitFolder = path.join(ROOT, '.git')
    const remote = git(ROOT, 'remote', 'get-url', 'origin') ?? ''
    if (existsSync(gitFolder) && statSync(gitFolder).isDirectory() && remote.includes(TEMPLATE_REPOSITORY)) {
      remove('.git')
    }
  } else {
    // Everything else moves into e2e/: the suite, its tooling and its docs.
    const staysAtRoot = new Set(['.git', 'node_modules', 'e2e', ...Object.values(CI_FILES), 'renovate.json'])
    mkdirSync(SUITE, { recursive: true })
    for (const entry of readdirSync(ROOT)) {
      if (!staysAtRoot.has(entry)) renameSync(path.join(ROOT, entry), path.join(SUITE, entry))
    }
  }
}

spinner.stop('Choices applied')

// 8. Install, then format what was generated.
const PROJECT = inApp ? SUITE : ROOT
const run = (command, args) => execFileSync(command, args, { cwd: PROJECT, stdio: 'inherit' })

if (flags.install) {
  prompts.log.step('Installing dependencies')
  run('pnpm', ['install', '--no-frozen-lockfile'])
}
run('pnpm', ['exec', 'prettier', '--write', '--log-level=warn', '.'])
run('pnpm', ['exec', 'eslint', '--fix', '.'])
if (inApp) {
  // The CI files at the root follow the suite's style too.
  const rootFiles = inPlace
    ? placedCiFiles
    : [CI_FILES[answers.ci], 'renovate.json'].map((file) => path.join(ROOT, file)).filter((file) => existsSync(file))
  const files = rootFiles.map((file) => path.relative(PROJECT, file))
  if (files.length > 0) {
    run('pnpm', ['exec', 'prettier', '--write', '--log-level=warn', '--config', '.prettierrc.json', ...files])
  }
  // The template's own dependencies, replaced by the ones installed in e2e/.
  if (!inPlace) remove('node_modules')
}

const CI_FILE_NAMES = {
  github: inApp ? '.github/workflows/e2e.yml' : '.github/workflows/ci.yml',
  gitlab: '.gitlab-ci.yml',
  bitbucket: 'bitbucket-pipelines.yml'
}
const LAYOUT_NEXT_STEPS = [
  ...(inApp && !inPlace
    ? ['Copy e2e/ and the CI files into your app repository; merge any CI file it already has']
    : []),
  ...conflicts.map((file) => `Merge ${MERGE_FOLDER}/${file} into ${file}, then delete ${MERGE_FOLDER}/`),
  ...(inApp ? [`Check how CI starts the app ("Start your app here" in ${CI_FILE_NAMES[answers.ci]})`] : [])
]
const prefix = inApp && !inPlace ? 'e2e/' : ''

const CI_NEXT_STEPS = {
  github: [
    'Add the APP_USERNAME / APP_PASSWORD secrets: Settings > Secrets and variables > Actions',
    ...(features.cloud ? ['Add the CYPRESS_RECORD_KEY secret (and the CYPRESS_PROJECT_ID variable)'] : [])
  ],
  gitlab: [
    'Add masked CI/CD variables CYPRESS_APP_USERNAME / CYPRESS_APP_PASSWORD: Settings > CI/CD > Variables',
    ...(features.cloud ? ['Add the masked CYPRESS_RECORD_KEY variable (and CYPRESS_PROJECT_ID)'] : []),
    'Schedule the nightly run: Build > Pipeline schedules',
    'Install Renovate for dependency updates: https://docs.renovatebot.com/getting-started/installing-onboarding/'
  ],
  bitbucket: [
    'Enable Pipelines, then add secured repository variables CYPRESS_APP_USERNAME / CYPRESS_APP_PASSWORD',
    ...(features.cloud ? ['Add the secured CYPRESS_RECORD_KEY variable (and CYPRESS_PROJECT_ID)'] : []),
    'Schedule the "nightly" custom pipeline: Pipelines > Schedules',
    'Install Renovate for dependency updates: https://docs.renovatebot.com/getting-started/installing-onboarding/'
  ]
}

prompts.note(
  [
    'Review the changes:          git status',
    ...LAYOUT_NEXT_STEPS,
    `Point the suite at your app: ${prefix}cypress/config/environments.mts`,
    `Add secrets locally:         ${prefix ? 'cd e2e && ' : ''}cp cypress.env.example.json cypress.env.json`,
    'Run the tests:               pnpm cy:open',
    ...CI_NEXT_STEPS[answers.ci]
  ]
    .map((step, index) => `${index + 1}. ${step}`)
    .join('\n'),
  'Next steps'
)

prompts.outro('Your Cypress project is ready.')
