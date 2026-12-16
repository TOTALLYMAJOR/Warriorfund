// Original geometry for Warriorfund. Run from the inner project root with Node 22, Chrome and npm dependencies.
// Preview renders go into ignored output. Review at both scales before changing public assets.
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {chromium} from 'playwright'
const out=join(process.cwd(),'output','playwright','caregiver')
mkdirSync(out,{recursive:true})
const b=await chromium.launch({channel:'chrome'})
try {
 const p=await b.newPage()
 p.on('console',msg=>{if(msg.type()==='error')console.log(msg.text())})
 p.on('pageerror',msg=>console.log(msg))
 const nodes=join(process.cwd(),'node_modules','three')
 const files={'/three.module.js':'build/three.module.js','/three.core.js':'build/three.core.js','/rounded.js':'examples/jsm/geometries/RoundedBoxGeometry.js'}
 await p.route('**/*',r=>{
   const path=new URL(r.request().url()).pathname
   if(path==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><style>body{display:flex;flex-wrap:wrap;gap:18px;margin:20px;background:#faf9f4}canvas{width:310px;height:310px}</style><script type=importmap>{"imports":{"three":"/three.module.js"}}</script><body></body>'})
   return files[path]?r.fulfill({path:join(nodes,files[path]),contentType:'text/javascript'}):r.abort()
 })
 await p.goto('http://localhost/')
 await p.evaluate(async()=>{
  window.T=await import('three')
  window.R=(await import('/rounded.js')).RoundedBoxGeometry
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(512,512,false)
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  window.renderer=renderer
 })
 for(const file of ['respite','ongoing-care','work-leave']){
   const value=await p.evaluate(async(file)=>{
     const {T, R,renderer}=window, scene=new T.Scene()
     const size=file==='ongoing-care'?1.91:1.83, camera=new T.OrthographicCamera(-size,size,size,-size,.1,60)
     camera.position.set(4.0,4.75,9);camera.lookAt(0,file==='ongoing-care'?1.0:.88,0)
     const key=new T.DirectionalLight(0xfff1db,2.28)
     key.position.set(-3,7,5)
     key.castShadow=true
     key.shadow.mapSize.set(2048,2048)
     Object.assign(key.shadow.camera,{left:-3,right:3,bottom:-3,top:3,near:.3,far:18})
     key.shadow.camera.updateProjectionMatrix()
     key.shadow.bias=-.0002; key.shadow.normalBias=.006;key.shadow.radius=4
     const rim=new T.DirectionalLight(0xffeed9,2.3);rim.position.set(2.5,4,-5)
     const fill=new T.DirectionalLight(0xe5f6ff,.75); fill.position.set(5,3,3)
     scene.add(key,rim,fill,new T.HemisphereLight(0xfff9e9,0xe1c7ad,1.18))
     const light=0xffeaca, gold=0xf6b444, ochre=0xc47f39, walnut=0x774128, grass=0x8eac66, forest=0x2d624c, dark=0x15354d, scarlet=0xe76240, deep=0x005852, teal=0x187d75
     const pi=Math.PI
     function set(parent,o,x,y,z){parent.add(o);o.position.set(x,y,z);return o}
     function group(parent,x=0,y=0,z=0){return set(parent,new T.Group(),x,y,z)}
     function mesh(parent,geo,c,x,y,z){
       const obj=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:c===gold?.39:.74,metalness:c===gold?.16:0}))
       obj.castShadow=obj.receiveShadow=true
       return set(parent,obj,x,y,z)
     }
     function box(g,c,x,y,z,w,h,d,r=.04){return mesh(g,new R(w,h,d,4,Math.min(r,w*.49,h*.49,d*.49)),c,x,y,z)}
     function orb(g,c,x,y,z,w,h=w,d=w){const o=mesh(g,new T.SphereGeometry(1,24,18),c,x,y,z);o.scale.set(w,h,d);return o}
     function disc(g,c,x,y,z,rt,h,rb=rt,n=64){return mesh(g,new T.CylinderGeometry(rt,rb,h,n),c,x,y,z)}
     function ring(g,c,x,y,z,r,t){return mesh(g,new T.TorusGeometry(r,t,12,72),c,x,y,z)}
     function stick(g,c,from,to,r){
       const a=new T.Vector3(...from),b=new T.Vector3(...to),delta=b.clone().sub(a),m=a.clone().lerp(b,.5)
       const o=disc(g,c,m.x,m.y,m.z,r,delta.length(),r,16)
       o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize())
       for(const p of [a,b])orb(g,c,p.x,p.y,p.z,r)
     }
     function shadow(g,x,y,z,rx,rz,strength=.3){
       const o=mesh(g,new T.PlaneGeometry(rx*2,rz*2),dark,x,y,z)
       o.rotation.x=-pi/2;o.castShadow=false;o.receiveShadow=false
       o.material.dispose()
       o.material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:strength}},
         vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
         fragmentShader:'varying vec2 v;uniform float a;void main(){gl_FragColor=vec4(.06,.13,.14,a*pow(max(0.,1.-dot(v,v)),2.));}'})
     }
     const all=group(scene)
     disc(all,0x2c433b,0,-.182,0,1.575,.21,1.51,96)
     disc(all,0xb17b39,0,-.075,0,1.607,.06,1.59,96)
     disc(all,0x637742,0,-.023,0,1.595,.06,1.617,96)
     disc(all,0xa2b978,0,.012,0,1.54,.052,1.593,96)
     shadow(all,0,.04,0,1.56,1.5,.62)
     function leaf(g,x,y,z,length,lean,az,color){
       const pp=group(g,x,y,z);pp.rotation.y=az
       const l=orb(pp,color,Math.sin(lean)*length*.45,Math.cos(lean)*length*.45,0,length*.166,length*.52,length*.093)
       l.rotation.z=-lean
     }
     function bush(x,z,s){
       const pp=group(all,x,.04,z)
       for(let i=0;i<8;i++)leaf(pp,0,0,0,s*(.7+.25*Math.cos(i)),.35+.8*(i%3)/2,i*2.4,[0x6e973e,0x456c36,0x3a754e,0x9eb246][i%4])
     }
     function pine(x,z,s){
       const g=group(all,x,.04,z)
       g.scale.setScalar(s)
       shadow(g,0,.004,0,.225,.225)
       disc(g,walnut,0,.29,0,.055,.58,.07,16)
       for(let i=0;i<5;i++){
         const c=[0x224d3b,0x286348,0x337759,0x438865,0x5b9369][i]
         const o=disc(g,c,0,.56+i*.186,0,.012,.55-i*.025,.36-i*.047,9)
         o.rotation.y=.38*i
       }
     }
     for(let i=0;i<44;i++){
       const a=i*2.4, r=1.36+.1*Math.sin(i*6.9)
       const x=r*Math.sin(a), z=r*Math.cos(a)
       if(i%5===0&&Math.abs(x)>.64)bush(x,z,.23+Math.abs(Math.sin(i))*.18)
       else if(i%2===0)orb(all,[0xd8c3a0,0x849664,0xbeb294,0x476c43,0x4e864a][i%5],x,.044,z,.079+.035*Math.cos(i),.055,.071)
     }
     function bloom(x,z){
       for(let j=0;j<5;j++)orb(all,0xffdd84,x+.055*Math.sin(j*1.257),.19+.042*Math.cos(j*1.257),z+.015*Math.sin(j),.037)
       orb(all,ochre,x,.19,z+.02,.035)
     }
     function respite(){
       const g=group(all,-.15,.05,-.08)
       g.rotation.y=-.09
       for(const x of [-.69,.69])for(const z of [-.48,.52]){
         disc(g,walnut,x,.23,z,.093,.46,.07,20)
         disc(g,ochre,x,.056,z,.079,.07,.073,20)
       }
       box(g,deep,0,.46,0,1.93,.45,1.55,.2)
       const back=group(g,0,.85,-.5)
       back.rotation.x=-.14
       box(back,0x085d5b,0,.44,0,1.92,1.72,.56,.29)
       box(back,teal,0,.51,.174,1.66,1.4,.37,.188)
       for(const x of [-.45,0,.45])for(const y of [.36,.8])orb(back,deep,x,y,.354,.055,.056,.022)
       box(g,0x2c9281,0,.73,.17,1.42,.34,1.38,.163)
       for(const x of [-.84,.84]){
         box(g,0x176e66,x,.84,0,.432,.93,1.66,.193)
         box(g,teal,x,1.196,.04,.455,.328,1.63,.16)
       }
       const pillow=group(g,-.27,1.255,.221)
       pillow.rotation.set(-.33,-.05,-.17)
       box(pillow,0xe69733,0,0,0,.699,.694,.328,.153)
       box(pillow,0xffbf55,0,0,.063,.701,.68,.276,.13)
       for(const k of [-.15,0,.15])box(pillow,0xffdd91,k,0,.203,.027,.427,.009,.004).rotation.z=-.45
       const book=group(g,.29,.96,.495);book.rotation.y=.23
       box(book,scarlet,0,0,0,.48,.14,.565,.038)
       box(book,light,.023,0,.023,.46,.084,.536,.013)
       box(book,light,-.019,.072,-.09,.24,.011,.048)
       const table=group(all,1.06,.045,.545)
       disc(table,walnut,0,.09,0,.215,.15,.285)
       disc(table,ochre,0,.408,0,.072,.663)
       disc(table,0xb86736,0,.761,0,.36,.098,.344)
       disc(table,0xd89659,0,.823,0,.361,.049)
       disc(table,light,0,.95,0,.151,.214,.114)
       ring(table,light,.152,.962,0,.078,.022)
       disc(table,walnut,0,1.06,0,.119,.008)
       ring(table,light,0,1.065,0,.138,.016).rotation.x=pi/2
       pine(-1.12,-.54,1.03);bush(-1.12,.59,.55);bloom(-1.03,.9)
       const pot=group(all,.94,.038,-.846)
       disc(pot,0xc35e38,0,.343,0,.265,.65,.184)
       disc(pot,0xda8055,0,.65,0,.298,.144)
       disc(pot,walnut,0,.729,0,.26,.02)
       for(let j=0;j<9;j++)leaf(pot,0,.7,0,.8+Math.cos(j)*.36,.295+.72*(j%4)/3,j*2.4,[teal,0x588352,0x769d4b][j%3])
     }
     function home(){
       const g=group(all,-.065,.043,-.135)
       g.rotation.y=.061
       const timber=0xaf6e41, white=0xffefd0, slate=0xe8b977, facade=0xf9d492
       box(g,timber,0,.11,0,1.938,.208,1.552,.063)
       const wall=new T.Shape()
       wall.moveTo(-.88,.162);wall.lineTo(-.88,1.342);wall.lineTo(0,2.17);wall.lineTo(.88,1.342);wall.lineTo(.88,.162);wall.closePath()
       mesh(g,new T.ExtrudeGeometry(wall,{depth:1.31,bevelThickness:.026,bevelSize:.026,bevelSegments:4}),facade,0,0,-.655)
       for (const dir of [-1,1]){
         for(const side of [-1,1])box(g,slate,.887*dir,.75,side*.657,.057,1.183,.071,.025)
         const pitch=group(g,0,2.236,0)
         pitch.rotation.z=-dir*.755
         box(pitch,0x17414c,.763*dir,0,0,1.639,.184,1.819,.055)
         for(let j=0;j<5;j++)box(pitch,[deep,0x126864,0x16716b,0x20776f,teal][j],(1.369-j*.29)*dir,.095,0,.372,.09,1.735,.035).rotation.z=.047*dir
         box(pitch,teal,.773*dir,.022,.914,1.628,.169,.07,.03)
       }
       box(g,deep,0,2.3,0,.226,.179,1.858,.072)
       box(g,0xa14f30,-.563,1.978,-.32,.267,.838,.314,.035)
       box(g,0xca7443,-.563,2.342,-.32,.346,.129,.393,.038)
       box(g,walnut,-.563,2.409,-.32,.203,.019,.239,.01)
       function windowAt(x,y,z,angle){
         const frame=group(g,x,y,z);frame.rotation.y=angle
         box(frame,white,0,0,.014,.412,.58,.088,.043)
         box(frame,0x216268,0,0,.061,.324,.464,.047,.017)
         box(frame,white,0,0,.09,.033,.497,.019)
         box(frame,white,0,0,.09,.351,.036,.019)
         box(frame,timber,0,-.306,.045,.49,.085,.177,.019)
       }
       for (const dir of [-1,1]){
         windowAt(dir*.6,.823,.69,0)
         windowAt(.908,.823,dir*.316,pi/2)
       }
       for (const [color,depth,r] of [[white,.699,.318],[deep,.752,.256]]){
         box(g,color,0,.52,depth,r*2,.664,.079,.016)
         disc(g,color,0,.848,depth,r,.08).rotation.x=pi/2
       }
       box(g,teal,0,.65,.804,.392,.626,.035,.029)
       orb(g,gold,.135,.634,.858,.049)
       box(g,0xc29b73,0,.093,.947,.883,.152,.418,.035)
       box(g,0xfbe7b1,0,.166,.862,.778,.131,.346,.026)
       for(const z of [1.255,1.507])box(g,0xe6cca3,0,.022,z,.65,.068,.17,.028)
       const heart=new T.Shape()
       heart.moveTo(0,-.34)
       heart.bezierCurveTo(-.09,-.26,-.395,-.087,-.395,.115)
       heart.bezierCurveTo(-.395,.335,-.14,.385,0,.191)
       heart.bezierCurveTo(.14,.385,.395,.335,.395,.115)
       heart.bezierCurveTo(.395,-.087,.09,-.26,0,-.34)
       mesh(g,new T.ExtrudeGeometry(heart,{depth:.088,bevelEnabled:true,bevelThickness:.084,bevelSize:.049,bevelSegments:7,curveSegments:24}),0xe1553b,0,1.58,.79)
       pine(-1.294,-.12,.961);pine(1.12,-.594,1.245);pine(1.246,-.085,.67)
       bush(.791,.882,.445);bush(-.805,.862,.463);bloom(-.707,.989);bloom(.824,1.048)
     }
     function work(){
       const g=group(all,-.153,.05,-.19);g.rotation.y=.09
       const navy=0x153952, ink=0x0a2439, blue=0x204664, chestnut=0x9b4729, leather=0x733718
       box(g,ink,0,.933,0,2.261,1.714,.811,.184)
       box(g,navy,0,.911,.09,2.276,1.702,.729,.155)
       box(g,blue,0,.856,.45,2.095,1.375,.086,.042)
       box(g,navy,0,.837,.473,2.023,1.313,.09,.045)
       for (const side of [-1,1]){
         box(g,ochre,side*.435,1.791,0,.332,.096,.287,.037)
         box(g,gold,side*.435,1.877,0,.151,.145,.15,.045)
         box(g,leather,side*.435,2.027,0,.147,.304,.187,.068)
         box(g,chestnut,side*.721,.595,.536,.184,1.112,.07,.026)
         for(const h of [0,.1,.2,.3])orb(g,leather,side*.721,.383+h,.571,.021,.021,.013)
         box(g,ochre,side*.79,.077,.033,.331,.091,.467,.04)
       }
       box(g,leather,0,2.184,0,1.014,.187,.208,.093)
       box(g,chestnut,0,2.217,0,.763,.166,.204,.082)
       box(g,ink,0,1.327,.408,2.261,.834,.357,.146)
       box(g,blue,0,1.387,.404,2.282,.825,.384,.144)
       box(g,gold,0,1.256,.61,.366,.139,.055,.019)
       for (const side of [-1,1]){
         box(g,leather,side*.721,1.452,.524,.249,.708,.198,.057)
         box(g,chestnut,side*.721,1.33,.594,.232,.799,.103,.041)
         box(g,ochre,side*.721,1.782,0,.232,.084,1.005,.035)
         box(g,chestnut,side*.721,1.786,.029,.241,.079,1.147,.035)
         box(g,gold,side*.721,.978,.652,.376,.437,.123,.063)
         box(g,leather,side*.721,.982,.709,.256,.321,.091,.045)
         box(g,gold,side*.721,1.05,.76,.214,.237,.091,.032)
         orb(g,ochre,side*.721,1.369,.646,.041,.041,.018)
       }
       const c=group(all,.748,.096,.845);c.rotation.set(-.21,.582,0,'YXZ')
       box(c,0xaf6439,0,.615,0,1.388,1.23,.183,.078)
       box(c,0xf7d9a6,0,.615,.072,1.362,1.215,.217,.092)
       box(c,0xfff2d5,0,.692,.172,1.338,1.209,.093,.044)
       box(c,0xd65335,0,1.137,.221,1.363,.333,.124,.059)
       for(const x of [-.389,0,.389]){
         orb(c,0x883223,x,1.156,.289,.075,.075,.019)
         ring(c,gold,x,1.279,.153,.18,.04).rotation.y=pi*.404
       }
       for(const k of [-.469,-.237,0,.237,.469])for(const h of [.261,.47,.679]){
         box(c,0xecdcb6,k,h,.221,.146,.131,.021,.011)
       }
       stick(c,teal,[-.329,.543,.275],[-.105,.341,.275],.095)
       stick(c,teal,[-.105,.341,.275],[.307,.805,.275],.095)
       pine(1.005,-.837,.926);pine(-1.242,-.488,.867)
       bush(-.852,.814,.463);bush(1.374,.022,.47);bloom(-.653,.937)
     }
     if(file==='respite')respite()
     else if(file==='ongoing-care')home()
     else work()
     renderer.render(scene,camera)
     const img=renderer.domElement.toDataURL('image/webp',.94)
     const c=document.createElement('canvas'); c.width=c.height=512
     const cx=c.getContext('2d')
     const decoded=new Image();decoded.src=img;await decoded.decode();if(decoded.naturalWidth!==512||decoded.naturalHeight!==512||!img.startsWith('data:image/webp;'))throw Error('format');cx.drawImage(decoded,0,0)
     document.body.append(c,c.cloneNode())
     document.body.lastChild.style.width='96px';document.body.lastChild.style.height='96px'
     document.body.lastChild.getContext('2d').drawImage(c,0,0)
     const pixels=cx.getImageData(0,0,512,512).data
     let x1=512,y1=512,x2=0,y2=0
     for(let i=0;i<512*512;i++)if(pixels[i*4+3]>5){
       const x=i%512,y=Math.floor(i/512);x1=Math.min(x1,x);y1=Math.min(y1,y);x2=Math.max(x2,x);y2=Math.max(y2,y)
     }
     scene.traverse(o=>{o.geometry?.dispose(); o.material?.dispose()})
     key.shadow.dispose()
     return {img,box:[x1,y1,x2,y2]}
   },file)
   const bytes=Buffer.from(value.img.split(',')[1],'base64')
   console.log(file,value.box,bytes.length)
   if (value.box.some(x=>x===0||x===511))throw Error('outside safe bounds')
   writeFileSync(join(out,file+'.webp'),bytes)
 }
 await p.setViewportSize({width:1380,height:352})
 await p.screenshot({path:join(out,'caregiver-preview.png')})
}finally{await b.close()}
