import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const base='http://127.0.0.1:3187/'
const errors=[]
try {
 // Check cold loads separately. A warm cache can conceal a desktop download on a phone.
 for(const [width,height,deviceScaleFactor] of [[360,800,2],[768,1024,1],[1440,900,1],[1920,1080,2],[3840,2160,1]]){
   const page=await browser.newPage({viewport:{width,height},deviceScaleFactor,reducedMotion:'reduce'})
   const artwork=[]
   page.on('request',request=>{
     const path=new URL(request.url()).pathname
     if(path.startsWith('/help/'))artwork.push(path)
   })
   await page.goto(base)
   const image=page.locator('.guideHero picture img')
   assert.equal(await image.count(),1,'responsive help illustration at '+width)
   await image.evaluate(img=>img.decode())
   const selected=await image.evaluate(img=>new URL(img.currentSrc).pathname)
   assert.deepEqual(artwork,[selected],'one help illustration request at '+width)
   assert.equal(await image.getAttribute('alt'),'')
   if(width>=1920)assert.equal(selected,'/help/letter-3840.webp','4K-width export at '+width)
   if(width===360)assert.equal(selected,'/help/letter-phone-800.webp','small 2x phone download')

   // Project both faces and the benefits letter through the responsive image fit.
   const visible=await image.evaluate(img=>{
     const phone=img.currentSrc.includes('-phone-')
     const box=img.getBoundingClientRect()
     const [x,y]=getComputedStyle(img).objectPosition.split(' ').map(n=>parseFloat(n)/100)
     const scale=Math.min(box.width/img.naturalWidth,box.height/img.naturalHeight)
     const w=img.naturalWidth*scale,h=img.naturalHeight*scale
     const actions=document.querySelector('.entryLinks').getBoundingClientRect()
     const search=document.querySelector('.guideHero form').getBoundingClientRect()
     const landmarks=[[854,144],[1176,157],[930,359]]
     return landmarks.every(([u,v])=>{
       const left=box.x+(box.width-w)*x+w*(phone?(u-177)/1340:u/1536)
       const top=box.y+(box.height-h)*y+h*v/508
       return left>box.left && left<box.right && top>box.top && top<box.bottom &&
         (phone?top>actions.bottom:left>search.right)
     })
   })
   assert.ok(visible,'both faces and letter clear of the controls at '+width)
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
   if(width===360){
     assert.match(selected,/^\/help\/letter-phone-\d+\.webp$/)
     const fourth=await page.locator('.lifeEvents button[aria-expanded]').nth(3).boundingBox()
     assert.ok(fourth.y+fourth.height<=height,'keep four complete situations')
   }else{
     assert.match(selected,/^\/help\/letter-\d+\.webp$/)
   }
   await page.close()
 }
 const first=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:900}})
 const poster=first.waitForResponse(r=>r.url()===base+'terrain.webp')
 await first.goto(base)
 await first.locator('.atlas').scrollIntoViewIfNeeded()
 assert.equal((await poster).status(),200)
 assert.equal(await first.locator('.terrainPoster').isVisible(),true)
 assert.equal(await first.locator('.terrainPoster').evaluate(img=>img.naturalWidth>0),true)
 assert.doesNotMatch(await first.locator('.mapHint').innerText(),/drag/i)
 assert.equal(await first.locator('.destination').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(16, 46, 67)')
 const initial=await first.locator('.pin').evaluateAll(links=>links.map(a=>a.getBoundingClientRect().x))
 await first.screenshot({path:'output/playwright/terrain-before.png'})
 assert.deepEqual(await first.locator('.routeStops a').evaluateAll(links=>links.map(link=>link.pathname)),
   ['/tools/housing','/tools/auto','/tools/insurance','/tools/adaptive-sports'])
 await first.getByRole('link',{name:'Vehicles',exact:true}).click()
 assert.equal(new URL(first.url()).pathname,'/tools/auto')
 await first.close()
 const p=await browser.newPage({hasTouch:true,viewport:{width:390,height:900}})
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
   window.draws=0
   const proto=WebGL2RenderingContext.prototype
   for(const method of ['drawElements','drawArrays']){
     const original=proto[method]
     proto[method]=function(...args){window.draws++;return original.apply(this,args)}
   }
 })
 await p.goto(base,{waitUntil:'networkidle'})
 const ready=()=>p.locator('[data-renderer=webgl]').waitFor({timeout:10000})
 assert.ok((await p.locator('.atlas').boundingBox()).y>p.viewportSize().height+160)
 assert.equal(await p.locator('.atlas').getAttribute('data-renderer'),'poster')
 assert.equal(await p.evaluate(()=>window.draws),0,'no 3D work before approaching the map')
 await p.locator('.explore').scrollIntoViewIfNeeded()
 await ready()
 const hydrated=await p.locator('.pin').evaluateAll(links=>links.map(a=>a.getBoundingClientRect().x))
 assert.equal(initial.length,4)
 assert.ok(initial.every((x,i)=>Math.abs(x-hydrated[i])<2),'poster landmarks align with terrain')
 await p.screenshot({path:'output/playwright/terrain-after.png'})
 const draws=()=>p.evaluate(()=>window.draws)
 const idle=async()=>{
   const before=await draws()
   assert.ok(before>0)
   await p.waitForTimeout(350)
   assert.equal(await draws(),before,'no idle draws')
 }
 await p.waitForTimeout(350)
 await idle()
 const stop=name=>p.getByRole('button',{name,exact:true})
 const target=async slug=>assert.equal(await p.locator('.destination').getAttribute('href'),'/tools/'+slug)
 await stop('Housing').press('ArrowRight')
 await target('auto')
 await stop('Vehicles').press('End')
 await target('adaptive-sports')
 await stop('Sports').press('Home')
 await target('housing')
 const area=await p.locator('.atlas').boundingBox()
 const y=area.y+area.height/2
 await p.mouse.move(area.x+area.width*.8,y)
 await p.mouse.down()
 await p.mouse.move(area.x+area.width*.13,y,{steps:8})
 await p.mouse.up()
 await target('insurance')
 await p.waitForTimeout(1100)
 await idle()
 await p.emulateMedia({reducedMotion:'reduce'})
 await stop('Vehicles').tap()
 await target('auto')
 await idle()
 await p.evaluate(()=>{
   window.ext=document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context')
   window.ext.loseContext()
 })
 await p.locator('[data-renderer=svg] .backup').waitFor()
 await stop('Sports').tap()
 await target('adaptive-sports')
 await p.evaluate(()=>window.ext.restoreContext())
 await ready()
 await target('adaptive-sports')
 const slugs=['housing','auto','insurance','adaptive-sports','purchase','care','family','statement','review']
 const pins=p.locator('.pin')
 assert.deepEqual(await pins.evaluateAll(list=>list.map(a=>a.pathname)),slugs.slice(0,4).map(s=>'/tools/'+s))
 for(const width of [320,390,1440]){
   await p.setViewportSize({width,height:900})
   for(const name of ['Housing','Vehicles','Insurance','Sports']){
     await stop(name).click()
     await p.locator('.atlas').scrollIntoViewIfNeeded()
     await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))))
     assert.ok(await pins.evaluateAll(nodes=>nodes.every(a=>{
       const r=a.getBoundingClientRect()
       return document.elementFromPoint(r.x+22,r.y+22)===a
     })),width+' '+name)
   }
 }
 await pins.nth(2).tap()
 await target('insurance')
 assert.match(await p.locator('.destination').innerText(),/Transition care/i)
 await p.locator('.destination').tap()
 await p.waitForURL(base+'tools/insurance')
 await p.locator('[data-pick="T06"]').tap()
 await p.locator('[data-family="T06"] h2:focus').waitFor()
 await p.goto(base+'tools',{waitUntil:'networkidle'})
 assert.deepEqual(await p.locator('.tile').evaluateAll(list=>list.map(a=>a.pathname)),slugs.map(s=>'/tools/'+s))
 assert.equal(await p.locator('.miniature').evaluateAll(list=>new Set(list.map(e=>getComputedStyle(e).backgroundPosition)).size),9)
 await p.setViewportSize({width:360,height:800})
 assert.ok(await p.locator('.tile').nth(3).evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight))
 assert.ok(await p.locator('.directoryHead h1').evaluate(title=>
   title.getBoundingClientRect().bottom<=document.querySelector('.directoryHead picture').getBoundingClientRect().top+1
 ),'keep the phone heading above the bright sky')
 await p.locator('.miniature').nth(4).tap()
 await p.waitForURL(base+'tools/purchase')
 const fallback=await browser.newPage({viewport:{width:390,height:900}})
 fallback.on('pageerror',e=>errors.push(e.message))
 await fallback.addInitScript(()=>{
   const native=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(name,...args){
     if(name.startsWith('webgl'))return null
     return native.call(this,name,...args)
   }
 })
 await fallback.goto(base,{waitUntil:'networkidle'})
 await fallback.locator('.explore').scrollIntoViewIfNeeded()
 await fallback.getByRole('button',{name:'Next topic'}).click()
 await fallback.locator('[data-renderer=svg] .backup[data-stop="1"]').waitFor()
 await fallback.waitForTimeout(450)
 await fallback.screenshot({path:'output/playwright/fallback.png'})
 await fallback.locator('.destination').click()
 await fallback.waitForURL(base+'tools/auto')
 assert.deepEqual(errors,[])
 console.log('Keyboard, rapid changes, drag, touch, idle rendering, reduced motion, WebGL recovery and SVG navigation passed')
}finally{await browser.close()}
