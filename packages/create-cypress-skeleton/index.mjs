#!/usr/bin/env node
/**
 * npm create cypress-skeleton@latest [folder] [-- wizard options]
 *
 * Downloads the cypress-skeleton-project template (the release matching this package's version), installs it and
 * runs its setup wizard. Inside a git repository it creates e2e/ and the wizard sets the suite up in place, with the
 * CI files at the repository root; anywhere else it creates a standalone test project.
 *
 * No dependencies: only Node.js, git (optional), tar and pnpm.
 */
import { spawnSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const REPOSITORY = 'laerteneto/cypress-skeleton-project'
/** Same as package.json; release-please updates both. This launcher installs the template release of this version. */
const VERSION = '3.2.3' // x-release-please-version
const isWindows = process.platform === 'win32'

const fail = (message) => {
  console.error(`\n✖ ${message}\n`)
  process.exit(1)
}

/** Runs a command; returns its trimmed output, or undefined when it fails or is not installed. */
const capture = (command, args, cwd) => {
  const result = spawnSync(command, args, {
    cwd,
    encoding: 'utf8',
    shell: isWindows,
    stdio: ['ignore', 'pipe', 'ignore']
  })

  return result.status === 0 ? result.stdout.trim() : undefined
}

/** Quotes an argument for cmd.exe, which Windows needs to run the pnpm.cmd shim. */
const quote = (arg) => (/[\s"&|<>^]/.test(arg) ? `"${arg.replaceAll('"', '""')}"` : arg)

/** Runs a command with the terminal attached; exits when it fails. */
const run = (command, args, cwd, env = {}) => {
  const shell = isWindows && command !== process.execPath
  const result = spawnSync(command, shell ? args.map(quote) : args, {
    cwd,
    stdio: 'inherit',
    shell,
    env: { ...process.env, ...env }
  })
  if (result.status !== 0) fail(`"${[command, ...args].join(' ')}" failed.`)
}

// -------------------------------------------------------------------------------------------------------------------
// Arguments: [folder] first, --ref and --help for this launcher, everything else goes to the wizard.
// -------------------------------------------------------------------------------------------------------------------

// Package managers do not all strip the "--" before wizard options; it means nothing to the wizard.
const args = process.argv.slice(2).filter((arg) => arg !== '--')
const folderArg = args[0] && !args[0].startsWith('-') ? args.shift() : undefined
const refIndex = args.indexOf('--ref')
const ref = refIndex === -1 ? `cypress-skeleton-project-v${VERSION}` : args.splice(refIndex, 2)[1]
// Only a git ref ends up in the download URL.
if (!ref || !/^[\w.-]+(\/[\w.-]+)*$/.test(ref) || ref.split('/').includes('..')) {
  fail('--ref needs a tag, branch or commit of the template (letters, digits, "-", ".", "_" and "/").')
}

if (args.includes('--help') || args.includes('-h')) {
  console.log(`Usage: npm create cypress-skeleton@latest [folder] -- [wizard options]

  folder        Where to create the suite. Default: e2e inside a git repository (the suite is set up inside
                the app repository, CI files at its root), cypress-tests anywhere else.
  --ref <ref>   Template version (tag, branch or commit). Default: ${ref}
  -h, --help    This help. Wizard options: https://github.com/${REPOSITORY}#start-a-new-project-from-this-template

Examples:
  npm create cypress-skeleton@latest                       # in your app repository: creates e2e/
  npm create cypress-skeleton@latest my-tests              # a standalone test project
  npm create cypress-skeleton@latest -- --yes --ci gitlab  # every other answer left to its default`)
  process.exit(0)
}

// -------------------------------------------------------------------------------------------------------------------
// Checks
// -------------------------------------------------------------------------------------------------------------------

const host = capture('git', ['rev-parse', '--show-toplevel'])
const folder = path.resolve(folderArg ?? (host ? 'e2e' : 'cypress-tests'))
const shown = path.relative(process.cwd(), folder) || '.'

if (existsSync(folder) && readdirSync(folder).length > 0) {
  fail(`${shown} already exists and is not empty. Pass another folder: npm create cypress-skeleton@latest <folder>`)
}
if (!capture('pnpm', ['--version'])) {
  fail(
    'This template uses pnpm. Enable it with "corepack enable" (Node.js 25 and later: ' +
      '"npm install --global corepack" first), then run this command again.'
  )
}
if (!capture('tar', ['--version'])) fail('The "tar" command is needed to unpack the template.')

// -------------------------------------------------------------------------------------------------------------------
// Download, install, then hand over to the wizard
// -------------------------------------------------------------------------------------------------------------------

const createdFolder = !existsSync(folder)
mkdirSync(folder, { recursive: true })
/** Fails before anything was installed: leaves no half-downloaded folder behind. */
const failDownload = (message) => {
  if (createdFolder) rmSync(folder, { recursive: true, force: true })
  fail(message)
}
const source = process.env['CREATE_CYPRESS_SKELETON_SOURCE']

if (source) {
  // Testing: a local copy of the template instead of a download.
  console.log(`Copying the template from ${source}`)
  cpSync(source, folder, {
    recursive: true,
    filter: (file) => !['node_modules', '.git'].includes(path.basename(file))
  })
} else {
  const url = `https://codeload.github.com/${REPOSITORY}/tar.gz/${ref}`
  console.log(`Downloading the template (${ref})`)
  const response = await fetch(url).catch((error) => failDownload(`Could not reach GitHub: ${error.message}`))
  if (!response.ok) failDownload(`Could not download ${url} (HTTP ${response.status}). Check --ref.`)
  const archive = Buffer.from(await response.arrayBuffer())
  // Read from stdin, so no Windows path is ever parsed as a remote archive.
  const unpack = spawnSync('tar', ['-xzf', '-', '--strip-components=1', '-C', folder], { input: archive })
  if (unpack.status !== 0) failDownload(`Could not unpack the template: ${String(unpack.stderr)}`)
}

// The folder names the project (my-app-e2e inside my-app/), unless the wizard is told otherwise.
const packageFile = path.join(folder, 'package.json')
const packageJson = JSON.parse(readFileSync(packageFile, 'utf8'))
const suggestedName = (host ? `${path.basename(host)}-${path.basename(folder)}` : path.basename(folder))
  .toLowerCase()
  .replaceAll(/[^a-z0-9._-]+/g, '-')
  .replaceAll(/^[-._]+|-+$/g, '')
if (suggestedName) {
  packageJson.name = suggestedName
  writeFileSync(packageFile, `${JSON.stringify(packageJson, null, 2)}\n`)
}

if (!host) {
  // A standalone project is a repository of its own (its git hooks need one).
  if (capture('git', ['init', '--quiet'], folder) === undefined) console.warn('git not found: no repository created.')
}

console.log(`\nInstalling the template in ${shown}`)
// The Cypress binary is downloaded once, after the wizard has removed what you did not choose.
run('pnpm', ['install'], folder, { CYPRESS_INSTALL_BINARY: '0' })

run(process.execPath, ['scripts/init.mjs', ...args], folder)

// The --layout app copy outside a repository moves the suite into e2e/.
const project = existsSync(path.join(folder, 'package.json')) ? folder : path.join(folder, 'e2e')
run('pnpm', ['exec', 'cypress', 'install'], project)

const projectShown = path.relative(process.cwd(), project) || '.'
console.log(`\nDone. Next: cd ${projectShown} && pnpm cy:open`)
