import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, mkdirSync, rmSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {checkTypes, checkNext, checkFiles, checkProjection} from '../scripts/domain-laws.mjs'

test('effective compiler settings and complete application coverage are required', t => {
  const root = mkdtempSync(join(tmpdir(), 'wf-types-'))
  t.after(() => rmSync(root, {recursive:true, force:true}))
  mkdirSync(join(root,'app'))
  const files = ['app/page.tsx','proxy.ts']
  for (const file of files) writeFileSync(join(root,file), 'export {}')
  writeFileSync(join(root,'base.json'),JSON.stringify({compilerOptions:{strict:true}}))
  function check(compilerOptions, include = ['**/*.ts','**/*.tsx']) {
    writeFileSync(join(root,'tsconfig.json'), JSON.stringify({extends:'./base.json',compilerOptions,include}))
    checkTypes(root,files)
  }
  check({})
  assert.throws(() => check({strict:false}), /TS-001/)
  assert.throws(() => check({strictNullChecks:false}), /TS-002/)
  assert.throws(() => check({noCheck:true}), /TS-007/)
  assert.throws(() => check({},['proxy.ts']), /TS-007.*page.tsx/)
  check({})
})

test('private records and configuration cannot become tracked or public', () => {
  checkFiles(['.env.example','docs/sources.md'])
  for (const path of ['.env.local','.private/orders.json','export/store.sqlite-wal','key.pem']) {
    assert.throws(() => checkFiles([path]), /BOUNDARY/)
  }
  const config = {env:{NEXT_PUBLIC_WF_HOSTED:'0'}}
  checkNext(config)
  assert.throws(() => checkNext({env:{...config.env,OWNER_TOKEN:'sample'}}), /NEXT-013/)
  assert.throws(() => checkNext({...config,typescript:{ignoreBuildErrors:true}}), /NEXT-043/)
  assert.throws(() => checkNext({...config,reactStrictMode:false}), /REACT-014/)
})

test('BOUNDARY: reject environment startup files and SSH credentials in the index', () => {
  checkFiles(['config/.env.example','docs/id_rsa.pub','lib/identity.ts'])
  for (const path of ['.envrc','config/.envrc.local','.ssh/config','nested/.ssh/id_custom','id_rsa','ci/id_ed25519','id_ecdsa','id_dsa','ID_ED25519_SK']) {
    assert.throws(() => checkFiles([path]), /BOUNDARY/, path)
  }
})

test('RULES: a change to reviewed data invalidates the browser copy', () => {
  const current = {families:[{id:'demo', hold:true}]}
  checkProjection(current,JSON.stringify(current))
  assert.throws(() => checkProjection(current,'{"families":[{"id":"demo","hold":false}]}'), /RULES/)
  assert.throws(() => checkProjection(current,'{'), /RULES/)
})
