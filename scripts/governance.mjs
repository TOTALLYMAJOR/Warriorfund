import { execFileSync, execSync } from 'node:child_process'
import { lstatSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })
const read = path => readFileSync(path, 'utf8')
const script = fileURLToPath(import.meta.url)

function requireGate(ok, message) {
  if (!ok) throw new Error(message)
}

export function taskId(subject) {
  const match = /^\[([A-Z]+)\] \S.+$/.exec(subject)
  requireGate(match, 'Use a commit subject like [FIND] Route searches to reviewed help')
  return match[1]
}

export function checkTask(id, backlog) {
  const tasks = new Map()
  for (const line of backlog.split('\n').filter(l => l.startsWith('| ')).slice(1)) {
    const [key, , deps, state] = line.split('|').slice(1, -1).map(x => x.trim())
    requireGate(key && !tasks.has(key), 'Missing or duplicate backlog task')
    tasks.set(key, { deps, state })
  }
  const task = tasks.get(id)
  requireGate(task && ['ready', 'verified'].includes(task.state), 'Select a ready or verified backlog ID in both HEAD and the index')
  if (task.deps !== '-') for (const dep of task.deps.split(' ')) {
    requireGate(tasks.get(dep)?.state === 'verified', 'Unverified dependency ' + dep)
  }
}

export function checkProof(id, previous, staged) {
  const oldLines = new Set(previous.split(/\r?\n/).map(l => l.trim()))
  const fresh = staged.split(/\r?\n/).some(line => {
    const match = /^(\d{4}-\d\d-\d\d) \[([A-Z]+)\] PASS [—-] (.{16,}[.!?]) Checked with (\S.{3,})$/.exec(line.trim())
    if (!match || match[2] !== id || oldLines.has(line.trim())) return false
    const date = new Date(match[1])
    return Number.isFinite(+date) && date.toISOString().slice(0,10) === match[1]
  })
  requireGate(fresh, 'Stage a new line in docs/verification.md matching YYYY-MM-DD [' + id + '] PASS — <observed outcome>. Checked with <evidence>.')
}

function install() {
  const target = resolve(git('rev-parse', '--git-path', 'hooks/commit-msg').trim())
  const expected = resolve(git('rev-parse', '--git-common-dir').trim(), 'hooks/commit-msg')
  requireGate(target === expected && !lstatSync(dirname(target)).isSymbolicLink(), 'Custom Git hooks directory. Keep it and integrate manually.')
  const template = read('scripts/commit-msg').replaceAll('\r\n','\n')
  if (lstatSync(target, {throwIfNoEntry:false})) {
    requireGate(lstatSync(target).isFile() && read(target) === template, 'Existing commit-msg hook preserved. Integrate manually.')
  } else {
    writeFileSync(target, template, {flag:'wx', mode:0o755})
  }
  console.log('Warriorfund commit-msg hook verified at ' + target)
}

function checkedIndex() {
  requireGate(!git('diff', '--name-only', '-z') && !git('ls-files', '--others', '--exclude-standard', '-z'),
    'Unstaged or untracked changes. Isolate the intended iteration before committing.')
  return git('ls-files', '--stage', '-z')
}

async function check(id) {
  const index = checkedIndex()
  git('diff', '--cached', '--check')
  if (id !== null) {
    for (const rev of ['HEAD:', ':']) checkTask(id, git('show', rev + 'BACKLOG.md'))
    checkProof(id, git('show','HEAD:docs/verification.md'), git('show',':docs/verification.md'))
  }
  const {scripts} = JSON.parse(git('show',':package.json'))
  requireGate(scripts.test === 'node --test tests/*.test.mjs' && scripts.check === 'tsc --noEmit',
    'Review changes to the required unit or type checks with the governance script.')
  const files = git('ls-files', '-z').split('\0').filter(Boolean)
  const required = ['domain-laws','governance','backlog','commerce','hosted','financial','federal-web','federal-review']
  const missing = required.filter(name => !files.includes('tests/' + name + '.test.mjs'))
  requireGate(!missing.length, 'Required domain checks missing: ' + missing.join(', '))
  const {verifyLaws} = await import('./domain-laws.mjs')
  await verifyLaws(files)
  // Only fixed commands reach the shell. npm.cmd on Windows needs a command interpreter.
  for (const command of ['npm test', 'npm run check']) {
    execSync(command, {stdio:'inherit', env:{...process.env, npm_config_offline:'true'}})
  }
  requireGate(index === checkedIndex(), 'Index changed during verification. Run the gate again.')
  console.log(id === null ? 'Domain checks passed. No task or release approval.' :
    'Local iteration checks passed for [' + id + ']')
}

if (relative(process.argv[1], script) === '') {
  try {
    const [, , command, arg] = process.argv
    requireGate(!git('rev-parse','--show-prefix').trim() && relative(process.cwd(), resolve(dirname(script),'..')) === '',
      'Run from the Warriorfund Git root.')
    if (command === 'install') install()
    else if (command === 'check') await check(arg)
    else if (command === 'commit-msg') await check(taskId(read(arg).split(/\r?\n/,1)[0]))
    else if (command === 'verify') await check(null)
    else throw new Error('Use install, check ID or verify')
  } catch (error) {
    console.error('Warriorfund gate blocked. ' + error.message)
    process.exitCode = 1
  }
}
