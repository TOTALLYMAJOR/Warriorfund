import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {previewSettings} from '../scripts/preview.mjs'

const github={VERCEL:'1',VERCEL_ENV:'preview',VERCEL_GIT_REPO_OWNER:'TOTALLYMAJOR',VERCEL_GIT_REPO_SLUG:'Warriorfund'}
test('connected build runs only in the Warriorfund Git preview',()=>{
  const config=JSON.parse(readFileSync('vercel.json','utf8'))
  assert.equal(config.buildCommand,'node scripts/preview.mjs')
  assert.deepEqual(config.git.deploymentEnabled,{main:false},'Keep PR previews and publish main only from the read-only archive')
  for(const override of [{VERCEL_ENV:'production'},{VERCEL:''},{VERCEL_GIT_REPO_OWNER:'other'},
    {VERCEL_GIT_REPO_SLUG:'other'},{WF_PREVIEW_DIGEST:'private'},{CHECKOUT_MODE:'mock'}]){
    assert.throws(()=>previewSettings({...github,...override}),/preview only/)
  }
  assert.deepEqual(previewSettings(github),{
    WF_HOSTED:'1',CHECKOUT_MODE:'disabled',WF_PUBLIC_BETA:'1',WF_SITE_HOST:'financialcopilot.mbmapps.com'
  })
  assert.equal(github.WF_HOSTED,undefined)
})
