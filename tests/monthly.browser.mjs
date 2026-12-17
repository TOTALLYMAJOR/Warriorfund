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
  p.on('request',r=>{if((r.url()+(r.postData()??'')).includes('40701'))leaks.push('salary')})
  await p.goto('http://127.0.0.1:'+(process.env.PORT||'3187')+'/',{waitUntil:'networkidle'})
  await mkdir('output/playwright',{recursive:true})
  await p.addScriptTag({path:createRequire(import.meta.url).resolve('axe-core/axe.min.js')})
  const field=p.getByRole('textbox',{name:'Search benefits and tools'})
  for(const [id,values,amount] of [
    ['D01',['10','7'],'4,474.47'],['P01',['0','0','6000'],'1,005.00'],
    ['P02',['0','0','6000'],'510.00'],['P12',['yes','yes','2'],'2,570.52'],['M66',['1','CHI'],'2,119.84']
  ]){
    await field.fill(id)
    await field.press('Enter')
    await p.locator('[data-program="'+id+'"]').first().click()
    const calc=p.locator('[data-monthly="'+id+'"]')
    await calc.locator('summary').press('Enter')
    for(const [i,v] of values.entries()){
      const control=calc.locator('input,select').nth(i)
      if(await control.evaluate(e=>e.tagName==='SELECT'))await control.selectOption(v)
      else await control.fill(v)
    }
    await calc.getByText('Estimated monthly amount',{exact:false}).waitFor()
    assert.ok((await calc.innerText()).includes(amount),await calc.innerText())
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
    await calc.screenshot({path:'output/playwright/monthly-'+id+'.png'})
    assert.deepEqual(await p.evaluate(async()=> (await window.axe.run('[data-monthly]')).violations.map(v=>v.id)),[])
    console.log(id,amount)
    if(id==='P12'||id==='P02'){
      await p.locator('.federalSelect select').selectOption(id==='P02'?'P03':'P15')
      await calc.waitFor({state:'detached'})
      assert.doesNotMatch(await p.locator('[data-family]').innerText(),/1,760\.53|12,121/)
    }else if(id!=='M66'){
      await calc.getByText('Clear estimate').click()
      assert.ok(!(await calc.innerText()).includes(amount))
    }
  }
  await p.getByRole('button',{name:'Add to my plan',exact:true}).click()
  await p.getByRole('button',{name:'View my plan (1)',exact:true}).first().click()
  const file=p.waitForEvent('download')
  await p.getByRole('button',{name:'Download my plan'}).click()
  const report=await readFile(await (await file).path(),'utf8')
  assert.match(report,/62.5%/)
  assert.doesNotMatch(report,/40701|40,701|2,119.84|Chicago/)
  assert.ok(!(await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))).includes('40701'))
  assert.deepEqual(leaks,[])
}finally{await browser.close()}
