/** Test the actual distribution and the distinct resolution rules for linked checkouts. */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { execFileSync } from 'node:child_process'
import { cp, mkdtemp, mkdir, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import semver from 'semver'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const name = 'dsh-codex-oauth'
const hostModules = ['@deepseek-ai/dsh-authorization', '@deepseek-ai/dsh-credentials', '@deepseek-ai/dsh-typert-protocol']
const skip = !process.env.DSH_INSTALL_DIR && 'Set DSH_INSTALL_DIR to the host CLI package to run cold-start checks'

async function writeProfile(dir, spec) {
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, 'package.json'), JSON.stringify({
    private: true,
    dependencies: { [name]: spec },
    dsh: { profile: { bundles: [name] } },
  }))
}

function coldStart(profile) {
  execFileSync(process.env.DSH_NODE_EXECUTABLE || process.execPath,
    ['--expose-internals', join(root, 'tests/boot-profile.mjs'), profile], {
      cwd: profile, timeout: 30_000,
      env: { ...process.env, ELECTRON_RUN_AS_NODE: '1', DSH_HOME: dirname(dirname(profile)) },
    })
}

// DSH checks even optional peers before loading the plugin. Run this regression
// without requiring a local DSH installation, using the same prerelease policy.
test('each host peer admits the supported DSH release candidates', async () => {
  const manifest = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'))
  for (const id of hostModules) {
    const range = new semver.Range(manifest.peerDependencies[id], { includePrerelease: true })
    for (const version of ['0.2.0-rc.2', '0.3.0-rc.4', '0.4.0-rc.1']) {
      assert.ok(range.test(version), `${id} ${range} excludes DSH ${version}`)
    }
    assert.ok(!range.test('0.5.0-rc.1'), `${id} should not opt into an untested minor release`)
  }
})

test('packed plugin installs without host packages or build scripts in either layout', async (t) => {
  const temp = await mkdtemp(join(tmpdir(), 'codex-packaging-'))
  try {
    const packed = JSON.parse(execFileSync('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', temp], { cwd: root, encoding: 'utf8' }))
    const archive = join(temp, packed[0].filename)
    for (const layout of ['hoisted', 'isolated']) {
      // Check auto-installing peers too: removing only runtime dependencies
      // would still reproduce the bug if the package advertised required peers.
      for (const peers of [false, true]) {
        const profile = join(temp, 'profiles', `${layout}-${peers}`)
        await writeProfile(profile, `file:${archive}`)
        await writeFile(join(profile, 'pnpm-workspace.yaml'), `packages:\n  - .\nnodeLinker: ${layout}\nautoInstallPeers: ${peers}\n`)
        execFileSync('pnpm', ['install', '--offline', '--ignore-scripts'], { cwd: profile, stdio: 'pipe' })
        const modules = join(profile, 'node_modules')
        const installed = join(modules, 'dsh-codex-oauth')
        const manifest = JSON.parse(await readFile(join(installed, 'package.json'), 'utf8'))
        for (const field of ['dependencies', 'optionalDependencies']) {
          assert.deepEqual(Object.keys(manifest[field] ?? {}), [], `${layout}/${peers}: ${field}`)
        }
        assert.deepEqual(Object.keys(manifest.peerDependencies ?? {}).sort(), hostModules)
        for (const id of hostModules) assert.equal(manifest.peerDependenciesMeta?.[id]?.optional, true, id)
        for (const hook of ['prepare', 'preinstall', 'install', 'postinstall', 'prepack']) {
          assert.equal(manifest.scripts?.[hook], undefined, hook)
        }
        // Both entry points must be distributed even when builds are denied.
        assert.match(await readFile(join(installed, 'lib/index.js'), 'utf8'), /CodexAuthService/)
        assert.match(await readFile(join(installed, 'client/client.js'), 'utf8'), /window\.__ModuleLoader__\.load/)
        const scope = await readdir(join(modules, '@deepseek-ai')).catch(error => {
          if (error.code === 'ENOENT') return []
          throw error
        })
        assert.deepEqual(scope, [], `${layout}/${peers}: profile must not shadow host services`)
        // Optional peer metadata names the modules, but a resolved package has a version suffix.
        assert.doesNotMatch(await readFile(join(profile, 'pnpm-lock.yaml'), 'utf8'), /@deepseek-ai\/[\w-]+@/)
        await t.test(`cold start: packed ${layout}, autoInstallPeers=${peers}`, { skip }, () => coldStart(profile))
      }
    }
  } finally {
    await rm(temp, { recursive: true, force: true })
  }
})

for (const withDev of [false, true]) {
  test(`cold start: linked checkout, dev dependencies=${withDev}`, { skip }, async (t) => {
    const home = await mkdtemp(join(tmpdir(), 'codex-link-'))
    t.after(() => rm(home, { recursive: true, force: true }))
    const profile = join(home, 'profiles', 'smoke')
    const source = join(home, 'checkout')
    await mkdir(source)
    for (const file of ['package.json', 'cordis.patch.yml', 'lib', 'client']) {
      await cp(join(root, file), join(source, file), { recursive: true })
    }
    if (withDev) await symlink(join(root, 'node_modules'), join(source, 'node_modules'), 'junction')
    await writeProfile(profile, `link:${source}`)
    await mkdir(join(profile, 'node_modules'))
    await symlink(source, join(profile, 'node_modules', name), 'junction')
    coldStart(profile)
  })
}
