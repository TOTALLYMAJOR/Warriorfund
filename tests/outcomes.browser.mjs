import assert from 'node:assert/strict'
import {createHash,X509Certificate} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {mkdir} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {chromium} from 'playwright'

const lan=process.argv.includes('--lan')
const folder='output/playwright'
const args=[]
let root='http://127.0.0.1:3187'
if(lan){
  const access=readFileSync(new URL('../.private/lan-access.txt',import.meta.url),'utf8')
  const cert=new X509Certificate(access.slice(access.indexOf('-----BEGIN CERTIFICATE-----')))
  root=access.split(/\r?\n/)[0]
  const address=new URL(root).hostname
  assert.match(address,/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/)
  assert.equal(root,'https://'+address+':3197')
  assert.equal(cert.checkIP(address),address)
  const pin=createHash('sha256').update(cert.publicKey.export({type:'spki',format:'der'})).digest('base64')
  args.push('--ignore-certificate-errors-spki-list='+pin)
  assert.doesNotMatch(access,/^(Username|Password):/m)
}
await mkdir(folder,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args})
try{
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true})
  page.setDefaultTimeout(8500)
  const issues=[]
  const canary='exampleonlyzx'
  page.on('pageerror',err=>issues.push(err.name))
  page.on('request',r=>{
    if(!r.url().startsWith(root+'/')||r.url().includes(canary)||r.postData()?.includes(canary))issues.push('unexpected request')
  })
  page.on('response',r=>{
    if(r.status()>=400)
      issues.push([r.status(),new URL(r.url()).pathname])
  })
  const button=name=>page.getByRole('button',{name,exact:true})
  const field=page.getByRole('textbox',{name:'Search benefits and tools'})
  const enter=async query=>{
    await field.fill(query)
    await field.press('Enter')
    assert.equal(page.url(),root+'/')
  }
  const plan=page.locator('.visitPlan')
  const choice=id=>page.locator('[data-choice="'+id+'"]')
  const family=id=>page.locator('[data-program="'+id+'"]')
  const capture=async name=>{
    const errors=await page.evaluate(async()=> (await window.axe.run()).violations.map(v=>[v.id,v.nodes[0].target]))
    if(errors.length)issues.push([name,errors])
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name)
    await page.screenshot({path:folder+'/federal-'+name+'.png'})
  }
  await page.goto(root,{waitUntil:'networkidle'})
  await page.addScriptTag({path:createRequire(import.meta.url).resolve('axe-core/axe.min.js')})
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('img')).filter(i=>i.naturalWidth===512).length>=12)
  await button('Find my benefits').tap()
  for(const [topic,ids] of [['survivor',['B01','P12','P02']],['housing',['H02','H11','H41']]]){
    await page.locator('[data-topic="'+topic+'"]').tap()
    for(const width of [320,360,390,768,1280]){
      await page.setViewportSize({width,height:850})
      await page.locator('.federal:not(.visitPlan)').evaluate(el=>el.scrollIntoView({block:'start'}))
      await capture(topic+'-'+width)
    }
    await page.setViewportSize({width:390,height:844})
    if(topic==='housing')await page.locator('a.housingCall[href="tel:8774243838"]').waitFor()
    else{
      await family('B07').waitFor()
      await family('P23').press('Enter')
      await button('Back to results').click()
      await page.locator('[data-program="P23"]:focus').waitFor()
    }
    for(const id of ids){
      await family(id).press('Enter')
      const detail=page.locator('[data-family="'+id+'"]')
      await detail.locator('h2:focus').waitFor()
      await detail.locator('img.outcomeArt').waitFor()
      await detail.locator('a[href^="https://"]').first().waitFor()
      await button('Add to my plan').click()
      await button('Back to results').tap()
      await family(id).locator('.outcomeSaved').waitFor()
    }
    await button('All needs').click()
  }
  assert.equal(await plan.locator('[data-task]').count(),6)
  assert.match(await plan.locator('[data-task]').first().getAttribute('data-task'),/^H02/)
  await enter('I got mail from the VA '+canary)
  for(const width of [320,360,390,1280]){
    await page.setViewportSize({width,height:860})
    await page.locator('.needGuide').evaluate(el=>el.scrollIntoView({block:'start'}))
    await capture('letter-'+width)
  }
  await page.setViewportSize({width:390,height:844})
  for(const id of ['appeal','bill','debt']){
    await choice(id).tap()
    const answer=page.locator('[data-need="'+id+'"]')
    await answer.locator('img.outcomeArt').waitFor()
    await answer.getByRole('button',{name:'Add to my plan'}).click()
    await button('More options').click()
    await choice(id).locator('.outcomeSaved').waitFor()
  }
  await choice('bill').tap()
  await page.locator('.needGuide').evaluate(el=>el.scrollIntoView({block:'start'}))
  await page.getByText('In your plan',{exact:true}).waitFor()
  await capture('copay')
  await button('View my plan (9)').click()
  await page.locator('#my-steps:focus').waitFor()
  assert.equal(await plan.locator('[data-task]').count(),9)
  assert.equal(await plan.locator('img.outcomeArt').count(),9)
  assert.ok(!(await plan.innerText()).includes(canary))
  await plan.evaluate(el=>el.scrollIntoView({block:'start'}))
  assert.equal(await plan.locator('a[href="tel:8774243838"]').count(),1)
  assert.equal((await plan.innerText()).split('877-424-3838').length,2)
  const exportReady=page.waitForEvent('download')
  await button('Download my plan').click()
  const exportText=readFileSync(await (await exportReady).path(),'utf8')
  assert.equal(exportText.split('877-424-3838').length,2)
  assert.match(exportText,/outreach or a place to stay tonight/)
  assert.match(exportText,/rent support screening/)
  assert.ok(!exportText.includes(canary))
  if(lan)assert.equal(await page.evaluate(()=>sessionStorage.getItem('wf-tab')),null)
  await capture('multi-plan')
  await plan.evaluate(el=>el.classList.add('printingPlan'))
  await page.emulateMedia({media:'print'})
  assert.equal(await page.locator('.printSource:visible').count(),9)
  assert.equal(await page.locator('.search:visible').count(),0)
  assert.ok(!(await page.locator('body').innerText()).includes(canary))
  await page.pdf({path:folder+'/federal-outcomes.pdf',format:'Letter'})
  await page.emulateMedia({media:'screen'})
  await plan.evaluate(el=>el.classList.remove('printingPlan'))
  await plan.getByRole('button',{name:/Remove/}).first().click()
  assert.equal(await plan.locator('[data-task]').count(),8)
  await button('Clear plan').click()
  await enter('My husband died')
  await family('P12').locator('img').waitFor()
  await enter('We are sleeping in our van')
  // The closed header dialog also has a housing link. Require a visible result in the page.
  await page.locator('main a[href="tel:8774243838"]').first().waitFor()
  await enter('I got a VA medical bill')
  await page.locator('[data-need="bill"]').waitFor()
  await enter('VA denied my treatment')
  await page.locator('[data-need="treatment"]').waitFor()
  await enter('Could I get additional housing assistance in 2030?')
  await page.locator('[data-example="additional-housing"]').waitFor()
  if(lan){
    for(const id of ['housing','auto','insurance','adaptive-sports','purchase','care','family','statement','review']){
      const response=await page.goto(root+'/tools/'+id,{waitUntil:'networkidle'})
      assert.equal(response.status(),200,id)
      await page.locator('main h1').first().waitFor()
      assert.equal(await page.evaluate(()=>sessionStorage.getItem('wf-tab')),null)
    }
    console.log('All nine tool pages loaded over password-free HTTPS')
    const {checkReadOnly}=await import('./lan-mode.browser.mjs')
    await checkReadOnly(page,root)
  }
  assert.deepEqual(issues,[])
  console.log('Nine illustrated outcomes, touch, keyboard, priority, print, clear, official links and narrow layouts passed',lan?'HTTPS LAN':'loopback')
}finally{await browser.close()}
