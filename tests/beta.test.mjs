import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmdirSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {verifyFiles, publicPath, verifyUpload, requireMain, domainRuns, publishOnce} from '../scripts/beta.mjs'

const expected=new Map([['app/page.tsx','a'],['public/letter.webp','b'],['lib/federal-catalog.generated.json','c']])
const files=Array.from(expected,([path,sha])=>({path,sha}))

test('BOUNDARY · verify content even when the file count stays the same',()=>{
  verifyFiles(expected,new Map(expected))
  for(const name of expected.keys()){
    const actual=new Map(expected)
    actual.delete(name)
    assert.throws(()=>verifyFiles(expected,actual),/Missing/)
    actual.set('app/api/orders/route.ts','a')
    assert.throws(()=>verifyFiles(expected,actual),/Missing|Unexpected/)
    assert.throws(()=>verifyFiles(expected,new Map(expected).set(name,'stale')),/Changed/)
  }
  assert.throws(()=>verifyFiles(expected,new Map(expected).set('.env','value')),/Unexpected/)
})

test('BOUNDARY · keep private, commercial and operational files outside the package',()=>{
  for(const path of ['app/api/orders/route.ts','app/owner/route.ts','app/checkout/page.tsx',
    'app/internal/page.tsx','app/(private)/staff/route.ts','app/route.js','app/tools/admin/page.jsx',
    'app/support/page.tsx','lib/commerce.ts','research/notes','scripts/setup','vercel.json',
    '.env','public/.env.production','lib/../.env','public/.private/list','public/key.pem'])
    assert.equal(publicPath(path),false,path)
  for(const path of ['app/tools/[slug]/page.tsx','lib/new.ts','public/help/new.webp','proxy.ts'])
    assert.equal(publicPath(path),true,path)
})

test('BOUNDARY · reject ignored, changed or duplicated files in the proposed upload',()=>{
  const upload={fileCount:files.length,ignoredCount:0,files}
  verifyUpload(expected,upload)
  assert.throws(()=>verifyUpload(expected,{...upload,ignoredCount:1}))
  assert.throws(()=>verifyUpload(expected,{...upload,files:files.slice(1)}))
  assert.throws(()=>verifyUpload(expected,{...upload,files:[...files,files[0]]}))
  assert.throws(()=>verifyUpload(expected,{...upload,files:[...files.slice(1),{...files[0],sha:'wrong'}]}))
})

test('BOUNDARY · require matching successful main checks before publication',()=>{
  const sha='a'.repeat(40)
  const run={id:2,name:'domain-laws',head_sha:sha,conclusion:'success',app:{slug:'github-actions'}}
  requireMain(sha,sha,[run])
  const previous={...run,id:1,conclusion:'failure'}
  const pages=[[previous],[run]]
  const results=domainRuns(path=>{
    assert.ok(path.endsWith('&page='+(3-pages.length)))
    return {total_count:2,check_runs:pages.shift()}
  },sha)
  assert.equal(results.length,2)
  requireMain(sha,sha,results)
  assert.throws(()=>domainRuns(()=>({total_count:1,check_runs:[]}),sha),/Incomplete/)
  for(const conclusion of [null,'failure','cancelled'])
    assert.throws(()=>requireMain(sha,sha,[run,{...run,id:3,conclusion}]))
  assert.throws(()=>requireMain(sha,'b'.repeat(40),[run]))
  for(const patch of [{name:'other'},{head_sha:'b'.repeat(40)},{conclusion:'failure'},{conclusion:null},{app:null}])
    assert.throws(()=>requireMain(sha,sha,[{...run,...patch}]))
  assert.throws(()=>requireMain(sha,sha,[]))
})

test('BOUNDARY · serialize promotion and reject a revision superseded during staging',()=>{
  const root=mkdtempSync(join(tmpdir(),'wf-publish-'))
  const lock=join(root,'lock')
  const url='https://warriorfund-financialcopilot-example-mbmapps.vercel.app'
  let current=true
  const check=()=>assert.ok(current,'stale main')
  const live=[]
  const publish=stage=>publishOnce(lock,check,stage,value=>live.push(value))
  try{
    assert.throws(()=>publish(()=>url+'.invalid'),/Unexpected staged/)
    assert.throws(()=>publish(()=>{
      assert.throws(()=>publish(()=>url),{code:'EEXIST'})
      current=false
      return url
    }),/stale main/)
    assert.deepEqual(live,[])
    current=true
    publish(()=>url)
    assert.deepEqual(live,[url])
  }finally{
    rmdirSync(root)
  }
})

// The required domain-laws job already discovers tests/*.test.mjs.
// A local commit hook runs before HEAD changes, so only build a clean CI checkout.
test('BOUNDARY · build and exercise the public package in GitHub Actions',{
  skip:process.env.GITHUB_ACTIONS!=='true' && 'Run node scripts/beta.mjs from a clean local commit'
},()=>{
  execFileSync(process.execPath,['scripts/beta.mjs'],{stdio:'inherit'})
})
