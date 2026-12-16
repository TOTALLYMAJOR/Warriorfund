import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright'

const baseURL = 'http://127.0.0.1:' + (process.env.PORT || '3187')
const browser = await chromium.launch({channel:'chrome'})
try {
  const page = await browser.newPage({baseURL, viewport:{width:360,height:800}, reducedMotion:'reduce'})
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const requests = []
  page.on('request', r => requests.push([r.url(),r.postData()]))
  const byRole = (role,name) => page.getByRole(role,{name})
  const button = name => byRole('button',name)
  const result = byRole('region','Planning result')
  async function open(path) {
    const res = await page.goto(path,{waitUntil:'networkidle'})
    assert.equal(res.status(),200,path)
    assert.equal(new URL(page.url()).pathname,path)
    assert.equal(await page.locator('h1').count(),1)
    if(path.startsWith('/tools/')){
      assert.ok(await page.locator('.toolArt .miniature').isVisible())
      assert.ok(await page.locator('h1 em').isVisible())
      await page.locator('.inputs .jump').press('Enter')
      assert.ok(await page.locator('#result:focus').isVisible())
      await page.locator('.outcome .jump').press('Enter')
      assert.ok(await page.locator('#inputs:focus').isVisible())
      assert.equal(await page.evaluate(()=>document.querySelector('.planning').getAnimations({subtree:true}).length),0)
    }
    await checkWidth()
  }
  async function checkWidth() {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),page.url()+' overflows')
  }
  async function download(name) {
    const receipt = page.waitForEvent('download')
    await button(name).click()
    const file = await receipt
    assert.match(file.suggestedFilename(),/\.txt$/)
    return readFile(await file.path(),'utf8')
  }
  await open('/tools/purchase')
  assert.match(await result.innerText(),/\$22,000/)
  assert.match(await result.innerText(),/\$26,250/)
  assert.equal(await result.locator('.gapBar').count(),2)
  await byRole('checkbox',/Assistance is confirmed/).focus()
  await page.keyboard.press('Space')
  assert.equal(await result.locator('.gapBar').count(),0)
  const summary = await download('Download free summary')
  assert.match(summary,/\$4,250/)
  assert.match(summary,/unknown/)
  assert.doesNotMatch(summary,/22,000|26,250|18,000/)
  await button('Reset example').click()
  const aid = page.getByLabel('Confirmed assistance',{exact:true})
  await aid.fill('0')
  assert.match(await result.innerText(),/\$40,000/)
  await aid.fill('10.001')
  assert.equal(await button('Download free summary').count(),0)
  await aid.fill('12943.37')
  assert.match(await result.innerText(),/27,056\.63/)
  await checkWidth()
  await page.evaluate(() => {
    window.print = () => document.body.dataset.printed = 'true'
  })
  await button('Print').click()
  assert.equal(await page.locator('body').getAttribute('data-printed'),'true')
  await page.emulateMedia({media:'print'})
  assert.ok(await result.isVisible())
  await page.emulateMedia({media:'screen'})
  await page.reload({waitUntil:'networkidle'})
  assert.equal(await aid.inputValue(),'18000')
  assert.doesNotMatch(JSON.stringify(requests),/12943\.37|1294337|27,056\.63/)
  assert.doesNotMatch(await page.evaluate(() => JSON.stringify([localStorage,sessionStorage])),/12943\.37|1294337/)
  console.log('Purchase gaps, unknown, zero, malformed input, keyboard, free exit, print trigger, refresh and request canary passed')

  for (const slug of ['housing','auto','insurance','adaptive-sports','care','family']) {
    await open('/tools/'+slug)
    const select = page.locator('#topic')
    const initial = await result.innerText()
    await page.getByRole('checkbox').first().check()
    assert.equal(await page.locator('.track .filled').count(),1)
    await select.selectOption({index:1})
    assert.equal(await page.locator('.track .filled').count(),0)
    assert.notEqual(await result.innerText(),initial)
    if (slug==='adaptive-sports') {
      await select.selectOption({index:2})
      assert.match(await result.innerText(),/invitation alone/)
    }
    for(const input of await page.locator('input[type=checkbox]').all()) await input.check()
    assert.match(await result.innerText(),/checklist is complete/)
    assert.equal(await page.locator('.track .filled').count(),await page.getByRole('checkbox').count())
    const report = await download('Download free summary')
    assert.match(report,/Checked/)
    assert.match(report,/https:\/\/.*va\.gov\//)
    assert.match(report,/No eligibility decision/)
    await checkWidth()
    await button('Reset checklist').click()
    assert.equal(await result.innerText(),initial)
  }
  console.log('Six checklists, topic changes, source-linked summaries and resets passed')
  await open('/tools/statement')
  await page.getByLabel('Recorded savings',{exact:true}).fill('123.45')
  assert.match(await result.innerText(),/123\.45/)
  assert.equal(await result.locator('.figures dt svg').count(),4)
  const statement = await download('Download free summary')
  assert.match(statement,/\$123\.45/)
  assert.match(statement,/Unconfirmed/)
  assert.match(statement,/Service to arrange/)
  await open('/tools/review')
  await page.getByLabel('Personal review date').fill('')
  assert.equal(await result.locator('.dateSheet').count(),0)
  assert.equal(await button('Download free summary').count(),0)
  await page.getByLabel('Personal review date').fill('2028-02-29')
  await page.getByLabel('Topic to revisit').selectOption({index:1})
  const review = await download('Download free summary')
  assert.match(review,/February 29, 2028/)
  assert.match(review,/housing/)
  assert.match(review,/No alert/)
  await open('/resources')
  for (const topic of ['purchase','housing','adaptive-sports']) {
    await page.getByLabel('Choose a topic').selectOption(topic)
    const draft = await download('Download draft')
    assert.ok(draft.includes('/tools/'+topic+' • Private preview only'))
    assert.doesNotMatch(draft,/12943|123\.45|\$|utm_|orderId|2028|checkout|[?]ref=/)
    assert.equal(await byRole('link','Open the free tool').getAttribute('href'),'/tools/'+topic)
    await checkWidth()
  }
  assert.deepEqual(errors,[])
  console.log('Personal statement, leap day, draft exports and clean referrals passed')
} finally {
  await browser.close()
}
