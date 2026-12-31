import assert from 'node:assert/strict'
import {chromium} from 'playwright'

const baseURL=process.argv.includes('--live')?'https://financialcopilot.mbmapps.com':'http://127.0.0.1:'+(process.env.PORT||'3187')
const browser=await chromium.launch({channel:'chrome'})
try {
  // The first tap must work even if the page scripts haven't arrived.
  const early=await browser.newPage({baseURL,javaScriptEnabled:false,hasTouch:true,viewport:{width:390,height:850}})
  early.setDefaultTimeout(5000)
  await early.goto('/',{waitUntil:'domcontentloaded'})
  await early.getByRole('button',{name:'Urgent help',exact:true}).tap()
  const nativeDialog=early.getByRole('dialog',{name:'Urgent help in the US'})
  await nativeDialog.waitFor()
  await nativeDialog.getByRole('button',{name:'Close urgent help'}).tap()
  await nativeDialog.waitFor({state:'hidden'})
  await early.close()
  console.log('Urgent help without scripts passed')
  for(const mode of ['touch','keyboard','reduce','contrast']){
    const page=await browser.newPage({baseURL,hasTouch:true,viewport:{width:mode==='keyboard'?1440:390,height:850},
      reducedMotion:mode==='reduce'?'reduce':'no-preference',forcedColors:mode==='contrast'?'active':'none'})
    page.setDefaultTimeout(7000)
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    await page.addInitScript(()=>{
      window.waves=[]
      for(const type of ['animationstart','animationend']){
        document.addEventListener(type,e=>{if(e.animationName==='flagFade')window.waves.push(type)})
      }
    })
    const response=await page.goto(mode==='keyboard'?'/tools':'/',{waitUntil:'domcontentloaded'})
    assert.equal(response.status(),200)
    const flag=page.locator('header .welcomeFlag')
    assert.equal(await flag.count(),1,'One decorative flag in the header')
    assert.equal(await flag.getAttribute('aria-hidden'),'true')
    const motion=mode==='touch'||mode==='keyboard'
    const help=page.getByRole('button',{name:'Urgent help',exact:true})
    const bounds=()=>page.locator('header').evaluate(h=>[h,h.querySelector('.brand'),h.querySelector('.urgentTrigger')].map(el=>{
      const {x,y,width,height}=el.getBoundingClientRect()
      return [x,y,width,height]
    }))
    await page.evaluate(()=>document.fonts.ready)
    const before=await bounds()
    async function checkHeader(){
      const [[x,y,width,height],brand,urgent]=await bounds()
      const svg=await flag.locator('svg').first().boundingBox()
      assert.deepEqual([svg.x,svg.y,svg.width,svg.height],[x,y,width,height-1],'Fill the header up to its bottom border')
      for(const [index,box] of [brand,urgent].entries()){
        const [left,top,w,h]=box
        const target=await page.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('a,button')?.className,[left+w/2,top+h/2])
        assert.equal(target,index===0?'brand':'urgentTrigger','The flag must never intercept a control')
      }
    }
    if(motion){
      await checkHeader()
      await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.welcomeFlag')).opacity)>.1)
      assert.ok(await flag.evaluate(el=>el.getAnimations({subtree:true}).some(a=>a.animationName==='flagWave')))
    }else assert.equal(await flag.isVisible(),false)
    if(mode==='touch')await help.tap()
    else {await help.focus();await page.keyboard.press('Enter')}
    const dialog=page.getByRole('dialog',{name:'Urgent help in the US'})
    await dialog.waitFor()
    if(motion)assert.deepEqual(await page.evaluate(()=>window.waves),['animationstart'])
    assert.deepEqual(await dialog.locator('a:not([target])').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
      ['tel:911','tel:988','sms:838255','tel:8774243838'])
    await page.keyboard.press('Escape')
    assert.ok(await help.evaluate(el=>document.activeElement===el))
    if(motion){
      await page.waitForFunction(()=>window.waves.includes('animationend'))
      assert.equal(await flag.evaluate(el=>getComputedStyle(el).opacity),'0')
    }
    assert.deepEqual(await bounds(),before)
    for(const width of [320,346,360,390,431,768,931,1440,3840]){
      await page.setViewportSize({width,height:850})
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow at '+width)
      if(!motion)continue
      await checkHeader()
    }
    assert.deepEqual(await page.evaluate(()=>window.waves),motion?['animationstart','animationend']:[])
    assert.deepEqual(errors,[])
    console.log(mode,'passed')
    await page.close()
  }
}finally{await browser.close()}
