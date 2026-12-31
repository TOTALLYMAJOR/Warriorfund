import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {createRequire} from 'node:module'
import {mkdir} from 'node:fs/promises'
const pilot=process.argv.includes('--pilot')
const lan=process.argv.includes('--lan')
const root=lan?'https://192.168.1.105:3197/':'http://127.0.0.1:3198/'
const browser=await chromium.launch({channel:'chrome'})
try{
  const p=await browser.newPage({viewport:{width:360,height:800},reducedMotion:'reduce',hasTouch:true,ignoreHTTPSErrors:lan})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{if((r.url()+(r.postData()??'')).includes('canaryzz'))errors.push('search leaked')})
  p.setDefaultTimeout(6500)
  await mkdir('output/playwright',{recursive:true})
  await p.clock.setFixedTime(new Date(2026,11,17,12))
  await p.goto(root,{waitUntil:'networkidle'})
  await p.addScriptTag({path:createRequire(import.meta.url).resolve('axe-core/axe.min.js')})
  const snap=name=>p.screenshot({path:'output/playwright/browse-'+name+'.png'})
  await snap('home')
  await p.getByRole('button',{name:/^Explore all benefits/}).tap()
  const list=p.locator('#browse-list')
  const rows=list.locator('[data-preview]')
  const width=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await rows.first().waitFor()
  assert.equal(await p.locator('.guideHero .ridgeline img').count(),1,'benefits landscape')
  await snap('start')
  const row=id=>list.locator('[data-preview="'+id+'"]')
  for(const [id,pattern] of Object.entries({
    V01:/Vehicle allowance maximum.*Up to \$27,908\.90/s,
    H41:/SAH grant maximum.*Up to \$133,042/s,
    V03:/examples.*Brake-only hand control.*1,126.*Hitch mount lift.*3,195/s,
    I01:/Life coverage.*Up to \$500,000/s,
    D01:/no dependents.*186\.92.*10%.*4,080\.37.*100%/s,
    E03:/Full-time college.*2,601\/month/s
  })){
    const figure=row(id).locator('[data-published]')
    assert.match(await figure.innerText(),pattern)
    assert.ok(await figure.locator('b').first().evaluate(el=>parseFloat(getComputedStyle(el).fontSize)>=20))
    assert.ok((await row(id).locator('a').first().getAttribute('href')).startsWith('https://'))
  }
  assert.equal(await row('M66').locator('[data-published]').count(),0)
  assert.equal(await rows.locator('[data-research]').count(),135)
  assert.match(await row('M57').locator('summary').innerText(),/shared 21-day/)
  assert.match(await row('C11').locator('summary').innerText(),/9\.25/)
  assert.equal(await row('B18').locator('[data-research]').count(),0)
  for(const [id,value] of Object.entries({V01:/27,908.90/,V03:/hand controls/i,H41:/133,042/,M66:/stipend/i})){
    const item=row(id)
    const title=item.locator('summary')
    assert.match(await title.innerText(),value)
    await title.press('Enter')
    assert.ok(await item.locator('a').first().isVisible())
    if(id==='V01')assert.match(await item.innerText(),/30 years/)
    if(id==='M66')assert.match(await item.innerText(),/Chicago locality.*2,119\.84/s)
    await width()
    await title.press('Space')
    assert.equal(await item.locator('a').first().isVisible(),false)
    assert.equal(p.url(),root)
  }
  console.log('Four outcome previews passed without answers or page changes')
  if(!pilot){
    const ids=await rows.evaluateAll(els=>els.map(e=>e.dataset.preview))
    assert.equal(ids.length,258)
    assert.equal(new Set(ids).size,258)
    assert.deepEqual(await rows.evaluateAll(els=>els.filter(e=>!e.querySelector('summary>span:nth-of-type(2)')?.textContent.trim()||!e.querySelector('a[href^="https://"]')).map(e=>e.dataset.preview)),[])
    assert.equal(await list.locator('.verifyFirst').count(),44)
    const search=p.getByRole('textbox',{name:'Search benefits and tools'})
    await search.fill('canaryzz')
    await p.getByText('No matching benefits').waitFor()
    await p.getByRole('button',{name:'Reset filters'}).click()
    await search.fill('V01')
    await row('V01').locator('summary').tap()
    await snap('auto')
    await row('V01').locator('button').first().click()
    await p.locator('[data-family="V01"] h2:focus').waitFor()
    await p.getByRole('button',{name:'Back to results'}).click()
    await row('V01').locator('summary:focus').waitFor()
    assert.equal(await search.inputValue(),'V01')
    assert.ok(await row('V01').locator('a').first().isVisible())
    await p.getByRole('button',{name:'Reset filters'}).click()
    await p.getByRole('button',{name:'Check with agency (44)'}).click()
    assert.equal(await rows.count(),44)
    await search.fill('We need shelter')
    await search.press('Enter')
    const help=p.locator('.urgentLinks a[href="tel:8774243838"]')
    await help.waitFor()
    await p.locator('section.federal h2:focus').waitFor()
    for(const phone of ['911','988','8774243838']){
      await p.keyboard.press('Tab')
      assert.equal(await p.locator(':focus').getAttribute('href'),'tel:'+phone)
    }
    assert.equal(await rows.count(),0)
    assert.equal(await p.getByRole('button',{name:'Show all results'}).getAttribute('aria-pressed'),'true')
    await width()
    await snap('filtered-shelter')
    await search.fill('canaryzz')
    assert.equal(await help.count(),0)
    await search.fill('')
    assert.equal(await rows.count(),44)
    const filters=p.getByRole('combobox',{name:'Filter by need'})
    await rows.last().locator('summary').scrollIntoViewIfNeeded()
    await p.getByRole('button',{name:/Back to filters/}).press('Enter')
    assert.equal(await filters.evaluate(e=>e===document.activeElement),true)
    assert.equal(await rows.count(),44)
    assert.equal(await p.getByRole('button',{name:'Show all results'}).getAttribute('aria-pressed'),'true')
    await p.getByRole('button',{name:'Show all results'}).click()
    await rows.last().locator('summary').press('Enter')
    assert.ok(await rows.last().locator('a').first().isVisible())
    await snap('deep')
    await p.getByRole('button',{name:/Back to search/}).tap()
    assert.equal(await search.evaluate(e=>e===document.activeElement),true)
    const need=p.getByRole('combobox',{name:'Filter by need'})
    await need.selectOption('caregiver')
    assert.ok(await rows.count()<258)
    await row('M66').locator('summary').tap()
    await p.getByRole('button',{name:'Reset filters'}).click()
    assert.equal(await rows.count(),258)
    for(const w of [320,768,1280]){
      await p.setViewportSize({width:w,height:800})
      await width()
    }
    assert.deepEqual(await p.evaluate(async()=> (await window.axe.run('#browse-list')).violations.map(v=>v.id)),[])
    console.log('258 unique programs, 44 warnings, search recovery, focus, mobile and desktop widths, axe passed')
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
