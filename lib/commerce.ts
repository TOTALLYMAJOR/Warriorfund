import { createHash, timingSafeEqual } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'

type Input = Record<string, unknown>
const uuid = (value: unknown): value is string => typeof value === 'string' && /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(value)
const exact = (input: Input, keys: string[]) => keys.length === Object.keys(input).length && keys.every(key => Object.hasOwn(input, key))
const digest = (value: string) => createHash('sha256').update(value).digest()
const noStore = { 'Cache-Control': 'private, no-store' }
const json = (body: unknown, status=200) => Response.json(body, {status, headers: noStore})

export function openLedger(memory = false) {
  if (!memory) mkdirSync('.private', {recursive:true, mode:0o700})
  const db = new DatabaseSync(memory ? ':memory:' : '.private/commerce.sqlite')
  db.exec(`
    PRAGMA busy_timeout=2000;
    CREATE TABLE IF NOT EXISTS views (
      event BLOB PRIMARY KEY, tab BLOB NOT NULL, day TEXT DEFAULT CURRENT_DATE
    ) STRICT;
    CREATE TABLE IF NOT EXISTS orders (
      id BLOB PRIMARY KEY, kind TEXT NOT NULL, cents INTEGER NOT NULL, state TEXT NOT NULL,
      day TEXT DEFAULT CURRENT_DATE
    ) STRICT;
    DELETE FROM views WHERE day < date('now', '-29 days');
    DELETE FROM orders WHERE day < date('now', '-29 days');
  `)
  return db
}

const allowed: Record<string, [string, string]> = {
  complete:['draft','complete'], cancel:['draft','canceled'], fail:['draft','failed'],
  delay:['draft','pending'], reconcile:['pending','complete'], retry:['failed','draft']
}

function order(db: DatabaseSync, data: Input) {
  const {id, action, kind, cents} = data
  if (!uuid(id) || typeof action !== 'string') return json({error:'Invalid request'},400)
  const key = digest(id)
  const read = () => db.prepare('SELECT kind, cents, state FROM orders WHERE id=?').get(key)
  if (action === 'create') {
    const desktop = kind === 'desktop' && exact(data,['id','action','kind'])
    const support = kind === 'support' && exact(data,['id','action','kind','cents']) &&
      typeof cents === 'number' && Number.isSafeInteger(cents) && cents >= 100 && cents <= 100000
    if (!desktop && !support) return json({error:'Invalid order'},400)
    const price = desktop ? 8999 : Number(cents)
    db.prepare("INSERT OR IGNORE INTO orders(id,kind,cents,state) VALUES(?,?,?,'draft')").run(key, String(kind), price)
    const saved = read()
    if (saved?.kind !== kind || saved?.cents !== price) return json({error:'Order already exists'},409)
  } else {
    if (!exact(data,['id','action'])) return json({error:'Unexpected fields'},400)
    if (action !== 'status') {
      if (!Object.hasOwn(allowed,action)) return json({error:'Invalid action'},400)
      const [from,to] = allowed[action]
      const update = db.prepare('UPDATE orders SET state=? WHERE id=? AND state=?').run(to,key,from)
      if (!update.changes && read()?.state !== to) return json({error:'Check order status'},409)
    }
  }
  const row = read()
  return row ? json({...row,currency:'USD',mock:true}) : json({error:'Order unavailable'},404)
}

export function report(db: DatabaseSync) {
  const visits = db.prepare('SELECT count(*) AS views, count(DISTINCT tab) AS sessions FROM views').get()!
  const counts = db.prepare(`SELECT count(*) AS total, count(*) FILTER (WHERE state='complete') AS complete,
    count(*) FILTER (WHERE state='pending') AS pending, count(*) FILTER (WHERE state='failed') AS failed,
    count(*) FILTER (WHERE state='canceled') AS canceled FROM orders WHERE kind=?`)
  const summary = (kind: string) => {
    const row = counts.get(kind)!
    const {total,complete,pending,failed,canceled}=row
    return {total,complete,pending,failed,canceled, rate:total ? Math.round(100 * Number(complete) / Number(total))+'%' : 'No data'}
  }
  return {views:visits.views,sessions:visits.sessions, desktop:summary('desktop'), support:summary('support')}
}

