import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, mkdirSync, copyFileSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { checkProof, checkTask, taskId } from '../scripts/governance.mjs'

const backlog = [
  '| ID | Source | Needs | State | Outcome | Acceptance criteria |',
  '| BASE | D | - | verified | Foundation | Baseline |',
  '| FIND | D | BASE | verified | Discovery | Reviewed help |',
  '| NEXT | D | BASE | ready | Journey | Visible answer |',
  '| PLAN | D | NEXT | pending | Later | User research |',
  '| RELEASE | D | BASE | held | Release | Owner decision |'
].join('\n')
const proof = '2026-12-16 [FIND] PASS — Respite shows the official next step. Checked with mobile search tests.'

test('an iteration names one existing ready or verified task with verified dependencies', () => {
  assert.equal(taskId('[FIND] Improve discovery'), 'FIND')
  assert.throws(() => taskId('no ID [FIND]'))
  assert.throws(() => taskId('[FIND]'))
  checkTask('FIND', backlog)
  checkTask('NEXT', backlog)
  for (const id of ['UNLISTED','RELEASE','PLAN']) assert.throws(() => checkTask(id, backlog))
  assert.throws(() => checkTask('FIND', backlog.replace('BASE | D | - | verified', 'BASE | D | - | ready')))
  assert.throws(() => checkTask('FIND', backlog.replace('BASE | D', 'MISSING | D')))
  assert.throws(() => checkTask('FIND', backlog + '\n' + backlog))
})

test('old, wrong-task, impossible-date and incomplete evidence cannot close the iteration', () => {
  checkProof('FIND', 'earlier notes', proof)
  assert.throws(() => checkProof('FIND', proof, 'new header\n' + proof))
  for (const bad of [
    '[FIND] PASS', proof.replace('FIND', 'NEXT'), proof.replace('12-16', '02-30'),
    proof.replace('PASS', 'BLOCKED'), proof.split(' Checked')[0], proof.replace(/Respite.*step/, 'TODO')
  ]) assert.throws(() => checkProof('FIND', '', bad))
})

const viaGit = process.env.WF_TEST_GIT_HOOK === '1'
test('installer preserves custom hooks and ' + (viaGit ? 'Git' : 'the gate') + ' rejects missing proof, dirty files and disabled tests', t => {
  const cwd = mkdtempSync(join(tmpdir(), 'warriorfund-gate-'))
  t.after(() => rmSync(cwd, {recursive:true, force:true}))
  // Never inherit the outer commit's repository or temporary index.
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^GIT_/i.test(k)))
  env.GIT_CONFIG_NOSYSTEM = '1'
  env.GIT_CONFIG_GLOBAL = join(cwd,'unused-config')
  // A Windows sandbox can assign the new directory to Administrators.
  // Limit trust to this test's temporary repository and its child processes.
  env.GIT_CONFIG_COUNT = '1'
  env.GIT_CONFIG_KEY_0 = 'safe.directory'
  env.GIT_CONFIG_VALUE_0 = cwd.replaceAll('\\','/')
  const run = (cmd, ...args) => {
    const result = spawnSync(cmd, args, {cwd, env, encoding:'utf8'})
    assert.ifError(result.error)
    return {status: result.status, output: result.stderr + result.stdout}
  }
  const git = (...args) => {
    const result = run('git', ...args)
    assert.equal(result.status,0,result.output)
  }
  const install = () => run(process.execPath, 'scripts/governance.mjs', 'install')
  const commit = ['-c','user.name=Fixture','-c','user.email=fixture@example.invalid','commit','-m','[FIND] Check discovery']
  const write = (file, data) => writeFileSync(join(cwd,file), data)
  git('init','--quiet')
  mkdirSync(join(cwd,'scripts'))
  mkdirSync(join(cwd,'docs'))
  mkdirSync(join(cwd,'.git','hooks'),{recursive:true})
  for (const file of ['commit-msg','governance.mjs']) {
    copyFileSync(new URL('../scripts/' + file, import.meta.url), join(cwd,'scripts',file))
  }
  write('BACKLOG.md', backlog)
  write('docs/verification.md', 'Initial evidence')
  write('package.json', JSON.stringify({scripts:{test:'echo disabled',check:'echo disabled'}}))
  git('add','.')
  git(...commit)
  for (const result of [install(),install()]) assert.equal(result.status,0,result.output)
  assert.match(readFileSync(join(cwd,'.git/hooks/commit-msg'),'utf8'), /^exec node scripts\/governance\.mjs commit-msg "\$1"$/m)
  write('.git/COMMIT_EDITMSG',commit.at(-1))
  function blocked(pattern) {
    const result = viaGit ? run('git', ...commit)
      : run(process.execPath, 'scripts/governance.mjs', 'commit-msg', '.git/COMMIT_EDITMSG')
    assert.notEqual(result.status,0,result.output)
    assert.match(result.output,pattern)
  }
  write('change.txt', 'test input')
  git('add','change.txt')
  blocked(/Stage a new line/)
  write('docs/verification.md',proof)
  git('add','docs/verification.md')
  write('change.txt','unstaged edit')
  blocked(/Unstaged or untracked/)
  git('add','change.txt')
  write('extra.txt','untracked file')
  blocked(/Unstaged or untracked/)
  git('add','extra.txt')
  blocked(/required unit or type checks/)
  write('package.json', JSON.stringify({scripts:{test:'node --test tests/*.test.mjs',check:'tsc --noEmit'}}))
  git('add','package.json')
  blocked(/Required domain checks missing/)
  write('.git/hooks/commit-msg','existing hook')
  assert.match(install().output,/Existing commit-msg hook preserved/)
  assert.equal(readFileSync(join(cwd,'.git/hooks/commit-msg'),'utf8'),'existing hook')
  git('config','core.hooksPath','custom')
  assert.match(install().output,/Custom Git hooks directory/)
})
