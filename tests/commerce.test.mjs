import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { openLedger, owner, receive, report } from '../lib/commerce.ts'

const host='127.0.0.1:3000'
const url='http://'+host
const id=randomUUID()
const desktop={id,kind:'desktop',action:'create'}
function setup(t) {
  const db=openLedger(true)
  t.after(()=>db.close())
  const open=()=>new Proxy(db,{get(target,key){return key==='close'?()=>{}:target[key].bind(target)}})
  async function post(data, path='orders', custom={}) {
    const body=JSON.stringify(data)
    return receive(new Request(url+'/api/'+path,{method:'POST',body,headers:{
      'content-type':'application/json',host,origin:url,'content-length':String(Buffer.byteLength(body)),...custom
    }}),path,open)
  }
  return {db,open,post}
}

test('refuse unknown fields, desktop price override, malformed or cross-origin data and live mode',async t=>{
  const {post,db}=setup(t)
  for(const extra of [{cents:1},{currency:'EUR'},{kind:'other'},{id:'abc'},{notes:'text'}])
    assert.equal((await post({...desktop,...extra})).status,400)
  assert.equal((await post(desktop,'orders',{origin:'https://example.com'})).status,403)
  assert.equal((await post(desktop,'orders',{'content-length':'1024'})).status,413)
  const before=process.env.CHECKOUT_MODE
  t.after(()=>{if(before===undefined) delete process.env.CHECKOUT_MODE;else process.env.CHECKOUT_MODE=before})
  for(const mode of ['live','disabled','test','']){
    process.env.CHECKOUT_MODE=mode
    assert.equal((await post(desktop)).status,503)
  }
  assert.equal(report(db).desktop.total,0)
})
test('server price, retries, pending reconciliation and duplicates',async t=>{
  const {post,db}=setup(t)
  const saved=await (await post(desktop)).json()
  assert.deepEqual(saved,{mock:true,kind:'desktop',currency:'USD',cents:8999,state:'draft'})
  for(const [action,state] of [['fail','failed'],['retry','draft'],['delay','pending'],['status','pending']]){
    assert.equal((await (await post({id,action})).json()).state,state)
  }
  assert.equal((await post({id,action:'retry'})).status,409)
  for(const action of ['reconcile','reconcile','complete']){
    assert.equal((await (await post({id,action})).json()).state,'complete')
  }
  assert.equal((await (await post(desktop)).json()).state,'complete')
  assert.equal((await post({id,action:'cancel'})).status,409)
  assert.deepEqual(report(db).desktop,{total:1,complete:1,pending:0,failed:0,canceled:0,rate:'100%'})
  assert.equal(report(db).support.rate,'No data')
})
test('support bounds, amount mismatch and irreversible cancellation',async t=>{
  const {post,db}=setup(t)
  const support={...desktop,kind:'support'}
  for(const cents of [0,99,100001,100.5,'100',null]){
    assert.equal((await post({...support,cents})).status,400)
  }
  assert.equal((await post({...support,cents:100})).status,200)
  assert.equal((await post({...support,cents:500})).status,409)
  assert.equal((await post(desktop)).status,409)
  assert.equal((await post({id,action:'cancel'})).status,200)
  assert.equal((await post({id,action:'complete'})).status,409)
  assert.equal(report(db).support.canceled,1)
  assert.equal(report(db).desktop.total,0)
})
test('NEXT-006/016/044: both owner views isolate authorized and rejected reads',async t=>{
  const {post,db,open}=setup(t)
  const event={event:randomUUID(),tab:randomUUID()}
  assert.equal((await post({...event,url:'/tools'},'metrics')).status,400)
  for(const data of [event,event,{...event,event:randomUUID()}]){
    assert.equal((await post(data,'metrics')).status,204)
  }
  const before=process.env.OWNER_TOKEN
  t.after(()=>{if(before===undefined) delete process.env.OWNER_TOKEN;else process.env.OWNER_TOKEN=before})
  delete process.env.OWNER_TOKEN
  function privateResponse(response,status) {
    assert.equal(response.status,status)
    const directives=response.headers.get('cache-control')?.toLowerCase().split(/,\s*/)
    assert.ok(directives?.includes('private') && directives.includes('no-store'))
    assert.ok(!directives.includes('public'))
  }
  const unopened=()=>assert.fail('A rejected request opened the owner ledger')
  for(const html of [false,true]) privateResponse(owner(new Request(url),html,unopened),403)
  const token=randomUUID()
  process.env.OWNER_TOKEN=token
  for(const html of [false,true]) {
    privateResponse(owner(new Request(url),html,unopened),401)
    privateResponse(owner(new Request(url,{headers:{authorization:'Bearer wrong'}}),html,unopened),401)
    const authorization=html?'Basic '+Buffer.from('owner:'+token).toString('base64'):'Bearer '+token
    const result=owner(new Request(url,{headers:{authorization}}),html,open)
    privateResponse(result,200)
    const text=await result.text()
    for(const value of [token,event.event,event.tab]) assert.ok(!text.includes(value))
    assert.ok(text.includes('No data'))
    if(html) {
      assert.match(text,/\b2 page views\b/)
      assert.match(text,/\b1 approximate tab sessions?\b/)
    } else {
      const activity=JSON.parse(text)
      assert.equal(activity.views,2)
      assert.equal(activity.sessions,1)
    }
    privateResponse(owner(new Request(url),html,unopened),401)
  }
  assert.equal(report(db).views,2)
  assert.equal(report(db).sessions,1)
})
