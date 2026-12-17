import {chromium} from 'playwright'
import {createRequire} from 'node:module'
import {readFile,mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
  const p=await browser.newPage({viewport:{width:360,height:800},reducedMotion:'reduce'})
  p.setDefaultTimeout(6500)
  await p.clock.setFixedTime(new Date(2026,11,17,12))
  const leaks=[]
  p.on('request',r=>{if((r.url()+(r.postData()??'')).includes('6001.99'))leaks.push('salary')})
  await p.goto('http://127.0.0.1:'+(process.env.PORT||'3187')+'/',{waitUntil:'networkidle'})
  await mkdir('output/playwright',{recursive:true})
  await p.addScriptTag({path:createRequire(import.meta.url).resolve('axe-core/axe.min.js')})
  const field=p.getByRole('textbox',{name:'Search benefits and tools'})
  for(const [id,values,amount] of [
    ['E01',['yes','5000','30000'],'908.34'],
    ['E03',['short','1'],'1,582.50'],
    ['E04',['2'],'253.00'],
    ['E06',['1'],'1,281.00'],
    ['D15',['S','1'],'4,794.74'],
    ['T12',['brs','6000','4735'],'1,578.00'],
    ['B07',['other','1','yes','2100'],'1,002.00'],
    ['B09',['yes','0','yes','1250'],'1,032.00'],
    ['M44',['20','2','5'],'13.60'],
    ['T11',['legacy','6001.99','20'],'3,000.00']
  ]){
    await field.fill(id)
    await field.press('Enter')
    await p.locator('[data-program="'+id+'"]').first().click()
    if(id==='B07')await p.locator('.federalSelect select').selectOption('B08')
    const calc=p.locator('[data-monthly="'+id+'"]')
    await calc.locator('summary').press('Enter')
    for(const [i,v] of values.entries()){
      const control=calc.locator('input,select').nth(i)
      if(await control.evaluate(e=>e.tagName==='SELECT'))await control.selectOption(v)
      else await control.fill(v)
    }
    await calc.getByText('Estimated ',{exact:false}).waitFor()
    assert.ok((await calc.innerText()).includes(amount),await calc.innerText())
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    await calc.screenshot({path:'output/playwright/monthly-'+id+'.png'})
    assert.deepEqual(await p.evaluate(async()=> (await window.axe.run('[data-monthly]')).violations.map(v=>v.id)),[])
    console.log(id,amount)
    if(id==='M44'||id==='D15'){
      await p.locator('.federalSelect select').selectOption(id==='M44'?'M48':'D19')
      await calc.waitFor({state:'detached'})
    }else if(id!=='T11'){
      await calc.getByText('Clear estimate').click()
      assert.ok(!(await calc.innerText()).includes(amount))
    }
  }
  await p.getByRole('button',{name:'Add to my plan',exact:true}).click()
  await p.getByRole('button',{name:'View my plan (1)',exact:true}).first().click()
  const file=p.waitForEvent('download')
  await p.getByRole('button',{name:'Download my plan'}).click()
  const report=await readFile(await (await file).path(),'utf8')
  assert.match(report,/High-36/)
  assert.doesNotMatch(report,/6001.99|6,001.99|3,000.00/)
  assert.ok(!(await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))).includes('6001.99'))
  assert.deepEqual(leaks,[])
}finally{await browser.close()}
