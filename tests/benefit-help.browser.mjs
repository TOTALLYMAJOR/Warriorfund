import assert from 'node:assert/strict'
import {mkdir,readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {chromium} from 'playwright'

const live=process.argv.includes('--live')
const baseURL=live?'https://financialcopilot.mbmapps.com':'http://127.0.0.1:3187'
const dir='output/playwright/help-actions/'+(live?'live':'local')
await mkdir(dir,{recursive:true})
const axe=await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'),'utf8')
const browser=await chromium.launch({channel:'chrome'})
const problems=[]
try{
  for(const width of [360,1440]){
    const phone=width===360
    const page=await browser.newPage({baseURL,viewport:{width,height:phone?800:960},
      reducedMotion:phone?'reduce':'no-preference',hasTouch:phone})
    page.setDefaultTimeout(10000)
    page.on('pageerror',e=>problems.push(e.message))
    page.on('request',r=>{
      if(new URL(r.url()).origin!==baseURL||[r.url(),r.postData()].join('').includes('testonlycanary'))
        problems.push('Unexpected destination or private data')
    })
    // Never send anything, touch a real clipboard or launch the system share sheet.
    await page.addInitScript(()=>{
      window.sent=[]
      if(window.name==='unsupported'){
        Object.defineProperty(navigator,'share',{value:undefined})
        Object.defineProperty(navigator,'clipboard',{value:undefined})
        return
      }
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{
        if(window.denied)throw new DOMException('Blocked','NotAllowedError')
        window.sent.push(text)
      }}})
      Object.defineProperty(navigator,'share',{value:async data=>{
        if(window.cancel)throw new DOMException('Cancelled','AbortError')
        window.sent.push(data)
      }})
    })
    const home=await page.goto('/')
    if(live){
      assert.match(home.headers()['x-robots-tag'],/noindex/)
      assert.match(home.headers()['cache-control'],/no-store/)
    }
    const button=name=>page.getByRole('button',{name})
    await button(/^Find my benefits/).click()
    await button(/^Housing/).first().click()
    await button(/^Find shelter tonight/).first().click()
    const detail=page.locator('[data-family="H02"]')
    const help=detail.getByRole('group',{name:'Program help',exact:true})
    await detail.locator('.stepPlan').waitFor()
    const phoneLink=detail.locator('a[href="tel:8774243838"]')
    assert.ok((await phoneLink.boundingBox()).y < (await help.boundingBox()).y)
    const open=async label=>{
      const summary=help.locator('summary').filter({hasText:label})
      if(phone)await summary.tap()
      else await summary.press('Enter')
    }
    await open('What to say')
    const prompt=help.locator('blockquote')
    assert.match(await prompt.innerText(),/tonight/)
    assert.equal(await prompt.evaluate(el=>getComputedStyle(el.parentElement).animationName==='none'),phone)
    await open('Abbreviations')
    assert.match(await help.innerText(),/Department of Veterans Affairs/)
    await page.evaluate(()=>document.fonts.ready)
    await page.waitForFunction(()=>document.getAnimations().every(a=>a.playState!=='running'||a.effect.getTiming().iterations===Infinity))
    await detail.screenshot({path:dir+'/guide-'+width+'.png',animations:'disabled'})
    await button(/^Add to my plan/).click()
    await page.evaluate(()=>history.replaceState(null,'','#testonlycanary'))
    await open('Share')
    const url='https://department.va.gov/homeless/hchv/'
    const field=help.getByRole('textbox',{name:'Public link'})
    assert.equal(await field.inputValue(),url)
    await button(/^Copy link/).click()
    await help.getByText('Link copied.',{exact:true}).waitFor()
    await page.evaluate(()=>{window.denied=true;window.cancel=true})
    await button(/^Copy link/).click()
    await help.getByText(/copy manually/i).waitFor()
    await button(/^Share link/).click()
    await help.getByText(/cancelled/i).waitFor()
    await page.evaluate(()=>{window.cancel=false})
    await button(/^Share link/).click()
    assert.deepEqual(await page.evaluate(()=>window.sent),[url,{url}])
    await button(/^View my plan/).first().waitFor()
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    await page.evaluate(axe)
    assert.deepEqual(await help.evaluate(async el=>(await window.axe.run(el)).violations.map(v=>v.id)),[])
    await help.screenshot({path:dir+'/help-'+width+'.png',animations:'disabled'})
    await page.goto('/tools/housing')
    const terms=page.locator('#housing-guide summary').filter({hasText:'Abbreviations'})
    await terms.press('Enter')
    const guide=await page.locator('#housing-guide').innerText()
    assert.match(guide,/Specially Adapted Housing/)
    assert.match(guide,/Special Home Adaptation/)
    await page.goto('/tools/insurance')
    const source=page.locator('#tool-source')
    await source.locator('summary').filter({hasText:'Abbreviations'}).click()
    assert.match(await source.innerText(),/Servicemembers’ Group Life Insurance/)
    assert.match(await source.innerText(),/Veterans’ Group Life Insurance/)
    // With neither browser API available, the public link remains selectable.
    await page.evaluate(()=>{window.name='unsupported'})
    await page.goto('/')
    const search=page.getByRole('textbox',{name:'Search benefits and tools'})
    await search.fill('VA denied my health care treatment')
    await search.press('Enter')
    const advice=page.locator('[data-need="treatment"]')
    await advice.locator('summary').filter({hasText:'Share'}).press('Enter')
    assert.equal(await advice.getByRole('button',{name:'Share link'}).count(),0)
    await advice.getByRole('button',{name:'Copy link'}).click()
    await advice.getByText(/copy manually/i).waitFor()
    const fallback=advice.getByRole('textbox',{name:'Public link'})
    assert.equal(await fallback.inputValue(),'https://www.va.gov/decision-reviews/clinical-appeals/')
    await fallback.focus()
    assert.ok(await fallback.evaluate(el=>el.selectionStart===0&&el.selectionEnd===el.value.length))
    assert.equal(page.url(),baseURL+'/')
    await page.close()
    console.log('Help, sharing, motion and housing terms passed at',width)
  }
  assert.deepEqual(problems,[])
}finally{await browser.close()}
