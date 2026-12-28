import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {entries} from '../lib/discovery.mjs'

const baseURL='http://127.0.0.1:'+(process.env.PORT||'3187')
const browser=await chromium.launch({channel:'chrome'})
try {
  const p=await browser.newPage({baseURL,viewport:{width:360,height:800},hasTouch:true,reducedMotion:'reduce'})
  p.setDefaultTimeout(8500)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('request',r=>{
    if(JSON.stringify([r.url(),r.postData(),r.headers()]).toLowerCase().includes('canaryzz'))errors.push('search leaked')
  })
  const button=name=>p.getByRole('button',{name,exact:true})
  const back=p.getByRole('link',{name:'Back to my results'})
  const search=p.getByRole('textbox',{name:'Search benefits and tools'})
  const width=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.goto('/tools',{waitUntil:'networkidle'})
  await button('Vehicles').tap()
  await search.fill('canaryzz')
  await button('Remove Search filter').press('Enter')
  assert.equal(await button('Vehicles').getAttribute('aria-pressed'),'true')
  assert.equal(await p.locator('.tile').count(),2)
  await search.fill('van')
  const tile=p.locator('.tile[href="/tools/purchase"]')
  await tile.press('Enter')
  await back.waitFor()
  assert.equal(p.url(),baseURL+'/tools/purchase')
  await back.press('Enter')
  await p.locator('a.tile:focus').waitFor()
  assert.equal(await tile.evaluate(el=>el===document.activeElement),true)
  assert.equal(await search.inputValue(),'van')
  await button('Remove Vehicles filter').tap()
  assert.equal(await search.inputValue(),'van')
  assert.equal(await button('All').getAttribute('aria-pressed'),'true')
  await p.goto('/',{waitUntil:'networkidle'})
  await button('Explore all benefits').tap()
  const need=p.getByRole('combobox',{name:'Filter by need'})
  const role=p.getByRole('combobox',{name:'Show first for'})
  await need.selectOption('housing')
  await role.selectOption('service')
  await button('Remove Housing filter').tap()
  assert.equal(await need.inputValue(),'')
  assert.equal(await role.inputValue(),'service')
  await width()
  await need.selectOption('housing')
  const estimate=p.locator('[data-preview="H41"]')
  await estimate.locator('summary').press('Enter')
  const link=estimate.getByRole('link',{name:'Check an estimate'})
  await link.evaluate(el=>el.scrollIntoView({block:'center'}))
  const y=await p.evaluate(()=>scrollY)
  assert.ok(y>0)
  await link.press('Enter')
  await back.waitFor()
  await p.locator('#housing-question:focus').waitFor()
  await p.emulateMedia({media:'print'})
  assert.equal(await p.locator('.toolSections').isVisible(),false)
  assert.equal(await back.isVisible(),false)
  await p.emulateMedia({media:'screen'})
  await back.tap()
  await estimate.locator('a:focus').waitFor()
  assert.equal(await need.inputValue(),'housing')
  assert.equal(await role.inputValue(),'service')
  assert.equal(await estimate.evaluate(el=>el.open),true)
  assert.ok(Math.abs(await p.evaluate(()=>scrollY)-y)<4,'restore list position')
  assert.equal(p.url(),baseURL+'/')
  await link.click()
  await back.waitFor()
  await p.reload({waitUntil:'networkidle'})
  assert.equal(await back.count(),0)
  for(const [slug] of entries){
    await p.goto('/tools/'+slug)
    const nav=p.getByRole('navigation',{name:'In this tool'})
    await nav.locator('summary').press('Enter')
    const links=nav.getByRole('link')
    const count=await links.count()
    assert.ok(count>=3,slug)
    await width()
    for(let i=0;i<count;i++){
      if(i)await nav.locator('summary').press('Enter')
      const id=(await links.nth(i).getAttribute('href')).slice(1)
      await links.nth(i).press('Enter')
      await p.locator('#'+id+':focus').waitFor()
      assert.ok(await p.locator('#'+id).isVisible())
      assert.equal(await links.count(),0)
      assert.equal(p.url(),baseURL+'/tools/'+slug)
    }
  }
  await p.setViewportSize({width:1440,height:900})
  for(const path of ['/','/tools','/tools/housing']){
    await p.goto(path,{waitUntil:'networkidle'})
    let last=0
    for(const screenWidth of [1440,1920,2560,3440,3840,5120]){
      await p.setViewportSize({width:screenWidth,height:Math.round(screenWidth*9/16)})
      const metrics=await p.evaluate(()=>{
        const box=selector=>document.querySelector(selector).getBoundingClientRect()
        const shell=box('main .wrap')
        const action=box('.toolSections summary,main .search')
        return {shell:shell.width,offset:Math.abs(shell.left-box('.siteHead .wrap').left),
          heading:parseFloat(getComputedStyle(document.querySelector('h1')).fontSize),
          overlap:action.right>box('main .wrap').right+1}
      })
      assert.ok(metrics.shell>last&&metrics.offset<1&&!metrics.overlap,path+' at '+screenWidth)
      if(screenWidth===3840)assert.ok(metrics.shell>=2000&&metrics.heading>=80)
      last=metrics.shell
      await width()
    }
  }
  assert.deepEqual(errors,[])
  assert.doesNotMatch(await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage,history.state])),/canaryzz/i)
  console.log('Individual filter removal, tool and benefit returns, focus, scroll, reload privacy and nine section menus passed')
} finally {await browser.close()}
