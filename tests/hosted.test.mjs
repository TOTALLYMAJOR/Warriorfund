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
  process.env.CHECKOUT_MODE='live'
  assert.equal(check().status,403)
})
