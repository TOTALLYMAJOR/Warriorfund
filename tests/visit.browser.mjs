// Whole-visit regressions from the two independent reviews. Synthetic inputs only.
import assert from 'node:assert/strict'
import {readFile,mkdir} from 'node:fs/promises'
import {createRequire} from 'node:module'
import {chromium} from 'playwright'

const root='http://127.0.0.1:3187'
const path='output/playwright'
await mkdir(path,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
  const page=await browser.newPage({viewport:{width:360,height:800},reducedMotion:'reduce'})
  page.setDefaultTimeout(7000)
  page.setDefaultNavigationTimeout(30000)
  const problems=[]
  const token='visitcanaryZXH'
  page.on('pageerror',e=>problems.push(e.message))
  page.on('request',r=>{
    if([r.url(),r.postData(),JSON.stringify(r.headers())].join('').includes(token))problems.push('Private query in request')
  })
  const button=name=>page.getByRole('button',{name,exact:true})
  const field=page.getByRole('textbox',{name:'Search benefits and tools'})
  const result=id=>page.locator('[data-program="'+id+'"]')
  const plan=page.locator('.visitPlan')
  const detail=page.locator('.federalDetail')
  const check=async name=>{
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name)
    await page.screenshot({path:path+'/visit-'+name+'.png'})
    const issues=await page.evaluate(async()=>(await window.axe.run()).violations.map(v=>[v.id,v.nodes[0].target]))
    if(issues.length)problems.push([name,issues])
  }
  await page.goto(root,{waitUntil:'networkidle'})
  await page.addScriptTag({path:createRequire(import.meta.url).resolve('axe-core/axe.min.js')})
  for(const width of [360,1440]){
    await page.setViewportSize({width,height:width===360?800:900})
    for(const name of ['Find my benefits','Explore all benefits']){
      await button(name).press('Enter')
      const heading=page.locator('.federal h2:focus')
      await heading.waitFor()
      // Check before interacting. Playwright would scroll a hidden exit into view.
      for(const control of [button('Urgent help'),button('Close finder'),heading]){
        const box=await control.boundingBox()
        assert.ok(box.y>=0&&box.y+box.height<=page.viewportSize().height,
          name+' at '+width+' clipped '+await control.innerText())
      }
      await button('Close finder').press('Enter')
      await button(name).and(page.locator(':focus')).waitFor()
    }
  }
  for(const width of [320,390,940,1440]){
    await page.setViewportSize({width,height:840})
    assert.ok((await button('Urgent help').boundingBox()).y<100)
    await button('Urgent help').press('Enter')
    const dialog=page.getByRole('dialog')
    assert.deepEqual(await dialog.locator('a[href^="tel:"],a[href^="sms:"]').evaluateAll(links=>links.map(a=>a.getAttribute('href'))),
      ['tel:911','tel:988','sms:838255','tel:8774243838'])
    await check('help-'+width)
    await page.keyboard.press('Escape')
    assert.ok(await button('Urgent help').evaluate(el=>el===document.activeElement))
    await check('home-'+width)
  }
  const denial=button('I received a denial')
  // Check before a click or Tab can bring an offscreen answer into view.
  for(const [width,height] of [[1440,900],[360,800],[320,568]]){
    await page.setViewportSize({width,height})
    const visible=async control=>{
      const box=await control.boundingBox()
      assert.ok(box&&box.y>=0&&box.y+box.height<=height,
        width+' clipped '+(await control.innerText()).slice(0,40)+' '+JSON.stringify(box))
    }
    await page.evaluate(()=>window.scrollTo(0,0))
    assert.ok(await denial.isVisible(),'Life changes are available without opening a menu')
    await visible(denial)
    for(const [row,action,first] of [
      [denial,button('Review my decision letter'),button('Review my decision letter')],
      [button('I lost someone'),button('Guide me after a loss'),page.locator('[data-pick="P12"]')]
    ]){
      await row.evaluate(el=>el.scrollIntoView({block:'end'}))
      await row.press('Enter')
      await first.waitFor()
      await visible(row)
      await visible(first)
      assert.ok(await row.evaluate(el=>el===document.activeElement))
      await action.press('Enter')
      await button('Close guide').press('Enter')
      await action.and(page.locator(':focus')).waitFor()
      await visible(action)
      await row.press('Enter')
      assert.equal(await row.getAttribute('aria-expanded'),'false')
    }
  }
  await page.setViewportSize({width:360,height:800})
  await page.locator('.lifeEvents').scrollIntoViewIfNeeded()
  await check('events')
  for(const [label,id] of [['I lost someone','P12'],['I’m leaving service','I04'],['My health changed','M01'],
    ['A family member helps care for me','M57'],['My income dropped','P01'],['I care for a parent or child','C07'],['My disability rating went up','M22']]){
    await button(label).evaluate(el=>el.scrollIntoView({block:'end'}))
    await button(label).press('Enter')
    const pick=page.locator('[data-pick="'+id+'"]')
    await pick.waitFor()
    for(const el of [button(label),pick]){
      const box=await el.boundingBox()
      assert.ok(box.y>=0&&box.y+box.height<=page.viewportSize().height,label+' '+JSON.stringify(box))
    }
    assert.ok([2,3].includes(await page.locator('[data-pick]').count()))
  }
  const guideMe=button('Guide me')
  await guideMe.press('Enter')
  await button('Close guide').press('Enter')
  await guideMe.and(page.locator(':focus')).waitFor()
  const guidePosition=await guideMe.boundingBox()
  assert.ok(guidePosition.y>=0&&guidePosition.y+guidePosition.height<=page.viewportSize().height,'Guide me must return in view')
  await page.setViewportSize({width:390,height:844})
  await button('I received a denial').press('Enter')
  await button('Review my decision letter').click()
  await page.locator('[data-choice]').first().waitFor()
  await button('Close guide').click()
  await button('Benefits you might miss').click()
  await page.locator('[data-pick="P04"]').click()
  await page.locator('[data-family="P04"] h2:focus').waitFor()
  await button('Back to results').click()
  await button('Close suggestions').click()
  await button('Find my benefits').click()
  await button('Help me choose · 4 questions').click()
  for(const answer of ['Myself as a veteran or service member','I’ve left service','Someone helps care for me','Getting around']){
    await button(answer).press('Enter')
  }
  assert.equal(await page.locator('[data-pick]').count(),3)
  await check('shortlist')
  await page.locator('.quickCheck .moreFederal').click()
  assert.ok(await page.locator('[data-pick]').count()>3)
  await button('Show fewer ideas').click()
  await button('Back one question').click()
  await button('Not sure').click()
  await page.locator('[data-pick="M57"]').click()
  await page.locator('[data-family="M57"] h2:focus').waitFor()
  await button('Close finder').click()
  for(const [answers,id,route] of [
    [['I need benefits for a spouse or child','A spouse','Yes','Health coverage'],'M69','M69'],
    [['I lost someone','My spouse','I paid funeral costs','Monthly income'],'P12','P12']
  ]){
    await button('Find my benefits').click()
    await button('Help me choose · 4 questions').click()
    for(const answer of answers)await page.locator('.quickAnswers').getByRole('button',{name:answer,exact:true}).press('Enter')
    await page.locator('[data-pick="'+id+'"]').click()
    assert.equal(await detail.locator('.federalSelect select').inputValue(),route)
    assert.equal(await detail.locator('button[aria-pressed=true]').count(),0)
    await button('Close finder').click()
  }
  for(const [phrase,id] of [['I get out next month and don’t have work','W20'],['I have less money coming in','P01'],
    ['my disability means I need to change jobs','W01'],['my disability rating went up','M22'],['I can’t climb my stairs','H46'],['my income dropped','P01'],
    ['I need retraining because of my disability','W01'],['I am leaving the military without a job','W20'],
    ['My spouse needs health insurance','M69'],['I drive my dad to his VA appointments','M44'],['trouble getting up stairs','H46'],['help paying a caregiver','M66'],['covering medical travel','M44'],['my wife needs hospice','M60'],['my spouse has terminal cancer','M60'],
    ['I was diagnosed with cancer','M01'],['going to college','E01'],['military caregiver leave','C07'],
    ['protect time off work','C07'],['Stay in my home','H11']]){
    await field.fill(phrase)
    await field.press('Enter')
    await result(id).waitFor()
    assert.equal(await page.locator('[data-program]').first().getAttribute('data-program'),id,phrase)
  }
  await button('Clear search').click()
  await button('Find my benefits').click()
  await page.locator('[data-topic="caregiver"]').click()
  await page.locator('.matchFilters summary').click()
  await page.getByLabel(/Who needs help/).selectOption('caregiver')
  await page.locator('.visitPriorities').getByRole('button',{name:'Time off work'}).click()
  assert.equal(await page.locator('.outcomeChoices [data-program]').first().getAttribute('data-program'),'C07')
  await page.locator('.visitPriorities').scrollIntoViewIfNeeded()
  await check('priority')
  await result('M57').press('Enter')
  const boxes=detail.getByRole('checkbox')
  await boxes.first().check()
  await boxes.nth(1).check()
  await button('Add to my plan').click()
  assert.ok(await plan.getByRole('checkbox').first().isChecked())
  assert.match(await plan.innerText(),/1 of 1 done/)
  await plan.locator('.planPreparation button').click()
  assert.ok(await plan.getByRole('checkbox').nth(1).isChecked())
  await plan.getByRole('checkbox').first().uncheck()
  assert.equal(await boxes.first().isChecked(),false)
  await detail.locator('.connections').evaluate(el=>el.scrollIntoView({block:'center'}))
  await detail.locator('.connections summary').press('Enter')
  const related=detail.locator('[data-related]')
  assert.equal(await related.count(),3)
  await button('Next benefits').press('Enter')
  await detail.locator('[data-related]:focus').waitFor()
  assert.equal(await detail.locator('[data-related="M66"]').count(),0)
  await button('Previous benefits').press('Enter')
  await detail.locator('[data-related="M66"]:focus').waitFor()
  await check('related')
  await detail.locator('[data-related="M66"]').press('Enter')
  await page.locator('[data-family="M66"] h2:focus').waitFor()
  await detail.locator('.federalSources summary').click()
  assert.match(await detail.locator('.federalSources a').first().getAttribute('href'),/^https:\/\//)
  await detail.locator('.connections summary').press('Enter')
  await related.nth(1).press('Enter')
  await button('Back to previous program').click()
  await page.locator('[data-family="M66"] h2:focus').waitFor()
  await button('Back to previous program').click()
  await page.locator('[data-family="M57"] .stepPlan').waitFor()
  assert.ok(await boxes.nth(1).isChecked())
  await button('Back to results').click()
  await page.locator('[data-program="M57"]:focus').waitFor()
  await field.fill('burial')
  await field.press('Enter')
  await result('B01').click()
  await boxes.first().check()
  await button('Add to my plan').click()
  await page.setViewportSize({width:320,height:568})
  await button('View my plan (2)').click()
  await page.waitForFunction(()=>document.querySelector('#my-steps').getBoundingClientRect().top<48)
  assert.ok((await plan.getByRole('checkbox').first().boundingBox()).y<568)
  await check('mobile-plan')
  await page.setViewportSize({width:390,height:844})
  assert.match(await plan.innerText(),/1 of 2 done/)
  await field.fill(token)
  await field.press('Enter')
  await plan.evaluate(el=>el.scrollIntoView({block:'start'}))
  await check('plan')
  const promised=page.waitForEvent('download')
  await button('Download my plan').click()
  const file=await promised
  assert.equal(file.suggestedFilename(),'my-next-steps.txt')
  const body=await readFile(await file.path(),'utf8')
  assert.ok(!body.includes(token))
  assert.match(body,/M57/)
  assert.match(body,/B01/)
  assert.match(body,/\[x\] Prepare privately/)
  assert.ok(body.includes('https://'))
  assert.equal((body.match(/\[x\]/g)||[]).length,2)
  assert.ok(await page.evaluate(token=>![localStorage,sessionStorage].some(s=>JSON.stringify(s).includes(token)),token))
  await button('Clear search').click()
  // Clearing text retains an open finder. Close it to reach the home links.
  await button('Close finder').click()
  const link=page.getByRole('link',{name:'Explore free tools',exact:true})
  await link.press('Enter')
  await page.getByRole('dialog',{name:'Keep your plan open?'}).waitFor()
  await check('leave')
  await button('Review my plan first').click()
  await page.locator('#my-steps:focus').waitFor()
  await link.click()
  const popup=page.waitForEvent('popup')
  await page.getByRole('link',{name:'Open in a new tab'}).click()
  const tab=await popup
  await tab.waitForURL(root+'/tools')
  assert.equal(await tab.locator('.visitPlan').count(),0)
  await tab.close()
  assert.match(await plan.innerText(),/1 of 2 done/)
  await link.click()
  await page.getByRole('link',{name:'Leave and clear my plan'}).click()
  await page.waitForURL(root+'/tools')
  assert.equal(await page.locator('.visitPlan').count(),0)
  assert.deepEqual(problems,[])
  console.log('Urgent phones, events, priorities, sourced connections, preparation, download, navigation, privacy, keyboard and axe passed')
}finally{await browser.close()}
