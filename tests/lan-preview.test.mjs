import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {status} from '../scripts/lan-preview.mjs'

const address='192.168.7.10'
const authorization='Basic fixture'
const expected=createHash('sha256').update(authorization).digest()
const check=(url,headers={},method='GET',remoteAddress='192.168.7.5')=>status({
  method,url,socket:{remoteAddress},headers:{host:address+':3197',authorization,...headers}
},address,expected)

test('LAN preview permits only authenticated requests on the intended local subnet and origin',()=>{
  assert.equal(check('/'),200)
  assert.equal(check('/',{authorization:undefined}),401)
  assert.equal(check('/',{authorization:'Basic wrong'}),401)
  assert.equal(check('/',{host:'127.0.0.1'}),403)
  assert.equal(check('/',{origin:'http://'+address+':3197'}),403)
  assert.equal(check('/',{},'GET','192.168.70.5'),403)
})

test('LAN preview allows read-only pages and resources without exposing local API or owner data',()=>{
  for (const path of ['/tools/care','/software/medical','/_next/static/chunks/app/tools/%5Bslug%5D/page-x.js','/shelter.webp','/debt.webp']){
    assert.equal(check(path),200)
    assert.equal(check(path,{},'HEAD'),200)
    assert.equal(check(path,{},'POST'),404)
  }
  for (const path of ['/api/orders','/owner','/api/metrics','/.private/lan-access.txt','//other.test/','/_next/static/../owner','/_next/static/%2e%2e/owner']){
    assert.equal(check(path),404)
  }
})
