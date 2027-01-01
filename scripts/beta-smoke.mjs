// Run in a disposable copy of the public package. No external HTTP requests.
import assert from 'node:assert/strict'
import {createServer,request} from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import {join,relative} from 'node:path'
import {once} from 'node:events'
import next from 'next'

// Catch unlinked handlers and implicit metadata routes as well as visible pages.
const manifest=JSON.parse(readFileSync('.next/server/app-paths-manifest.json','utf8'))
assert.deepEqual(Object.keys(manifest).sort(),[
  '/_global-error/page','/_not-found/page','/icon.svg/route','/page','/privacy/page',
  '/resources/page','/software/[topic]/page','/software/page','/tools/[slug]/page','/tools/page'
].sort(),'Unexpected public route manifest')

const serverApp=next({dev:false,dir:process.cwd()})
await serverApp.prepare()
const server=createServer(serverApp.getRequestHandler())
server.listen(0,'127.0.0.1')
await once(server,'listening')

async function get(path,status=200,method='GET'){
  const headers={host:'financialcopilot.mbmapps.com','x-forwarded-proto':'https'}
  const req=request({host:'127.0.0.1',port:server.address().port,path,headers,method})
  req.end()
  const [response]=await once(req,'response')
  const chunks=[]
  for await(const chunk of response)chunks.push(chunk)
  assert.equal(response.statusCode,status,method+' '+path)
  assert.match(response.headers['x-robots-tag']??'',/noindex/,path)
  assert.match(response.headers['cache-control']??'',/no-store/,path)
  return Buffer.concat(chunks)
}

try{
  const tools=['adaptive-sports','auto','care','family','housing','insurance','purchase','review','statement']
  const examples=['claims','medical','property','legal','grants','household']
  const pages=new Set(['/','/privacy','/resources','/tools','/software',
    ...tools.map(name=>'/tools/'+name),...examples.map(name=>'/software/'+name)])
  const linked=new Set()
  for(const path of pages){
    const html=(await get(path)).toString()
    assert.match(html,/<h1\b/,path)
    assert.match(html,/Public beta\./,path)
    assert.match(html,/Urgent help/,path)
    for(const [,href] of html.matchAll(/<a\b[^>]*?\bhref="(\/[^"]*)"/g)){
      const target=href.split(/[?#]/)[0]
      if(!/^\/(?:[a-z0-9-]+\/?)*$/.test(target))continue
      linked.add(target)
      pages.add(target)
    }
  }
  for(const path of pages)assert.ok(linked.has(path),'Unlinked page '+path)
  const assets=readdirSync('public',{recursive:true,withFileTypes:true}).filter(entry=>entry.isFile())
  for(const file of assets){
    const path=join(file.parentPath,file.name)
    const url='/'+relative('public',path).replaceAll('\\','/').split('/').map(encodeURIComponent).join('/')
    assert.ok((await get(url)).equals(readFileSync(path)),'Changed asset '+url)
  }
  for(const path of ['/api/metrics','/api/orders','/api/owner','/owner','/checkout','/support'])await get(path,404)
  await get('/',404,'POST')
  console.log('Read-only beta verified:',pages.size,'linked pages,',assets.length,'public assets, blocked routes and writes')
}finally{
  server.close()
  await serverApp.close()
}
