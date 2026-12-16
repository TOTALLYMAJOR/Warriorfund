// Use a dedicated process and random owner secret. No values or credentials logged.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {randomBytes,randomUUID} from 'node:crypto'
import {setTimeout as wait} from 'node:timers/promises'
import {readFileSync} from 'node:fs'
import {createServer} from 'node:net'
const listener=createServer()
listener.listen(0,'127.0.0.1')
await once(listener,'listening')
const port=listener.address().port
listener.close()
await once(listener,'close')
const base='http://127.0.0.1:'+port
const token=randomBytes(32).toString('hex')
const auth={Authorization:'Bearer '+token}
const launch=mode=>spawn(process.execPath,['node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',String(port)],{
 env:{...process.env,OWNER_TOKEN:token,CHECKOUT_MODE:mode,NEXT_TELEMETRY_DISABLED:'1'},windowsHide:true,stdio:['ignore','pipe','pipe']
})
const bad=launch('live')
let err=''
bad.stderr.on('data',b=>err+=b)
const [code]=await once(bad,'exit',{signal:AbortSignal.timeout(20000)}).finally(()=>{if(bad.exitCode===null)bad.kill()})
assert.notEqual(code,0)
assert.match(err,/Local preview only/)
const server=launch('disabled')
let log=''
server.stdout.on('data',b=>log+=b)
server.stderr.on('data',b=>log+=b)
try{
 let ready=false
 for(let i=0;i<60;i++){
  try{if((await fetch(base)).ok){ready=true;break}}catch{}
  await wait(250)
 }
 assert.ok(ready,'preview did not start')
 const post=(api,payload)=>fetch(base+'/api/'+api,{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify(payload)})
 assert.equal((await fetch(base,{headers:{'x-forwarded-host':'other.invalid'}})).status,403)
 assert.equal((await fetch(base,{headers:{Origin:'https://other.invalid'}})).status,403)
 assert.equal((await fetch(base+'/owner')).status,401)
 assert.equal((await fetch(base+'/api/owner',{headers:{Authorization:'Bearer invalid'}})).status,401)
 const owner=await fetch(base+'/owner',{headers:{Authorization:'Basic '+Buffer.from('owner:'+token).toString('base64')}})
 assert.ok(owner.ok)
 assert.match(owner.headers.get('cache-control'),/no-store/)
 const stats=async()=> (await fetch(base+'/api/owner',{headers:auth})).json()
 const before=await stats()
 const row={event:randomUUID(),tab:randomUUID()}
 for(const data of [row,row,{...row,event:randomUUID()}])assert.ok((await post('metrics',data)).ok)
 const after=await stats()
 assert.equal(after.views-before.views,2)
 assert.equal(after.sessions-before.sessions,1)
 assert.ok(!(await post('orders',{action:'create',kind:'desktop',id:randomUUID()})).ok)
 const marker='private-'+randomUUID()
 assert.equal((await post('metrics',{...row,query:marker})).status,400)
 assert.ok(!log.includes(marker)&&!log.includes(token)&&!readFileSync('.private/commerce.sqlite').includes(marker))
 console.log('PASS live refusal, disabled orders, host, origin, owner auth, no-store, anonymous counts +2 views +1 tab, no marker in ledger or server output')
}finally{server.kill()}
