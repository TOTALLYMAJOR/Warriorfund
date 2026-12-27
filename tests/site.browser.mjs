import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdir} from 'node:fs/promises'
const base='http://127.0.0.1:3187'
const browser=await chromium.launch({channel:'chrome'})
const path='output/playwright'
await mkdir(path,{recursive:true})
const problems=[], links=new Set(), reports=[]
const urls=['/','/tools',...['housing','auto','purchase','insurance','adaptive-sports','family','care','review','statement'].map(s=>'/tools/'+s),'/privacy','/software','/software/claims','/software/property','/software/medical','/software/household','/software/grants','/software/legal','/resources','/support','/checkout']
try{
 const p=await browser.newPage({reducedMotion:'reduce'})
 p.on('pageerror',e=>problems.push(e.message))
 p.on('request',r=>{if(!r.url().startsWith(base+'/')||[r.url(),r.postData()].join().includes('privateCANARY'))problems.push('unexpected network')})
 const field=p.getByRole('searchbox').or(p.getByRole('textbox',{name:'Search benefits and tools'}))
 const open=async route=>{
   const res=await p.goto(base+route)
   assert.equal(res.status(),200,route)
   assert.match(res.headers()['x-robots-tag'],/noindex/)
   assert.equal(await p.locator('h1').count(),1)
   await p.waitForLoadState('networkidle')
 }
 // A page can fit the viewport even if one action has collapsed to a column of letters.
 for(const route of ['/','/tools']){
   await open(route)
   for(const width of [320,360,390,760,768,900,960,961,1024,1440]){
     await p.setViewportSize({width,height:800})
     await p.evaluate(()=>document.fonts.ready)
     const label=route+' at '+width
     const fits=await field.evaluate(input=>{
       const style=getComputedStyle(input)
       const context=document.createElement('canvas').getContext('2d')
       context.font=style.font
       return context.measureText(input.placeholder).width<=input.clientWidth-parseFloat(style.paddingInlineStart)-parseFloat(style.paddingInlineEnd)
     })
     assert.ok(fits,label+' search example')
     if(route==='/'){
       const actions=p.locator('.entryLinks button,.moreOptions button,.moreOptions a')
       assert.equal(await actions.count(),4)
       assert.ok(await actions.evaluateAll(items=>items.every(el=>{
         const box=el.getBoundingClientRect()
         const column=el.closest('.intro,.moreOptions').getBoundingClientRect()
         const range=document.createRange()
         range.selectNodeContents([...el.childNodes].find(n=>n.nodeType===Node.TEXT_NODE))
         return box.height>=44 && box.left>=column.left-1 && box.right<=column.right+1 &&
           el.scrollWidth<=el.clientWidth+1 && range.getClientRects().length<=2
       })),label+' readable home actions')
       const situations=p.locator('.lifeEvents button[aria-expanded]')
       assert.equal(await situations.count(),8)
       assert.ok(await situations.nth(2).evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight),label+' three situations on first screen')
       assert.ok((await p.locator('.atlas').boundingBox()).y>(await situations.last().boundingBox()).y)
     }
   }
   const example=(await field.getAttribute('placeholder')).match(/“(.+)”/)?.[1]
   assert.ok(example,route+' has a search example')
   await field.fill(example)
   await field.press('Enter')
   if(route==='/')await p.getByRole('heading',{name:'Help staying in your home'}).waitFor()
   else assert.deepEqual(await p.locator('.tile').evaluateAll(links=>links.map(link=>link.pathname)),['/tools/auto','/tools/purchase'])
 }
 await open('/')
 await p.keyboard.press('Tab')
 assert.equal(await p.evaluate(()=>document.activeElement.textContent),'Skip to content')
 await p.keyboard.press('Enter')
 await p.keyboard.press('Tab')
 assert.equal(await field.evaluate(e=>e===document.activeElement),true)
 await field.press('Tab')
 await p.getByRole('button',{name:'Search',exact:true}).press('Tab')
 for(const name of ['Find my benefits','Explore all benefits']){
   assert.equal(await p.locator(':focus').innerText(),name)
   await p.keyboard.press('Tab')
 }
 for(const el of await p.locator('.lifeEvents button[aria-expanded],.chooseGuide').all()){
   assert.ok(await el.evaluate(node=>node===document.activeElement))
   await p.keyboard.press('Tab')
 }
 assert.equal(await p.locator(':focus').innerText(),'Benefits you might miss')
 await p.keyboard.press('Enter')
 await p.locator('#hidden-ideas:focus').waitFor()
 await p.getByRole('button',{name:'Close suggestions'}).press('Enter')
 assert.equal(await p.locator(':focus').innerText(),'Benefits you might miss')
 await p.keyboard.press('Tab')
 assert.equal(await p.locator(':focus').getAttribute('href'),'/tools')
 for(const [q,n] of [['van',2],['wheelchair',4],['wheelchair van',2],['rugby',1],['privateCANARY',9]]){
   await field.fill(q)
   await p.waitForFunction(n=>document.querySelectorAll('.tile').length===n,n)
   assert.equal(p.url(),base+'/#content')
 }
 await field.press('Enter')
 await p.locator('#results:focus').waitFor()
 await p.getByText('Clear filters').click()
 assert.equal(await field.inputValue(),'')
 await p.setViewportSize({width:390,height:844})
 const checkMap=async()=>{
   await p.locator('.explore').scrollIntoViewIfNeeded()
   assert.ok(await p.locator('.explore').evaluate(el=>{
     const box=el.getBoundingClientRect()
     return box.top>=0&&box.bottom<=innerHeight
   }),'map and all four topics fit together at '+p.viewportSize().width)
 }
 await checkMap()
 const pickerY=await p.locator('.routePicker').evaluate(el=>el.getBoundingClientRect().y)
 for(const topic of ['Insurance','Vehicles','Sports','Housing']){
   await p.getByRole('button',{name:topic,exact:true}).click()
   // Wrapped line boxes and 2lh differ by a fraction of a CSS pixel in Chromium.
   const y=await p.locator('.routePicker').evaluate(el=>el.getBoundingClientRect().y)
   assert.ok(Math.abs(y-pickerY)<0.5,topic+' moved controls by '+(y-pickerY)+' CSS px')
 }
 assert.equal(await p.locator('.moreOptions a').count(),1)
 assert.equal(await p.locator('.moreOptions a').getAttribute('href'),'/tools')
 assert.equal(await p.locator('header a[href="/software"],main a[href^="/software"]').count(),0)
 assert.equal(await p.locator('footer a[href="/software"]').count(),1)
 assert.equal(await p.locator('.lifeEvents:visible').count(),1)
 for(const width of [320,360,390]){
   await p.setViewportSize({width,height:844})
   await checkMap()
   const atlas=await p.locator('.atlas').boundingBox()
   assert.ok(Math.abs(atlas.x+atlas.width/2-width/2)<1)
   assert.ok(await p.locator('.routePicker>button').evaluateAll(buttons=>buttons.every(b=>b.offsetWidth>=44)))
   assert.ok(await p.locator('.routeStops button').evaluateAll(buttons=>buttons.every(b=>{
     const label=document.createRange()
     label.selectNodeContents(b.lastChild)
     return label.getClientRects().length===1 && parseFloat(getComputedStyle(b).fontSize)>=12
   })),'legible single-line topic names')
 }
 await p.setViewportSize({width:360,height:800})
 for(const width of [768,900]){
   await p.setViewportSize({width,height:1024})
   await checkMap()
 }
 await open('/tools/statement')
 for(const width of [320,390,768]){
   await p.setViewportSize({width,height:800})
   const title=await p.locator('h1').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))
   assert.ok(await p.locator('.planning h2').evaluateAll((els,title)=>els.every(el=>parseFloat(getComputedStyle(el).fontSize)<title),title))
   for(const target of ['.toolIntro a','.outcome .jump']){
     assert.ok((await p.locator(target).first().boundingBox()).height>=44,target)
   }
   await p.getByLabel('Recorded savings').fill('999999.99')
   await p.getByLabel('Estimated equipment cost').fill('1000000')
   const edges=await p.locator('.figures dd').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().right))
   assert.equal(edges.length,4)
   assert.ok(Math.max(...edges)-Math.min(...edges)<1,'consistent amounts and statuses')
 }
 await p.setViewportSize({width:390,height:844})
 const cost=p.getByLabel('Estimated equipment cost')
 await cost.fill('')
 await p.locator('.inputs .jump').click()
 assert.ok(await cost.evaluate(e=>e===document.activeElement),'focus the invalid amount')
 await open('/')
 await p.setViewportSize({width:360,height:800})
 const menu=p.getByRole('button',{name:'Menu'})
 await menu.click()
 await p.keyboard.press('Escape')
 assert.equal(await menu.getAttribute('aria-expanded'),'false')
 await menu.click()
 await p.locator('#nav .privacy').press('Tab')
 assert.equal(await menu.getAttribute('aria-expanded'),'false')
 assert.equal(await field.evaluate(e=>e===document.activeElement),true)
 await open('/tools')
 await p.setViewportSize({width:320,height:568})
 const filters=await p.locator('.filters button').evaluateAll(els=>els.map(el=>[el.offsetTop,el.offsetHeight]))
 assert.equal(new Set(filters.map(([y])=>y)).size,2)
 assert.ok(filters.every(([,height])=>height>=44))
 await p.getByRole('button',{name:'Vehicles'}).click()
 assert.equal(await p.locator('.tile').count(),2)
 await p.getByRole('button',{name:'All',exact:true}).click()
 for(const route of urls){
   await open(route)
   if(route==='/software' || route.startsWith('/software/') || ['/privacy','/support','/checkout','/resources'].includes(route)){
     const scenes=await p.locator('.miniature').evaluateAll(els=>els.map(el=>getComputedStyle(el).viewTransitionName))
     assert.equal(new Set(scenes).size,route==='/software'?6:1,route)
     assert.ok(!scenes.includes('none'),route)
     if(route.startsWith('/software/')){
       await p.setViewportSize({width:360,height:800})
       if(route==='/software/household'){
         await p.getByLabel('Responsible adult').selectOption('Jordan')
         await p.getByText('Jordan takes Maple to the clinic on Dec 15 at 10 a.m.').waitFor()
       }
       await p.getByRole('button',{name:'View result',exact:true}).click()
       await p.locator('#sample-result:focus').waitFor()
       await p.getByRole('button',{name:'Back to inputs'}).click()
       await p.locator('#sample-inputs:focus').waitFor()
     }
   }
   for(const href of await p.locator('a[href^="/"]').evaluateAll(els=>els.map(e=>e.pathname))) links.add(href)
   const slug=route==='/'?'home':route.split('/').pop()
   for(const width of [320,360,768,1440]){
     await p.setViewportSize({width,height:width===1440?960:820})
     const wide=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)
     if(wide>1)problems.push([route,width,wide])
     if(route.startsWith('/tools/')){
       if(route==='/tools/housing')await p.getByText('Check prior housing grant records').evaluate(el=>{el.parentElement.open=true})
       const stacked=await p.locator('.planning .split').evaluate(el=>el.children[1].getBoundingClientRect().top>=el.children[0].getBoundingClientRect().bottom)
       assert.equal(await p.locator('.inputs .jump').isVisible(),stacked,route+' jump visibility at '+width)
       if(route==='/tools/purchase'&&width===360){
         const fields=await p.locator('.amountFields input').evaluateAll(list=>list.map(el=>el.getBoundingClientRect().top))
         assert.equal(fields[0],fields[1])
       }
     }
     if(width!==320)await p.screenshot({path:path+'/'+slug+width+'.png',fullPage:true})
   }
   await p.addScriptTag({content: (await import('node:fs')).readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'),'utf8')})
   const data=await p.evaluate(async()=>(await window.axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target.join()).slice(0,3)]))
   if(data.length)problems.push([route,data])
   reports.push(route)
   console.log(route,JSON.stringify(data))
 }
 for(const link of links) if(!urls.includes(link))problems.push('unrecognized route '+link)
 await open('/tools/purchase')
 await p.getByRole('checkbox').uncheck()
 await p.screenshot({path:path+'/unknown.png',fullPage:true})
 await p.getByLabel('Quote A',{exact:true}).fill('-2')
 await p.screenshot({path:path+'/invalid.png',fullPage:true})
 await p.getByRole('button',{name:'Reset example'}).click()
 const pdf=await p.pdf({path:path+'/purchase.pdf',format:'Letter'})
 assert.ok(pdf.length>1000)
 const tree=await p.locator('main').ariaSnapshot()
 assert.match(tree,/checkbox.*confirmed.*checked/)
 assert.match(tree,/22,000/)
 for(const route of ['/owner','/api/owner'])assert.ok([401,403].includes((await p.request.get(base+route)).status()))
 console.log('screens',reports.length,'internal links',links.size)
 assert.deepEqual(problems,[])
} finally{await browser.close()}
