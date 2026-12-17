import {chromium} from 'playwright'
import {mkdir,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
  const p=await b.newPage({viewport:{width:360,height:800},reducedMotion:'reduce'})
  p.setDefaultTimeout(7000)
  await p.clock.setFixedTime(new Date(2026,11,17,12))
  await mkdir('output/playwright',{recursive:true})
  await p.goto('http://127.0.0.1:'+(process.env.PORT||'3187')+'/',{waitUntil:'networkidle'})
  const field=p.getByRole('textbox',{name:'Search benefits and tools'})
  for (const [id,match] of [['I10','40,000'],['M44','41.5'],['E01','30,908'],['M66','stipend varies'],['H41','133,042']]){
   await field.fill(id)
   await field.press('Enter')
   const card=p.locator('[data-program="'+id+'"]')
   await card.getByText(match,{exact:false}).first().waitFor()
   assert.ok((await card.innerText()).includes(match),id+' '+await card.innerText())
   await card.click()
   const detail=p.locator('[data-family="'+id+'"]')
   await detail.locator('h2:focus').waitFor()
   await detail.getByText(match,{exact:false}).first().waitFor()
   assert.ok((await detail.innerText()).includes(match))
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
   console.log(id,match)
  }
  await p.screenshot({path:'output/playwright/financial-detail.png'})
  await p.getByRole('button',{name:'Add to my plan',exact:true}).click()
  await p.getByRole('button',{name:'View my plan (1)',exact:true}).first().click()
  const download=p.waitForEvent('download')
  await p.getByRole('button',{name:'Download my plan'}).click()
  const report=await readFile(await (await download).path(),'utf8')
  assert.match(report,/Published program figure.*133,042/)
  assert.doesNotMatch(report,/your estimate/i)
  console.log('Plan contains public figure and no estimate')
} finally{await b.close()}
