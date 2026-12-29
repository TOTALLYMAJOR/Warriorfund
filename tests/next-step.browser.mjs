import assert from 'node:assert/strict'
import {chromium} from 'playwright'

const baseURL=process.argv.includes('--live')?'https://financialcopilot.mbmapps.com':'http://127.0.0.1:'+(process.env.PORT||'3187')
const browser=await chromium.launch({channel:'chrome'})
try{
  for(const mode of ['motion','reduced','forced','fallback']){
    const motion=mode==='motion'
    const p=await browser.newPage({baseURL,hasTouch:true,viewport:{width:360,height:800},
      reducedMotion:mode==='reduced'?'reduce':'no-preference',forcedColors:mode==='forced'?'active':'none'})
    p.setDefaultTimeout(9000)
    const errors=[]
    p.on('pageerror',err=>errors.push(err.message))
    await p.addInitScript(()=>{
      window.events=[]
      for(const event of ['animationstart','animationend']){
        document.addEventListener(event,e=>{
          if(['landingGlow','nextGlow'].includes(e.animationName))window.events.push(e.animationName+' '+event)
        })
      }
    })
    const tap=name=>p.getByRole('button',{name}).first().tap()
    const cue=p.getByText('Suggested next step',{exact:true})
    await p.goto('/',{waitUntil:'networkidle'})
    await tap('Find my benefits')
    await tap(/^Housing/)
    assert.equal(await cue.count(),0)
    await p.evaluate(fallback=>{
      window.events=[]
      if(fallback)delete window.IntersectionObserver
    },mode==='fallback')
    await tap(/^Find shelter tonight/)
    const detail=p.locator('[data-family="H02"]')
    const call=detail.locator('a[href="tel:8774243838"]')
    await detail.locator('h2:focus').waitFor()
    assert.equal(await cue.count(),1,'one suggested action on the shelter result')
    await call.click({trial:true})
    assert.ok(await call.isVisible())
    if(motion){
      await p.waitForFunction(()=>window.events.includes('nextGlow animationend'))
      const events=await p.evaluate(()=>window.events)
      assert.ok(events.includes('landingGlow animationend'))
      assert.ok(events.indexOf('landingGlow animationend')<events.indexOf('nextGlow animationstart'))
      await p.evaluate(()=>window.scrollTo(0,document.body.scrollHeight))
      await call.scrollIntoViewIfNeeded()
      await p.waitForTimeout(150)
      assert.equal(await p.evaluate(()=>window.events.filter(e=>e==='nextGlow animationstart').length),1)
    }else{
      assert.equal(await cue.evaluate(el=>getComputedStyle(el.parentElement).animationName),'none')
    }
    assert.ok(await detail.locator('h2:focus').count())
    assert.ok(await cue.isVisible())
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    await tap('Back to results')
    await p.locator('[data-program="H02"]:focus').waitFor()
    assert.equal(await cue.count(),0)
    assert.equal(p.url(),baseURL+'/')
    if(mode==='reduced'){
      const enter=async target=>target.press('Enter')
      await enter(p.getByRole('button',{name:/^Adapt my home/}).first())
      const yes=p.getByRole('button',{name:'Yes',exact:true})
      await yes.waitFor()
      assert.equal(await cue.count(),0)
      await enter(yes)
      await p.locator('[data-family="H41"] .suggestedStep a[href^="https://"]').waitFor()
      assert.equal(await cue.count(),1)
      assert.ok(await yes.evaluate(el=>el===document.activeElement))
      await enter(p.getByRole('button',{name:'Not sure',exact:true}))
      assert.equal(await cue.count(),0)
      await p.goto('/',{waitUntil:'networkidle'})
      await enter(p.getByRole('button',{name:'Guide me',exact:true}))
      await enter(p.locator('[data-guide="housing"]'))
      assert.equal(await cue.count(),0)
      await enter(p.locator('[data-choice="shelter"]'))
      await p.locator('[data-need="shelter"] .suggestedStep a[href="tel:8774243838"]').waitFor()
      assert.equal(await cue.count(),1)
    }
    if(motion){
      await p.setViewportSize({width:360,height:240})
      await tap(/^Find shelter tonight/)
      await detail.locator('h2:focus').waitFor()
      await p.waitForFunction(()=>!document.getAnimations().some(a=>a.animationName==='landingGlow'))
      assert.equal(await p.locator('[data-family="H02"] a[href^="tel:"]').evaluate(el=>el.getBoundingClientRect().top>innerHeight),true)
      assert.equal(await p.evaluate(()=>window.events.filter(e=>e==='nextGlow animationstart').length),1)
      await call.scrollIntoViewIfNeeded()
      await p.waitForFunction(()=>window.events.filter(e=>e==='nextGlow animationend').length===2)
    }
    assert.deepEqual(errors,[])
    await p.close()
    console.log('Suggested action passed',mode)
  }
}finally{await browser.close()}
