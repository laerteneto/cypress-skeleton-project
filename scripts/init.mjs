#!/usr/bin/env node
/**
 * One-time project setup for teams adopting this skeleton.
 *
 *   pnpm run init                         interactive
 *   pnpm run init --yes --language js     non-interactive (CI); every question has a flag
 *
 * What it does:
 *   - asks a few questions (owner, language, test structure, CI provider, Cypress Cloud, optional modules, URLs)
 *   - removes what you did not choose (files, dependencies, CI jobs, docs sections)
 *   - converts the project to JavaScript if asked (keeps type checking through jsconfig + checkJs)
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
      --[no-]ai-skills      Keep the official Cypress AI agent skills (default: yes)
      --[no-]code-security  GitHub only: keep the CodeQL and dependency review workflows (default: yes).
                            Private repositories need GitHub Advanced Security (Code Security) for them
      --no-install          Skip "pnpm install" at the end`)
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
    prompts.confirm({ message: 'Include the official Cypress AI agent skills (Claude Code, Cursor, Copilot)?' })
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

// CodeQL and dependency review are GitHub features.
answers.codeSecurity =
  answers.ci === 'github'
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

// ---------------------------------------------------------------------------------------------------------------------
// Plan
// ---------------------------------------------------------------------------------------------------------------------

/** Feature flags matching the <init:feature> markers used across the template. */
const features = {
  template: false,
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
    `Owner:           ${answers.company || '(none: LICENSE and author removed)'}`,
    `Language:        ${answers.language === 'ts' ? 'TypeScript' : 'JavaScript'}`,
    `Test structure:  ${STRUCTURES[answers.structure]}`,
    `CI provider:     ${CI_PROVIDERS[answers.ci]}`,
    `CI runs:         ${answers.cloud ? 'Cypress Cloud (record + parallel)' : 'cypress-split (free)'}`,
    `Examples:        ${answers.examples ? 'kept' : 'removed'}`,
    `Accessibility:   ${answers.a11y ? 'kept' : 'removed'}`,
    `cy.prompt():     ${answers.aiPrompt ? 'kept' : 'removed'}`,
    `AI skills:       ${answers.aiSkills ? 'kept' : 'removed'}`,
    `Security scans:  ${answers.codeSecurity ? 'CodeQL + dependency review kept' : 'removed'}`,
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
    code.replace("DEFAULT_ENVIRONMENT: EnvironmentName = 'demo'", "DEFAULT_ENVIRONMENT: EnvironmentName = 'staging'")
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
const repositorySlug = (() => {
  try {
    const url = execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: ROOT, encoding: 'utf8' }).trim()
    return /github\.com[:/]([\w.-]+\/[\w.-]+?)(?:\.git)?$/.exec(url)?.[1]
  } catch {
    return undefined
  }
})()
editFile('README.md', (markdown) =>
  answers.ci === 'github' && repositorySlug && repositorySlug !== TEMPLATE_REPOSITORY
    ? markdown.replaceAll(TEMPLATE_REPOSITORY, repositorySlug)
    : markdown.replace(/^\[!\[CI\]\(.*\n/m, '')
)

// Ownership: the template's open-source licence and author do not apply to the new project.
if (answers.company) {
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
if (!features.split) removedDependencies.push('cypress-split')
if (!features.a11y) removedDependencies.push('cypress-axe', 'axe-core')
if (!features['ai-prompt']) delete packageJson.scripts['cy:ai']
if (!features['ai-skills']) delete packageJson.scripts['ai:skills:update']
for (const dependency of removedDependencies) delete packageJson.devDependencies[dependency]
writeJson('package.json', packageJson)

// 4. Template-only files (versioning of the skeleton itself).
remove(
  SELF,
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

spinner.stop('Choices applied')

// 7. Install, then format what was generated.
const run = (command, args) => execFileSync(command, args, { cwd: ROOT, stdio: 'inherit' })

if (flags.install) {
  prompts.log.step('Installing dependencies')
  run('pnpm', ['install', '--no-frozen-lockfile'])
}
run('pnpm', ['exec', 'prettier', '--write', '--log-level=warn', '.'])
run('pnpm', ['exec', 'eslint', '--fix', '.'])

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
    'Point the suite at your app: cypress/config/environments.mts',
    'Add secrets locally:         cp cypress.env.example.json cypress.env.json',
    'Run the tests:               pnpm cy:open',
    ...CI_NEXT_STEPS[answers.ci]
  ]
    .map((step, index) => `${index + 1}. ${step}`)
    .join('\n'),
  'Next steps'
)

prompts.outro('Your Cypress project is ready.')
