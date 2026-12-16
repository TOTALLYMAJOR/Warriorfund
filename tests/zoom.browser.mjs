import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:1440,height:980},reducedMotion:'reduce'})
 await p.route('**/api/metrics',route=>route.abort())
 for (const route of ['/','/tools','/tools/purchase','/resources','/software/claims','/support']){
   await p.goto('http://127.0.0.1:3187'+route,{waitUntil:'networkidle'})
   await p.evaluate(()=>document.documentElement.style.zoom='200%')
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),route+' overflows at 200% CSS zoom')
   if(route==='/'){
     assert.ok(await p.getByRole('button',{name:'Menu'}).isVisible())
     assert.ok(await p.locator('h1').evaluate(el=>el.clientHeight<parseFloat(getComputedStyle(el).fontSize)*3))
     await p.screenshot({path:'output/playwright/homeZoom.png'})
   }
   if(route==='/tools/purchase'){
     await p.getByRole('checkbox').uncheck()
     const summary=await p.locator('main').ariaSnapshot()
     assert.ok(summary.includes('4,250')&&!summary.includes('22,000'))
     await p.screenshot({path:'output/playwright/zoom.png'})
   }
 }
 console.log('PASS 200% CSS zoom, six paths, metrics offline and accessible uncertainty state')
}finally{await browser.close()}
