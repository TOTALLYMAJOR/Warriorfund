// Runs only inside Vercel's ephemeral Git preview. The production archive
// intentionally omits this script and vercel.json and is built separately.
import {execFileSync} from 'node:child_process'
import {existsSync,mkdirSync,mkdtempSync,renameSync} from 'node:fs'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'

export function previewSettings(env){
  if(env.VERCEL!=='1'||env.VERCEL_ENV!=='preview'||
    env.VERCEL_GIT_REPO_OWNER?.toLowerCase()!=='totallymajor'||
    env.VERCEL_GIT_REPO_SLUG?.toLowerCase()!=='warriorfund'||
    env.WF_PREVIEW_DIGEST||(env.CHECKOUT_MODE&&env.CHECKOUT_MODE!=='disabled')){
    throw new Error('Warriorfund Git preview only')
  }
  return {WF_HOSTED:'1',CHECKOUT_MODE:'disabled',WF_PUBLIC_BETA:'1',WF_SITE_HOST:'financialcopilot.mbmapps.com'}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const settings=previewSettings(process.env)
  const next=createRequire(import.meta.url).resolve('next/dist/bin/next')
  execFileSync(process.execPath,['scripts/federal-web.mjs'],{stdio:'inherit'})

  // Keep the same routes out of Next as in the approved public package.
  // Use a fresh directory outside app and the TypeScript include set.
  mkdirSync('output',{recursive:true})
  const scratch=mkdtempSync('output/preview-')
  const moved=[]
  try{
    for(const path of ['app/api','app/owner','app/checkout','app/support','lib/commerce.ts']){
      if(!existsSync(path))continue
      const temp=scratch+'/'+path.split('/').pop()
      renameSync(path,temp)
      moved.push({path,temp})
    }
    // Build settings are local to the child. Hosting and request guards stay in force.
    execFileSync(process.execPath,[next,'build','--webpack'],{
      stdio:'inherit',env:{...process.env,...settings}
    })
  }finally{
    for(const {path,temp} of moved)renameSync(temp,path)
  }
}
