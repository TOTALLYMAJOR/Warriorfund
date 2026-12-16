// Local, read-only HTTPS front end. The normal Next server stays loopback-only.
import {createServer,request} from 'node:https'
import {get} from 'node:http'
import {X509Certificate} from 'node:crypto'
import {readFileSync,writeFileSync,renameSync,existsSync} from 'node:fs'
import {isIPv4} from 'node:net'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const pages = new Set([
  '/', '/tools', '/privacy', '/resources', '/support', '/checkout', '/software', '/icon.svg', '/favicon.ico',
  ...'housing auto insurance adaptive-sports purchase care family statement review'.split(' ').map(x=>'/tools/'+x),
  ...'claims property medical household grants legal'.split(' ').map(x=>'/software/'+x),
  ...'landmarks records terrain respite ongoing-care work-leave shelter rent adapt burial compensation pension decision bill debt'.split(' ').map(x=>'/'+x+'.webp')
])
const file = new URL('../.private/lan-access.txt', import.meta.url)
const port = 3197
const secure = {'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow, noarchive','Referrer-Policy':'no-referrer'}

export function status({socket,headers,method,url},address) {
  const host = address+':'+port
  if (!isIPv4(socket.remoteAddress)||!socket.remoteAddress.startsWith(address.slice(0,address.lastIndexOf('.')+1))||
      headers.host!==host||(headers.origin!==undefined&&headers.origin!=='https://'+host)) return 403
  const path = url.split('?')[0]
  const asset = /^\/_next\/static\/(?:[\w.()[\]-]|%5[BD]|\/)+$/i.test(path)&&!path.includes('..')
  return ['GET','HEAD'].includes(method)&&(pages.has(path)||asset)?200:404
}

function start(address,temp) {
  assert.match(temp,/^[\da-z]{8}\.[\da-z]{3}$/i)
  const tls = JSON.parse(readFileSync(0,'utf8'))
  const leaf = new X509Certificate(tls.cert)
  assert.equal(leaf.checkIP(address),address)
  // Switch only between local builds without restarting TLS during a build.
  const candidate=new URL('./lan-candidate-'+process.pid,file)
  const server = createServer({...tls,minVersion:'TLSv1.2'},(req,res)=>{
    const code = status(req,address)
    if (code!==200) return res.writeHead(code,secure).end()
    // Do not forward credentials, cookies, user headers or query strings.
    const upstream = get({hostname:'127.0.0.1',port:existsSync(candidate)?3198:3196,method:req.method,path:req.url.split('?')[0],timeout:15000},response=>{
      const headers = {...secure}
      for (const name of ['content-type','content-encoding','content-security-policy','x-content-type-options','x-frame-options','permissions-policy']) {
        if (response.headers[name]) headers[name]=response.headers[name]
      }
      res.writeHead(response.statusCode,headers)
      response.on('error',()=>res.destroy())
      response.pipe(res)
    })
    upstream.on('timeout',()=>upstream.destroy())
    upstream.on('error',()=>res.headersSent?res.destroy():res.writeHead(502,secure).end())
    res.on('close',()=>upstream.destroy())
  })
  server.listen(port,address,()=>{
    const staged = new URL(temp,file)
    const url = 'https://'+address+':'+port
    writeFileSync(staged,[
      url,'Local network preview. No sign-in required.','Certificate SHA-256: '+leaf.fingerprint256,
      'Expires: '+leaf.validTo,'Verify the certificate fingerprint on this PC. Use fictional data only.',
      '',tls.cert,''
    ].join('\r\n'),{flag:'r+'})
    renameSync(staged,file)
    console.log(url+' ready. See .private/lan-access.txt on this PC.')
  })
}

async function verify(address) {
  const info=readFileSync(file,'utf8')
  const ca=info.slice(info.indexOf('-----BEGIN CERTIFICATE-----'))
  const check=(path,expected,headers={},method='GET')=>new Promise((resolve,reject)=>{
    const req=request({hostname:address,port,path,method,headers,ca,agent:false,servername:'',timeout:10000},res=>{
      res.resume()
      if(res.statusCode!==expected||res.headers['www-authenticate']||!res.headers['x-robots-tag']?.includes('noindex'))
        reject(new Error(method+' '+path+' expected '+expected+', got '+res.statusCode))
      else resolve()
    })
    req.on('timeout',()=>req.destroy(new Error('Verification timed out')))
    req.on('error',reject)
    req.end()
  })
  await check('/',200)
  await check('/tools',200)
  await check('/owner',404)
  await check('/api/owner',404)
  await check('/api/orders',404,undefined,'POST')
  await check('/',403,{host:'localhost'})
  await check('/',403,{origin:'https://example.org'})
  console.log('HTTPS certificate, password-free pages and access restrictions passed.')
}

if (process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const [address,mode]=process.argv.slice(2)
  assert.ok(isIPv4(address)&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address))
  if(mode==='verify')await verify(address)
  else start(address,mode)
}
