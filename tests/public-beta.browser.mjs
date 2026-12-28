// Run against a loopback-only Next server built with the public beta settings.
// Simulate the HTTPS host header at the edge. Never use the public site as the fixture.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {chromium} from 'playwright'

const baseURL='https://financialcopilot.mbmapps.com'
const port=Number(process.env.BETA_PORT || 3197)
const browser=await chromium.launch({channel:'chrome'})
const problems=[]
try {
  const page=await browser.newPage({baseURL,viewport:{width:360,height:800},reducedMotion:'reduce',serviceWorkers:'block'})
  page.on('pageerror',error=>problems.push(error.message))
  page.on('response',r=>{if(r.status()>=400)problems.push(new URL(r.url()).pathname)})
  await page.route('**/*',async route=>{
    const request=route.request()
    const url=new URL(request.url())
    if(url.origin!==baseURL || !['GET','HEAD'].includes(request.method())){
      problems.push('Unexpected destination or write')
      return route.abort()
    }
    const response=await route.fetch({
      url:'http://127.0.0.1:'+port+url.pathname+url.search,
      headers:{host:url.host,'x-forwarded-proto':'https'},maxRedirects:0
    })
    await route.fulfill({response})
  })
  const axe=readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'),'utf8')
  for(const width of [360,1440]){
    await page.setViewportSize({width,height:width===360?800:900})
    const response=await page.goto('/')
    assert.equal(response.status(),200)
    assert.match(response.headers()['x-robots-tag'],/noindex/)
    assert.match(response.headers()['cache-control'],/no-store/)
    const footer=page.locator('.siteFoot')
    assert.match(await footer.innerText(),/Public beta\./)
    assert.match(await footer.innerText(),/Leave out personal, medical and claim details/)
    assert.equal(await footer.locator('a[href^="mailto:"]').getAttribute('href'),
      'mailto:flightcontrol@quietpilot.us?subject=Warriorfund%20correction')
    assert.equal(await page.locator('a[href="/checkout"], a[href="/support"]').count(),0)
    await page.evaluate(axe)
    const violations=await footer.evaluate(async element=>{
      const {violations}=await window.axe.run(element,{runOnly:['color-contrast']})
      return violations.flatMap(v=>v.nodes.map(n=>n.failureSummary))
    })
    assert.deepEqual(violations,[],'Readable public beta notice at '+width+'px: '+violations.join(' '))
    assert.match(await page.locator('main').innerText(),/free, independent/i)
    if(width===360){
      const fourth=await page.locator('.lifeEvents button[aria-expanded]').nth(3).boundingBox()
      assert.ok(fourth.y+fourth.height<=800)
    }
    const urgent=page.getByRole('button',{name:'Urgent help',exact:true})
    await urgent.focus()
    await page.keyboard.press('Enter')
    const help=page.getByRole('dialog',{name:'Urgent help in the US'})
    await help.waitFor()
    assert.deepEqual(await help.locator('a[href^="tel:"],a[href^="sms:"]').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
      ['tel:911','tel:988','sms:838255','tel:8774243838'])
    await page.keyboard.press('Escape')
    assert.ok(await urgent.evaluate(button=>button===document.activeElement))
    const search=page.getByRole('textbox',{name:'Search benefits and tools'})
    for(const phrase of ['where can I sleep','somewhere to sleep']){
      await search.fill(phrase)
      await page.locator('main a[href="tel:8774243838"]:visible').first().waitFor()
      assert.equal(page.url(),baseURL+'/')
    }
  }
  assert.deepEqual(problems,[])
  console.log('Public beta notice, access, four phone choices and keyboard help passed.')
} finally { await browser.close() }
