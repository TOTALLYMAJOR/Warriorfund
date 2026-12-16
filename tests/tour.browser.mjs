// Run against a local production build with node tests/tour.browser.mjs [port].
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { chromium } from 'playwright'

const baseURL = 'http://127.0.0.1:' + Number(process.argv[2] || 3187)
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ baseURL, reducedMotion: 'reduce' })
const errors = []
const received = []
page.on('pageerror', err => errors.push(err.message))
page.on('request', r => received.push(r.url() + (r.postData() || '')))
page.setDefaultTimeout(8000)
const main = page.getByRole('main')
const click = name => main.getByRole('button', { name, exact: true }).click()
const check = label => main.getByLabel(label).check()
const match = async text => assert.match(await main.innerText(), text)
async function download() {
  const file = page.waitForEvent('download')
  await click('Download report')
  return readFile(await (await file).path(), 'utf8')
}
async function visit(route) {
  const response = await page.goto(route, {waitUntil:'networkidle'})
  assert.equal(response.status(), 200, route)
  assert.equal(await main.getByRole('heading', {level: 1}).count(), 1, route)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route + ' overflow')
}

try {
  const routes = ['/privacy','/software','/software/claims','/software/medical','/software/property','/software/household']
  for (const width of [1440, 768, 360]) {
    await page.setViewportSize({ width, height: 800 })
    for (const route of routes) {
      await visit(route)
      if (width === 360) {
        await page.addScriptTag({path: createRequire(import.meta.url).resolve('axe-core/axe.min.js')})
        const issues = await page.evaluate(async () => (await window.axe.run('main')).violations.map(v => [v.id, v.nodes[0].target]))
        if (issues.length) errors.push([route, issues])
      }
    }
    console.log(width + ' px, six routes')
  }
  await main.getByLabel('Responsible adult').selectOption('Jordan')
  assert.equal(await main.getByText(/Maple’s visit/).count(), 1)
  assert.match(await download(), /Maple’s visit at 10 a.m. · Jordan/)
  await visit('/software/property')
  await match(/Receipt missing/)
  await check('Link sample chair receipt')
  assert.match(await download(), /Receipt linked[\s\S]+\$765.00/)
  await visit('/software/medical')
  await match(/\$120.00/)
  await main.getByLabel(/Same service/).uncheck()
  await match(/Comparison on hold/)
  await check(/Same service/)
  await main.getByLabel(/Already paid/).fill('')
  await match(/Comparison on hold/)
  await main.getByLabel(/Already paid/).fill('304.78')
  assert.match(await download(), /possible credit/)
  await visit('/software/claims')
  await check('Link sample invoice')
  await check('Delivery receipt available')
  await match(/Request a written reply/)
  await click('Create task')
  await click('Edit follow-up date')
  const date = main.getByLabel('Follow-up date', { exact: true })
  assert.ok(await date.evaluate(el => document.activeElement === el))
  await date.fill('2027-01-02')
  await click('Update task')
  const report = await download()
  assert.equal(report.match(/One reminder/g)?.length, 1)
  assert.match(report, /Jan 2, 2027[\s\S]+Dec 30, 2026/)
  assert.doesNotMatch(report, /Dec 31, 2026/)
  await page.emulateMedia({ media: 'print' })
  assert.equal(await date.isVisible(), false)
  await match(/Jan 2, 2027/)
  assert.equal((await page.pdf()).subarray(0,4).toString(), '%PDF')
  await page.emulateMedia({ media: 'screen' })
  await visit('/software')
  await main.locator('summary').focus()
  await page.keyboard.press('Enter')
  await main.getByLabel('Claims', {exact: true}).uncheck()
  const claimLink = main.locator('a[href="/software/claims"]')
  assert.equal(await claimLink.count(), 0)
  await main.getByRole('link', { name: 'Try test checkout' }).click()
  await click('Review test order')
  await click('Cancel')
  await click('Return to my example')
  await page.waitForURL('**/software')
  await main.getByRole('button', { name: 'Restore all categories' }).waitFor()
  assert.equal(await claimLink.count(), 0)
  await click('Restore all categories')
  assert.equal(await claimLink.count(), 1)
  await visit('/privacy')
  await click('Simulate device loss')
  await match(/only copy was on the lost computer/)
  await check(/Include a separate offline backup/)
  await match(/Recover the last backup/)
  assert.ok(!received.some(data => data.includes('304.78') || data.includes('2027-01-02')), 'input transmitted')
  assert.deepEqual(errors, [])
  console.log('Tour examples, checkout return, privacy, downloads, print PDF, keyboard controls and axe checks passed.')
} finally {
  await browser.close()
}
