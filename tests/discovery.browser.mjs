import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'

import {queries,expected} from './search-benchmark.mjs'
import {answers,catalog,guides} from '../lib/discovery.mjs'

const base='http://127.0.0.1:3187'
const canary='privatecanaryqzx'
const browser=await chromium.launch({channel:'chrome'})
const problems=[]
try {
  const p=await browser.newPage({viewport:{width:360,height:800},reducedMotion:'reduce'})
  p.setDefaultTimeout(6000)
  p.on('pageerror',error=>problems.push(error.message))
  p.on('request',req=>{
    const payload=[req.url(),req.postData(),JSON.stringify(req.headers())].join(' ').toLowerCase()
    if(!req.url().startsWith(base+'/') || payload.includes(canary)) problems.push('Unexpected request or leaked search')
  })
  const field=p.getByRole('search').getByLabel('Search benefits and tools')
  const submit=async query=>{
    const before=p.url()
    await field.fill(query)
    await field.press('Enter')
    await p.locator('#results:focus').waitFor()
    assert.equal(p.url(),before)
  }
  const noOverflow=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  const answer=async id=>{
    const result=p.locator(`[data-need="${id}"]`)
    await result.waitFor()
    await noOverflow()
    assert.equal(await result.locator('a[href^="https://"]').first().getAttribute('href'),catalog[answers[id].source][1])
    if(id==='respite') {
      const link=result.locator('a[href^="https://"]').first()
      await link.waitFor()
      const target=new URL(await link.getAttribute('href'))
      assert.match(target.hostname,/(^|\.)va\.gov$/)
      assert.match(target.pathname,/respite/i)
    }
  }
  const clear=async()=>{
    await p.getByRole('button',{name:'Clear filters'}).click()
    assert.equal(await field.inputValue(),'')
    assert.ok(await field.evaluate(el=>document.activeElement===el))
  }
  const axe=async()=>{
    await p.addScriptTag({path:createRequire(import.meta.url).resolve('axe-core/axe.min.js')})
    const violations=await p.evaluate(async()=>(await window.axe.run()).violations.map(v=>[v.id,v.nodes[0].target]))
    assert.deepEqual(violations,[])
  }
  for(const route of ['/','/tools']){
    const response=await p.goto(base+route,{waitUntil:'networkidle'})
    assert.equal(response.status(),200)
    for(const [i,term] of queries.entries()){
      await submit(term)
      const id=expected[i]
      if(answers[id]){
        await answer(id)
        assert.equal(await p.locator('.tile:visible').count(),0,term)
      } else {
        assert.equal(await p.locator('.tile').first().getAttribute('href'),'/tools/'+id,term)
        await noOverflow()
      }
    }
    for(const [term,id] of [
      ['my husband passed away and I need help with rent','rent'],
      ['I am a caregiver and got a bill from VA','bill'],
      ['I received an eviction notice','shelter'],['pay for a funeral','burialCosts'],
      ['I need emergency care','emergency'],
      ['I can’t keep myself safe','crisis'],['I don’t have anywhere to stay','shelter'],
      ['VA denied my health care treatment','treatment'],['respite','respite']
    ]){
      await submit(term)
      await answer(id)
      if(id==='crisis'||id==='shelter'){
        const phone=id==='crisis'?'988':'8774243838'
        await p.locator(`[data-need="${id}"] a[href="tel:${phone}"]`).waitFor()
      }
    }
    await axe()
    await submit(canary)
    assert.match(await p.locator('#results').innerText(),/no match/i)
    await p.locator('.recoverSearch a[href="https://www.va.gov/contact-us/"]').waitFor()
    assert.equal(await p.locator('[data-need]:visible').count(),0)
    assert.ok(await p.evaluate(token=>![localStorage,sessionStorage].some(store=>
      JSON.stringify(store).toLowerCase().includes(token)),canary))
    await clear()
    console.log(route,'Discovery queries, accessibility, privacy and recovery passed')
  }

  await p.getByRole('button',{name:'Housing',exact:true}).click()
  await submit('van')
  await p.getByRole('button',{name:'Search all topics'}).click()
  assert.equal(await field.inputValue(),'van')
  await p.waitForFunction(()=>document.querySelectorAll('.tile').length===2)
  assert.deepEqual(await p.locator('.tile').evaluateAll(links=>links.map(l=>l.pathname).sort()),
    ['/tools/auto','/tools/purchase'])
  await clear()

  const activate=async control=>{
    await control.waitFor()
    for(let i=0;i<35;i++){
      if(await control.evaluate(el=>document.activeElement===el)){
        await p.keyboard.press('Enter')
        return
      }
      await p.keyboard.press('Tab')
    }
    assert.fail('Unreachable by keyboard '+control)
  }
  const button=name=>p.getByRole('button',{name,exact:true})
  for(const [route,guide,id] of [['/tools','survivor','dic'],['/','family','respite']]){
    await p.goto(base+route,{waitUntil:'networkidle'})
    await field.focus()
    if(route==='/')assert.ok(await button('I received a denial').isVisible())
    await activate(button('Guide me'))
    await activate(p.locator(`[data-guide="${guide}"]`))
    await activate(p.locator(`[data-choice="${id}"]`))
    await answer(id)
    await axe()
    await activate(button('All topics'))
    assert.equal(await p.locator('[data-guide]:visible').count(),4)
    if(route==='/tools'){
      await activate(button('Close guide'))
      await button('Guide me').waitFor()
    } else {
      await submit('DIC')
      await answer('dic')
    }
    assert.equal(await p.locator('[data-guide]:visible').count(),0)
  }
  await p.goto(base+'/tools',{waitUntil:'networkidle'})
  for(const [key,group] of Object.entries(guides)){
    await button('Guide me').click()
    await p.locator('[data-guide='+key+']').click()
    for(const choice of group.choices){
      await p.locator('[data-choice='+choice.id+']').click()
      await answer(choice.id)
      await button('More options').click()
    }
    await button('Close guide').click()
  }
  for(const [slug,id] of [['review','contested'],['housing','shower'],['family','stipend']]){
    await p.goto(base+'/tools/'+slug,{waitUntil:'networkidle'})
    if(slug==='housing')await p.getByText('Check prior housing grant records').click()
    await p.locator('.guideShortcut').click()
    await p.locator('[data-choice='+id+']').click()
    await answer(id)
    assert.equal(await p.locator('.inputs').isVisible(),false)
    if(slug==='housing')assert.equal(await p.locator('#housing-guide').isVisible(),false)
    await p.emulateMedia({media:'print'})
    assert.ok(await p.locator('.nextAction').isVisible())
    assert.ok(await p.getByText(catalog[answers[id].source][1],{exact:true}).isVisible())
    await p.emulateMedia({media:'screen'})
    await button('Close guide').click()
    await p.locator('.inputs').waitFor()
  }
  console.log('49 terms on both entry pages, all guide actions, embedded entry and print checks passed')
  assert.deepEqual(problems,[])
  console.log('Filter recovery and keyboard guide journeys passed at 360px with reduced motion')
} finally {await browser.close()}
