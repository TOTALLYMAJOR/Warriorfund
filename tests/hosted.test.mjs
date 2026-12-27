import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash, randomBytes} from 'node:crypto'
import {NextRequest} from 'next/server.js'
import {proxy} from '../proxy.ts'

test('private review requires explicit mode, HTTPS, correct host and authentication',()=>{
  const host='warriorfund.mbmapps.com'
  const auth='Basic '+randomBytes(24).toString('base64')
  const check=(path='/',authorization=auth,overrides={},method='GET')=>proxy(new NextRequest('https://'+host+path,{
    method,headers:{host,authorization,'x-forwarded-proto':'https',...overrides}
  }))
  process.env.VERCEL='1'
  delete process.env.WF_SITE_HOST
  delete process.env.WF_PUBLIC_BETA
  delete process.env.WF_PREVIEW_DIGEST
  assert.equal(check().status,403)
  process.env.WF_HOSTED='1'
  process.env.CHECKOUT_MODE='disabled'
  assert.equal(check().status,403)
  process.env.WF_PREVIEW_DIGEST=createHash('sha256').update(auth).digest('hex')
  assert.equal(check('/',auth,{host:'localhost'}).status,403)
  assert.equal(check('/',auth,{'x-forwarded-proto':'http'}).status,403)
  assert.equal(check('/',auth,{origin:'https://elsewhere.invalid'}).status,403)
  for(const path of ['/','/tools/statement','/records.webp','/_next/static/test.js']){
    assert.equal(check(path,'').status,401)
    assert.equal(check(path,'wrong').status,401)
    const ok=check(path)
    assert.equal(ok.status,200)
    assert.match(ok.headers.get('cache-control'),/no-store/)
    assert.match(ok.headers.get('x-robots-tag'),/noindex/)
    assert.equal(ok.headers.has('x-middleware-request-authorization'),false)
  }
  for(const path of ['/owner','/api/metrics','/api/orders','/api/owner']) assert.equal(check(path).status,404)
  assert.equal(check('/',auth,{},'POST').status,404)
  const newHost='financialcopilot.mbmapps.com'
  assert.equal(check('/',auth,{host:newHost}).status,403)
  process.env.WF_SITE_HOST=newHost
  assert.equal(check('/',auth).status,403)
  assert.equal(check('/',auth,{host:newHost}).status,200)
  assert.equal(check('/','',{host:newHost}).status,401)
  assert.equal(check('/',auth,{host:newHost,origin:'https://'+host}).status,403)
  assert.equal(check('/',auth,{host:newHost,'x-forwarded-proto':'http'}).status,403)
  assert.equal(check('/owner',auth,{host:newHost}).status,404)
  assert.equal(check('/api/metrics',auth,{host:newHost},'POST').status,404)
  process.env.WF_SITE_HOST='elsewhere.invalid'
  assert.equal(check('/',auth,{host:'elsewhere.invalid'}).status,403)
  delete process.env.WF_SITE_HOST
  process.env.CHECKOUT_MODE='live'
  assert.equal(check().status,403)
})

test('only the approved read-only beta can be opened without a login',()=>{
  const host='financialcopilot.mbmapps.com'
  const request=(path='/',method='GET',headers={})=>proxy(new NextRequest('https://'+host+path,{
    method,headers:{host,'x-forwarded-proto':'https',...headers}
  }))
  Object.assign(process.env,{VERCEL:'1',WF_HOSTED:'1',CHECKOUT_MODE:'disabled',WF_SITE_HOST:host})
  delete process.env.WF_PREVIEW_DIGEST
  delete process.env.WF_PUBLIC_BETA
  assert.equal(request().status,403)
  process.env.WF_PUBLIC_BETA='1'
  for(const path of ['/','/tools','/tools/housing','/software','/privacy','/resources']){
    const page=request(path)
    assert.equal(page.status,200)
    assert.match(page.headers.get('x-robots-tag'),/noindex/)
    assert.match(page.headers.get('cache-control'),/no-store/)
  }
  assert.equal(request('/','HEAD').status,200)
  for(const path of ['/api/owner','/api/orders','/api/metrics','/owner','/support','/checkout'])
    assert.equal(request(path).status,404)
  assert.equal(request('/','POST').status,404)
  assert.equal(request('/','GET',{origin:'https://elsewhere.invalid'}).status,403)
  assert.equal(request('/','GET',{'x-forwarded-proto':'http'}).status,403)
  assert.equal(request('/','GET',{host:'warriorfund.mbmapps.com'}).status,403)
  process.env.WF_PREVIEW_DIGEST='0'.repeat(64)
  assert.equal(request().status,403)
  delete process.env.WF_PREVIEW_DIGEST
  process.env.WF_SITE_HOST='warriorfund.mbmapps.com'
  assert.equal(request('/','GET',{host:'warriorfund.mbmapps.com'}).status,403)
  process.env.WF_SITE_HOST=host
  process.env.CHECKOUT_MODE='mock'
  assert.equal(request().status,403)
})
