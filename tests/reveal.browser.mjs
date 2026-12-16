import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const base='http://127.0.0.1:3187/'
const errors=[]
try {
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
 await ready()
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
 await fallback.getByRole('button',{name:'Next topic'}).click()
 await fallback.locator('[data-renderer=svg] .backup[data-stop="1"]').waitFor()
 await fallback.waitForTimeout(450)
 await fallback.screenshot({path:'output/playwright/fallback.png'})
 await fallback.locator('.destination').click()
 await fallback.waitForURL(base+'tools/auto')
 assert.deepEqual(errors,[])
 console.log('Keyboard, rapid changes, drag, touch, idle rendering, reduced motion, WebGL recovery and SVG navigation passed')
}finally{await browser.close()}
