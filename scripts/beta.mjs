// Build only from the recorded commit. Keep the upload separate from Next's build output.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmdirSync, rmSync, writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {join, resolve} from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {buildReview} from './federal-review.mjs'
import {projectReview} from './federal-web.mjs'
import {checkFiles} from './domain-laws.mjs'

const roots=['app','lib','public','proxy.ts','next.config.mjs','package.json',
  'package-lock.json','postcss.config.js','tailwind.config.js','tsconfig.json']
const excluded=['app/api','app/owner','app/checkout','app/support','lib/commerce.ts']
const publicPages=new Set(['app/page.tsx','app/privacy/page.tsx','app/resources/page.tsx',
  'app/software/page.tsx','app/software/[topic]/page.tsx','app/tools/page.tsx','app/tools/[slug]/page.tsx'])
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:16*1024*1024}).trimEnd()
const hash=bytes=>createHash('sha1').update(bytes).digest('hex')
const blob=bytes=>createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex')

export function publicPath(path){
  if(/^app\/(?:.*\/)?(?:page|route)\.[^/]+$/i.test(path)&&!publicPages.has(path))return false
  return (roots.includes(path)||/^(app|lib|public)\//.test(path)) &&
    !excluded.some(dir=>path===dir||path.startsWith(dir+'/')) &&
    !/(^|\/)\.|\\|[\x00-\x1f]|\.(pem|key|pfx|db|sqlite|zip|log)$/i.test(path)
}

export function verifyFiles(expected,actual){
  for(const [name,id] of expected){
    if(!actual.has(name))throw new Error('Missing '+name)
    if(actual.get(name)!==id)throw new Error('Changed '+name)
  }
  for(const name of actual.keys())if(!expected.has(name))throw new Error('Unexpected '+name)
}

export function verifyUpload(expected,{files,fileCount,ignoredCount}){
  if(ignoredCount!==0||fileCount!==expected.size||files.length!==fileCount)
    throw new Error('Incomplete Vercel upload')
  verifyFiles(expected,new Map(files.map(({path,sha})=>[path,sha])))
}

export function domainRuns(api,sha){
  const runs=[]
  for(let page=1;;page++){
    const {check_runs,total_count}=api('commits/'+sha+'/check-runs?check_name=domain-laws&filter=latest&per_page=100&page='+page)
    runs.push(...check_runs)
    if(runs.length>=total_count)return runs
    if(!check_runs.length)throw new Error('Incomplete check results')
  }
}

export function requireMain(sha,main,runs){
  const latest=runs.filter(r=>r.name==='domain-laws'&&r.app?.slug==='github-actions'&&r.head_sha===sha)
    .sort((a,b)=>b.id-a.id)[0]
  if(main!==sha||latest?.conclusion!=='success')
    throw new Error('Expected current main with successful domain-laws')
}

function contents(dir,digest=hash){
  const files=new Map()
  function walk(prefix){
    for(const entry of readdirSync(join(dir,prefix),{withFileTypes:true})){
      const name=prefix+entry.name
      if(entry.isDirectory())walk(name+'/')
      else if(entry.isFile())files.set(name,digest(readFileSync(join(dir,name))))
      else throw new Error('Unexpected link or special file '+name)
    }
  }
  walk('')
  return files
}

export function assemble(dir,sha){
  const expected=new Map()
  const entries=git('ls-tree','-r','-z',sha,'--',...roots).split('\0').filter(Boolean)
  for(const entry of entries){
    const header=entry.slice(0,entry.indexOf('\t'))
    const name=entry.slice(header.length+1)
    if(excluded.some(path=>name===path||name.startsWith(path+'/')))continue
    if(!publicPath(name)||!header.startsWith('100'))throw new Error('Unsafe public path '+name)
    expected.set(name,header.split(' ')[2])
  }
  checkFiles([...expected.keys()])
  for(const scene of ['care','home','letter','van']){
    for(const size of ['3840','phone-800']){
      const path='public/help/'+scene+'-'+size+'.webp'
      if(!expected.has(path))throw new Error('Missing illustrated scene '+path)
    }
  }
  // Compare the extracted archive with Git's own blob IDs, independently of tar.
  const archive=execFileSync('git',['archive','--format=tar',sha,'--',...roots,
    ...excluded.map(path=>':(exclude)'+path)],{maxBuffer:128*1024*1024})
  execFileSync('tar',['-xf','-','-C',dir],{input:archive})
  // Hosted builds run Next directly. Both ignored projections must be new in the archive.
  const projections=projectReview(buildReview())
  for(const label of ['catalog','guidance']){
    const name='lib/federal-'+label+'.generated.json'
    expected.set(name,blob(Buffer.from(JSON.stringify(projections[label])+'\n')))
    writeFileSync(join(dir,name),readFileSync(name),{flag:'wx'})
  }
  verifyFiles(expected,contents(dir,blob))
  console.log('Verified',expected.size,'public files against',sha)
  return contents(dir)
}

function checkHead(sha){
  if(git('rev-parse','HEAD')!==sha||git('status','--porcelain','--untracked-files=all'))
    throw new Error('Run from a clean, unchanged Warriorfund commit')
}

function publicationGate(sha,reportBranches=false){
  checkHead(sha)
  if(git('branch','--show-current')!=='main'||process.env.CI)
    throw new Error('Publish manually from main only')
  const api=(path,filter='.')=>JSON.parse(execFileSync('gh',
    ['api','repos/TOTALLYMAJOR/Warriorfund/'+path,'--jq',filter],{encoding:'utf8'}))
  const runs=domainRuns(api,sha)
  requireMain(sha,api('git/ref/heads/main').object.sha,runs)
  if(reportBranches){
    // A feature branch can legitimately be ahead. Report it without merging it.
    for(let page=1;;page++){
      const branches=api('branches?per_page=100&page='+page)
      for(const branch of branches){
        const tip=branch.commit.sha
        if(tip!==sha&&api('compare/'+tip+'...'+sha+'?per_page=1','.merge_base_commit').sha!==tip)
          console.warn('Outside the approved main revision:',branch.name,tip)
      }
      if(branches.length<100)break
    }
  }
}

export function publishOnce(lock,check,stage,promote){
  mkdirSync(lock)
  try{
    check()
    const url=stage()
    if(!/^https:\/\/warriorfund-financialcopilot-[a-z0-9]+-mbmapps\.vercel\.app$/.test(url))
      throw new Error('Unexpected staged deployment URL')
    check()
    promote(url)
  }finally{
    rmdirSync(lock)
  }
}

function upload(dir,sha,files,publish){
  // Only fixed flags, Git's full hex ID and a locally generated relative path.
  const args=['deploy',dir,'--project','warriorfund-financialcopilot','--scope','mbmapps',
    '--prod','--yes','--meta','githubCommitSha='+sha,'--meta','githubCommitRef=main']
  const vercel=(extra,stdio)=>execFileSync('vercel',[...args,...extra],{
    shell:process.platform==='win32',encoding:'utf8',stdio
  })
  verifyUpload(files,JSON.parse(vercel(['--dry','--json'],'pipe')))
  console.log('Vercel dry run matches the verified package')
  if(publish){
    publishOnce('output/playwright/beta-publish.lock',()=>{
      verifyFiles(files,contents(dir))
      publicationGate(sha)
    },()=>vercel(['--skip-domain'],['ignore','pipe','inherit']).trim(),
    url=>execFileSync('vercel',['promote',url,'--scope','mbmapps','--yes'],{
      shell:process.platform==='win32',stdio:'inherit'
    }))
  }
}

function checkPackage(sha,mode){
  const base='output/playwright'
  mkdirSync(base,{recursive:true})
  const scratch=mkdtempSync(base+'/beta-')
  const dir=join(scratch,'release'), build=join(scratch,'build')
  try{
    mkdirSync(dir)
    const files=assemble(dir,sha)
    cpSync(dir,build,{recursive:true})
    const env={...process.env,NODE_ENV:'production',NEXT_TELEMETRY_DISABLED:'1',
      WF_HOSTED:'1',CHECKOUT_MODE:'disabled',WF_PUBLIC_BETA:'1',
      WF_SITE_HOST:'financialcopilot.mbmapps.com',WF_PREVIEW_DIGEST:''}
    const options={cwd:build,stdio:'inherit',env}
    const next=createRequire(import.meta.url).resolve('next/dist/bin/next')
    execFileSync(process.execPath,[next,'build','--webpack'],options)
    execFileSync(process.execPath,[fileURLToPath(new URL('./beta-smoke.mjs',import.meta.url))],{
      ...options,timeout:120000
    })
    verifyFiles(files,contents(dir))
    checkHead(sha)
    if(mode==='--dry'||mode==='--publish')upload(dir,sha,files,mode==='--publish')
  }finally{
    rmSync(scratch,{recursive:true,force:true,maxRetries:3})
  }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const sha=git('rev-parse','HEAD')
  const [mode,approval,...rest]=process.argv.slice(2)
  if(resolve('.')!==resolve(fileURLToPath(new URL('..',import.meta.url)))||
    !/^[a-f0-9]{40}$/.test(sha)||rest.length||
    (mode==='--publish'?approval!==sha:approval!==undefined||![undefined,'--dry'].includes(mode)))
    throw new Error('Run from the Git root. Use no options, --dry, or --publish <approved full SHA>')
  checkHead(sha)
  if(mode==='--publish')publicationGate(sha,true)
  execFileSync(process.execPath,['scripts/federal-web.mjs'],{stdio:'inherit'})
  if(mode==='--publish')execFileSync(process.execPath,['scripts/governance.mjs','verify'],{stdio:'inherit'})
  checkPackage(sha,mode)
}
