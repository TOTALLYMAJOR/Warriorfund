import assert from 'node:assert/strict'

// Reuse the certificate-pinned LAN browser in outcomes.browser.mjs --lan.
export async function checkReadOnly(page,root){
  const writes=[]
  page.on('request',request=>{
    if(!['GET','HEAD'].includes(request.method()))writes.push(new URL(request.url()).pathname)
  })
  await page.setViewportSize({width:320,height:740})
  for(const route of ['/checkout','/support','/privacy']){
    const prefetched=[]
    const track=request=>{
      if(['/software','/tools'].includes(new URL(request.url()).pathname))prefetched.push(request.method())
    }
    page.on('request',track)
    const response=await page.goto(root+route,{waitUntil:'networkidle'})
    page.off('request',track)
    assert.deepEqual(prefetched,[],route+' should wait until the visitor chooses a destination')
    assert.equal(response.status(),200)
    const main=page.getByRole('main')
    assert.match(await main.innerText(),/read-only/i)
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('wf-tab')),null)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    if(route==='/privacy'){
      assert.match(await main.innerText(),/usage counters and test orders are off/i)
      assert.doesNotMatch(await main.innerText(),/random tab identifier/i)
    } else {
      assert.equal(await main.locator('button,input').count(),0)
      const tools=main.getByRole('link',{name:'Explore free tools'})
      await tools.focus()
      await page.keyboard.press('Enter')
      await page.waitForURL(root+'/tools')
      await page.locator('main h1').first().waitFor()
    }
  }
  assert.deepEqual(writes,[])
  console.log('Read-only LAN checkout, support, privacy and keyboard alternatives passed')
}