export function owner(request: Request, html=false, open=()=>openLedger()) {
  const token = process.env.OWNER_TOKEN
  const header = request.headers.get('authorization') || ''
  if (!token || token.length < 32) return json({error:'Private dashboard disabled'},403)
  const expected = header.startsWith('Basic ') ? 'Basic '+Buffer.from('owner:'+token).toString('base64') : 'Bearer '+token
  if (!timingSafeEqual(digest(header),digest(expected))) {
    return new Response('Owner access required.', {status:401, headers: {
      ...noStore, ...(html ? {'WWW-Authenticate':'Basic realm="Warriorfund local owner"'} : {})
    }})
  }
  const db=open()
  try {
    const result=report(db)
    if (!html) return json(result)
    return new Response(`<!doctype html><html lang="en"><meta charset="utf-8">
      <meta name="viewport" content="width=device-width,initial-scale=1"><title>Owner overview | Warriorfund</title>
      <style>body{font:1.1rem/1.6 system-ui;color:#132f44;background:#f8f8f3;max-width:56rem;margin:5vh auto;padding:1rem}
      a{color:#006158}section{padding:1rem 1.5rem;border:1px solid #cad6d6;background:white;border-radius:1rem;margin-top:1rem}
      h1,h2{line-height:1.15}strong{color:#006158}a:focus-visible{outline:3px solid #006158}</style>
      <main><a href="/">Back to guide</a><h1>Owner overview</h1>
      <p>Private preview · Last 30 calendar days (UTC), including tests. Refresh to update.</p>
      <section><h2>Guide activity</h2><strong>${result.views} page views · ${result.sessions} approximate tab sessions</strong>
      <p>Counts include repeat visits. Sessions do not measure unique people.</p></section>
      ${(['desktop','support'] as const).map(k=>{
        const r=result[k]
        return `<section><h2>Mock ${k==='desktop'?'desktop orders':'voluntary support'}</h2>
          <strong>${r.complete} completed of ${r.total} created · Completion rate: ${r.rate}</strong>
          <p>${r.pending} pending · ${r.failed} failed · ${r.canceled} canceled</p></section>`
      }).join('')}
      <p>No payments, licenses or donations. Close the private browser session to clear owner credentials.</p></main></html>`,
      {headers:{...noStore,'Content-Type':'text/html; charset=utf-8'}})
  } finally {db.close()}
}

export async function receive(request:Request, target:'orders'|'metrics', open=()=>openLedger()) {
  const headers=request.headers
  const host=headers.get('host')
  if (!host || !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
    headers.get('origin') !== 'http://'+host || headers.get('content-type') !== 'application/json') return json({error:'Local JSON only'},403)
  if (target==='orders' && (process.env.CHECKOUT_MODE ?? 'mock') !== 'mock') return json({error:'Checkout disabled'},503)
  const length = Number(headers.get('content-length'))
  if (!Number.isSafeInteger(length) || length < 1 || length > 512) return json({error:'Invalid size'},413)
  const data = await request.json().catch(()=>null)
  if (!data || typeof data!=='object' || Array.isArray(data)) return json({error:'Invalid request'},400)
  const db=open()
  try {
    if(target==='orders') return order(db,data)
    if(!exact(data,['event','tab']) || !uuid(data.event) || !uuid(data.tab)) return json({error:'Invalid event'},400)
    db.prepare('INSERT OR IGNORE INTO views(event,tab) VALUES(?,?)').run(digest(data.event),digest(data.tab))
    return new Response(null,{status:204,headers:noStore})
  } finally {db.close()}
}
