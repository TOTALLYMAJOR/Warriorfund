// Original geometry for Warriorfund. Run from the inner project root with Node 22, Chrome and npm dependencies.
import {mkdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {chromium} from 'playwright'
const out=join(process.cwd(),'output','playwright','outcomes')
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
   if(path==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><style>body{display:flex;flex-wrap:wrap;gap:18px;margin:20px;background:#faf9f4}canvas{width:248px;height:248px}</style><script type=importmap>{"imports":{"three":"/three.module.js"}}</script><body></body>'})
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
 for(const file of ['shelter','rent','adapt','burial','compensation','pension','decision','bill','debt']){
   const value=await p.evaluate(async(file)=>{
     const {T, R,renderer}=window, scene=new T.Scene()
     const size=1.83, camera=new T.OrthographicCamera(-size,size,size,-size,.1,60)
     camera.position.set(4.0,4.75,9);camera.lookAt(0,.88,0)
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
     const cream=0xffefd0, blue=0x274966, ink=0x102d46, copper=0xab612e, ivory=0xfff1da, brass=0xffc451
     function relief(g,path,c,x,y,z,depth=.1,r=.04){
       return mesh(g,new T.ExtrudeGeometry(path,{depth,bevelThickness:r,bevelSize:r,bevelSegments:5,curveSegments:24}),c,x,y,z)
     }
     function poly(g,pts,c,x,y,z,depth=.1,r=.04){
       const p=new T.Shape()
       pts.forEach(([a,b],i)=>i?p.lineTo(a,b):p.moveTo(a,b))
       p.closePath()
       return relief(g,p,c,x,y,z,depth,r)
     }
     function love(parent,x,y,z,s){
       const g=group(parent,x,y,z);g.scale.setScalar(s)
       const heart=new T.Shape()
       heart.moveTo(0,-.34)
       heart.bezierCurveTo(-.09,-.26,-.395,-.087,-.395,.115)
       heart.bezierCurveTo(-.395,.335,-.14,.385,0,.191)
       heart.bezierCurveTo(.14,.385,.395,.335,.395,.115)
       heart.bezierCurveTo(.395,-.087,.09,-.26,0,-.34)
       mesh(g,new T.ExtrudeGeometry(heart,{depth:.088,bevelEnabled:true,bevelThickness:.084,bevelSize:.049,bevelSegments:7,curveSegments:24}),0xe1553b,0,0,0)
     }
     function coin(g,x,y,z,r,angle=0){
       const q=group(g,x,y,z);q.scale.setScalar(r);q.rotation.x=angle
       disc(q,ochre,0,0,0,1,.301)
       disc(q,gold,0,.028,0,.985,.283)
       for(const side of [-1,1])ring(q,brass,0,side*.163,0,.871,.094).rotation.x=pi/2
       disc(q,brass,0,.173,0,.707,.042)
       disc(q,gold,0,.2,0,.586,.025)
       return q
     }
     function stack(x,z,r,n){
       shadow(all,x,.044,z,r*1.31,r*1.31)
       for(let i=0;i<n;i++)coin(all,x+.022*Math.cos(i*3),.042+r*(.175+.366*i),z+.019*Math.sin(i),r)
     }
     function trees(){
       pine(-1.21,-.344,1.07);pine(1.02,-.762,.931);pine(1.294,-.28,.638)
       bush(.836,.805,.427);bush(-.94,.833,.574);bloom(-.779,.91);bloom(.947,.956)
     }
     function plate(g,c,x,y,z,r,h){
       return disc(g,c,x,y,z,r,h).rotation.x=pi/2
     }
     function stroke(g,c,pts,r){
       const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
       return mesh(g,new T.TubeGeometry(curve,64,r,16,false),c,0,0,0)
     }
     function shelter(){
       const g=group(all,.145,.046,-.14);g.rotation.y=.093
       const cabin=group(g);cabin.scale.set(1,.907,.928)
       box(cabin,walnut,0,.14,0,2,.199,1.62,.039)
       poly(cabin,[[-.881,.183],[-.881,1.262],[0,2.003],[.881,1.262],[.881,.183]],blue,0,0,-.671,1.36,.038)
       for(const dir of [-1,1]){
         for(let i=0;i<6;i++)box(cabin,0x325c74,dir*.592,.287+i*.176,.706,.533,.168,.046,.016)
         const pitch=group(cabin,0,2.096,0);pitch.rotation.z=-dir*.69
         box(pitch,ink,.733*dir,0,0,1.532,.171,1.893,.058)
         for(let j=0;j<7;j++)box(pitch,0x22506c,.729*dir,.101,.762-j*.25,1.508,.067,.225,.03)
         box(pitch,0x142e42,.742*dir,.045,.956,1.553,.228,.112,.052)
         box(pitch,0xeea14b,.737*dir,-.068,.926,1.527,.061,.103,.024)
         for(const [x,z,rot] of [[dir*.602,.75,0],[.932,dir*.316,pi/2]]){
           const win=group(cabin,x,.765,z);win.rotation.y=rot
           box(win,ink,0,0,0,.468,.629,.095,.048)
           box(win,0xffb037,0,0,.059,.378,.538,.054,.024).material.emissive.setHex(0x9e4700)
           box(win,walnut,0,0,.094,.028,.538,.045,.01)
           box(win,walnut,0,.069,.094,.385,.032,.051,.014)
           box(win,ochre,0,-.349,.05,.492,.083,.223)
         }
       }
       box(cabin,ink,0,2.178,0,.206,.219,1.983,.059)
       box(cabin,walnut,0,.764,.761,.607,1.077,.144,.054)
       box(cabin,0xffbc4b,0,.765,.812,.494,.973,.077,.018).material.emissive.setHex(0xe77100)
       const d=group(cabin,-.247,.244,.867);d.rotation.y=-1.272
       box(d,0xab562d,.227,.488,0,.449,.993,.117,.028)
       for(const y of [.258,.718])box(d,0xdb7738,.227,y,.06,.339,.396,.052,.019)
       orb(d,brass,.402,.472,.129,.045)
       plate(cabin,ink,0,1.517,.767,.225,.127)
       plate(cabin,gold,0,1.517,.839,.171,.041)
       for(const [y,z,w] of [[.184,1.007,.952],[.102,1.238,1.112]])box(cabin,0xb67844,0,y,z,w,.157,.291,.035)
       const m=group(all,-1.085,2.081,.313);m.rotation.set(-.263,.389,.156,'YXZ')
       const crescent=new T.Shape()
       crescent.moveTo(.15,.56)
       crescent.bezierCurveTo(-.79,.593,-.655,-.809,.469,-.272)
       crescent.bezierCurveTo(-.146,-.282,-.366,.203,.15,.56)
       relief(m,crescent,brass,0,0,0,.109,.045)
       pine(-1.22,-.287,.8);pine(1.24,-.521,.819);bush(-.95,.602,.521);bush(.955,.877,.371)
     }
     function rent(){
       const g=group(all,-.072,.18,-.298)
       g.rotation.y=.079
       const tag=[[-.827,0],[-.827,1.197],[0,1.956],[.827,1.197],[.827,0]]
       poly(g,tag,deep,0,0,-.207,.458,.078)
       poly(g,tag,teal,0,0,.284,.088,.064)
       for(const s of [-1,1]){
         stick(g,cream,[0,2.022,.368],[1.036*s,1.149,.368],.1)
         stick(g,0x133b48,[0,2.046,.112],[1.052*s,1.161,.112],.201)
       }
       const k=group(all,.491,1.231,.636);k.rotation.set(-.192,.372,.584,'YXZ');k.scale.setScalar(.915)
       ring(k,ochre,0,0,-.059,.438,.163)
       ring(k,gold,0,0,.03,.438,.167)
       ring(k,brass,0,0,.194,.435,.032)
       box(k,gold,-1.102,0,0,1.477,.302,.231,.063)
       box(k,brass,-1.159,.06,.124,1.157,.042,.023,.011)
       for(const x of [-1.71,-1.302])box(k,gold,x,-.213,0,.215,.408,.227,.058)
       stack(-1.028,.149,.367,3);stack(1.044,.365,.343,3);stack(.708,.944,.36,2)
       pine(-1.236,-.51,.939);pine(1.064,-.782,.804);bloom(-.703,.913)
     }
     function adapt(){
       const g=group(all,-.093,.053,-.55);g.rotation.y=-.26
       box(g,walnut,0,.208,0,1.939,.365,1.211,.064)
       box(g,0xf7d199,0,.994,0,1.846,1.253,1.127,.052)
       poly(g,[[-.879,1.543],[0,2.187],[.879,1.543]],0xf7d199,0,0,-.515,1.042,.044)
       for(const s of [-1,1]){
         const p=group(g,0,2.237,0);p.rotation.z=-s*.62
         box(p,walnut,s*.659,0,0,1.438,.179,1.55,.055)
         for(let i=0;i<5;i++)box(p,i%2?0xc35533:0xcb6438,s*(.181+i*.27),.079,0,.33,.168,1.539,.05).rotation.z=-s*.065
         box(p,scarlet,s*.676,.016,.768,1.414,.212,.111,.043)
       }
       box(g,0xab4328,0,2.327,0,.192,.203,1.583,.081)
       for(const [x,z,rot] of [[-.534,.577,0],[.926,0,pi/2]]){
         const frame=group(g,x,1.103,z);frame.rotation.y=rot
         box(frame,ivory,0,0,0,.576,.662,.102,.03)
         box(frame,blue,0,0,.051,.45,.546,.045)
         box(frame,ivory,0,0,.081,.038,.56,.044);box(frame,ivory,0,0,.081,.462,.038,.035)
         box(frame,copper,0,-.364,.039,.648,.086,.208)
       }
       box(g,cream,.278,1.007,.586,.878,1.277,.132,.03)
       box(g,deep,.278,.996,.65,.747,1.186,.102,.037)
       box(g,teal,.278,1.019,.698,.619,1.047,.052,.025)
       box(g,0x67b3ab,.278,1.239,.74,.473,.41,.046,.021)
       orb(g,gold,.499,.943,.775,.06)
       const ramp=group(g,.278,0,.674)
       for(let i=0;i<10;i++)box(ramp,0xeab472,0,.398-.037*i,.096+i*.132,1.001,.103,.13,.015).rotation.x=.273
       for(const s of [-1,1]){
         const x=s*.51
         box(ramp,walnut,x,.193,.697,.068,.164,1.385,.027).rotation.x=.273
         for(const f of [0,.5,1])box(ramp,teal,x,.445-.182*f,.11+1.212*f,.076,.862-.377*f,.076,.021)
         stick(ramp,deep,[x,.896,.084],[x,.518,1.371],.062)
       }
       pine(-1.159,-.34,1.057);pine(1.123,-.426,.827);bush(-1.028,.379,.573);bush(.864,.799,.476);bloom(1,.913)
     }
     function burial(){
       const g=group(all,-.036,.054,-.282);g.rotation.y=.114
       const stone=0xe8ddc4, granite=0x8e988e
       box(g,0x5f736f,0,.116,.069,2.008,.226,1.238,.065)
       box(g,0xb7b39f,0,.287,.056,1.825,.167,1.063,.044)
       box(g,0xcdc7b4,0,.407,.053,1.662,.116,.918,.035)
       const arch=new T.Shape()
       arch.moveTo(-.679,0);arch.lineTo(-.679,1.316)
       arch.bezierCurveTo(-.679,1.951,.679,1.951,.679,1.316)
       arch.lineTo(.679,0);arch.closePath()
       relief(g,arch,stone,0,.423,-.259,.465,.083)
       box(g,granite,0,.985,.312,.942,.496,.08,.039)
       box(g,blue,0,.985,.366,.853,.403,.066,.027)
       for(const x of [-.354,.354])for(const y of [.855,1.103])orb(g,gold,x,y,.411,.024)
       const sprig=group(g,-.194,1.397,.336);sprig.rotation.z=-.613
       stick(sprig,ochre,[0,0,0],[0,.467,0],.016)
       for(let i=0;i<3;i++)for(const s of [-1,1])orb(sprig,ochre,s*.074,.134+i*.11,0,.043,.103,.025).rotation.z=-.731*s
       function flower(x,y,z,r,color){
         const q=group(g,x,y,z);q.rotation.set(-.564,.329,.125,'YXZ')
         stick(g,forest,[x*.812,.104,z-.218],[x,y,z],.028)
         for(let i=0;i<8;i++){
           const a=i*pi/4
           orb(q,color,.628*r*Math.sin(a),.628*r*Math.cos(a),0,.309*r,.532*r,.25*r).rotation.z=-a
         }
         orb(q,gold,0,0,.119*r,.393*r,.393*r,.255*r)
       }
       for(let i=0;i<11;i++)leaf(g,-.848+i*.151,.046,1.065,.467+.213*Math.sin(i),.56+i%3*.21,i*2.4,i%2?forest:0x4f875d)
       for(const entry of [[-.748,.469,1.047,.209,ivory],[-.447,.644,.874,.211,ivory],[-.161,.399,1.126,.191,ivory],[.159,.574,.983,.182,ivory],[.476,.368,1.187,.225,ivory],[.734,.576,.961,.18,ivory]])flower(...entry)
       pine(-1.202,-.462,1.18);pine(1.114,-.721,1.294);pine(1.318,-.122,.779)
       bush(-1.14,.29,.686);bush(1.106,.524,.58)
     }
     function compensation(){
       trees()
       const g=group(all,-.051,.096,-.028);g.rotation.set(-.133,.169,0,'YXZ')
       const shield=new T.Shape()
       shield.moveTo(0,0)
       shield.bezierCurveTo(-.788,.334,-1.059,.947,-1.054,1.807)
       shield.bezierCurveTo(-.749,1.84,-.377,1.939,0,2.184)
       shield.bezierCurveTo(.377,1.939,.749,1.84,1.054,1.807)
       shield.bezierCurveTo(1.059,.947,.788,.334,0,0)
       for(const [color,depth,z,s] of [[ink,.28,-.18,1.03],[gold,.112,.116,1],[dark,.082,.27,.899],[blue,.053,.397,.822]]){
         const p=group(g,0,(1-s)*1.147,z);p.scale.setScalar(s)
         relief(p,shield,color,0,0,0,depth,.055)
       }
       love(g,0,1.25,.568,1.578)
       for (const s of [-1,1]){
         const q=group(g,s*.443,.116,.656)
         q.rotation.z=-s*.877;q.scale.set(.801,.801,.801)
         stick(q,ochre,[0,-.432,0],[0,.803,0],.031)
         for(let i=0;i<5;i++){
           for(const d of [-1,1])orb(q,gold,.101*d,i*.227-.106,0,.09,.198,.057).rotation.z=-.575*d
         }
       }
     }
     function pension(){
       trees()
       const jar=group(all,-.075,.066,-.165)
       // Fluted turquoise ceramic coin jar with a slot and gold coins.
       const side=[[.031,0],[.623,0],[.727,.033],[.851,.193],[.873,.329],[.873,1.102],[.82,1.292],[.674,1.41],[.637,1.517],[0,1.517]]
       mesh(jar,new T.LatheGeometry(side.map(([x,y])=>new T.Vector2(x,y)),96),teal,0,0,0)
       for(const h of [.106,1.357])ring(jar,deep,0,h,0,h>1?.733:.786,.058).rotation.x=pi/2
       disc(jar,0x9f5c29,0,1.508,0,.755,.169)
       for(let i=0;i<44;i++)disc(jar,ochre,.757*Math.sin(i*pi/22),1.518,.757*Math.cos(i*pi/22),.02,.124)
       disc(jar,gold,0,1.606,0,.789,.104,.764)
       disc(jar,brass,0,1.663,0,.659,.036)
       box(jar,walnut,0,1.691,0,1.147,.03,.195,.017)
       const c=coin(jar,0,1.987,0,.523,pi/2);c.rotation.z=.098
       const badge=group(jar,.172,.742,.794);badge.rotation.y=.198
       plate(badge,deep,0,0,0,.503,.163)
       plate(badge,cream,0,0,.086,.432,.121)
       stick(badge,forest,[0,-.247,.161],[0,.131,.161],.027)
       for (const s of [-1,1])orb(badge,0x477743,s*.129,.119+.042*s,.162,.1,.198,.043).rotation.z=-s*.789
       stack(-.579,.947,.331,3);stack(1.022,.465,.346,5);stack(.68,.974,.318,2)
     }
     function decision(){
       trees()
       const g=group(all,-.166,.048,-.063);g.rotation.set(-.071,.097,0,'YXZ')
       box(g,ochre,0,.733,0,2.351,1.43,.366,.097)
       poly(g,[[-1.118,1.339],[0,2.198],[1.118,1.339]],0xcf8440,0,0,-.16,.132,.042)
       const paper=group(g,-.034,1.284,.143);paper.rotation.z=-.081
       box(paper,ivory,0,0,0,1.981,1.751,.154,.053)
       box(paper,deep,-.32,.636,.08,.945,.126,.037,.018)
       for(const [i,y] of [.374,.15,-.076,-.302].entries())box(paper,0x709296,i%2?-.132:0,y,.084,i%2?1.291:1.568,.061,.029,.013)
       for(const s of [-1,1])poly(g,[[s*1.129,.068],[s*1.129,1.372],[-s*.381,.123]],0xeab461,0,0,.236,.099,.048)
       poly(g,[[-1.099,.084],[0,.958],[1.099,.084]],0xf4c46e,0,0,.373,.139,.053)
       const m=group(all,.488,1.287,.762);m.rotation.set(-.201,.326,.635,'YXZ')
       stick(m,ink,[0,-.631,0],[0,-1.453,0],.14)
       stick(m,deep,[0,-.942,0],[0,-1.444,0],.165)
       disc(m,gold,0,-.78,0,.163,.113)
       ring(m,ink,0,0,0,.631,.117)
       ring(m,teal,0,0,.044,.607,.09)
       ring(m,gold,0,0,.063,.527,.032)
       const glass=disc(m,0x94dcd9,0,0,.052,.503,.048)
       glass.rotation.x=pi/2;glass.material.transparent=true;glass.material.opacity=.393;glass.castShadow=false
       stroke(m,0xf2ffff,[[-.245,.339,.079],[-.103,.409,.08],[.105,.404,.079]],.033)
     }
     function bill(){
       trees()
       const g=group(all,-.144,.104,-.21);g.rotation.set(-.078,.149,0,'YXZ')
       box(g,blue,0,1.081,0,1.942,2.161,.328,.131)
       box(g,teal,0,1.099,.167,1.854,2.089,.181,.083)
       const pts=[[-.817,2.043],[.817,2.043],[.817,.129]]
       for(let i=1;i<=13;i++)pts.push([.817-i*1.634/13,.129-(i%2?.087:0)])
       poly(g,pts,ivory,0,0,.283,.106,.026)
       box(g,ochre,0,2.074,.242,.869,.416,.229,.073)
       box(g,gold,0,2.113,.301,.777,.311,.191,.075)
       box(g,deep,-.409,1.546,.437,.201,.554,.087,.03)
       box(g,deep,-.409,1.546,.437,.551,.201,.088,.026)
       for (const y of [1.652,1.437])box(g,0x618a8a,.278,y,.423,.657,.089,.041,.02)
       for (const y of [1.071,.861,.651]){
         box(g,0x9b9e88,-.296,y,.413,.783,.077,.034,.012)
         box(g,0xa0aa99,.454,y,.413,.348,.077,.034,.012)
       }
       box(g,deep,-.299,.386,.416,.795,.099,.047,.02)
       const m=group(all,.836,.744,.765);m.rotation.set(-.092,.213,-.1,'YXZ')
       for(const d of [-1,1]){
         stroke(m,0xa6b8b7,[[0,.12,0],[d*.291,.234,0],[d*.422,.714,0],[d*.293,.898,0]],.067)
         orb(m,ink,d*.289,.898,0,.099)
       }
       stroke(m,deep,[[0,.255,0],[0,-.142,.02],[-.13,-.459,.101],[-.559,-.524,.192],[-.804,-.371,.209],[-.886,-.07,.211]],.085)
       plate(m,ink,-.867,.012,.226,.286,.182)
       plate(m,0xb4d1cc,-.867,.012,.324,.208,.078)
       plate(m,teal,-.867,.012,.379,.119,.052)
     }
     function debt(){
       trees()
       const g=group(all,-.127,.122,-.317);g.rotation.set(-.117,.091,0,'YXZ')
       box(g,deep,0,.931,0,2.197,1.851,.438,.147)
       box(g,cream,0,.947,.192,2.143,1.871,.252,.112)
       box(g,ivory,0,.961,.287,2.089,1.823,.157,.069)
       box(g,0xcc5333,0,1.684,.265,2.207,.517,.282,.106)
       for(const x of [-.668,0,.668]){
         orb(g,walnut,x,1.684,.402,.111,.106,.047)
         ring(g,gold,x,1.876,.205,.289,.055).rotation.y=pi*.432
       }
       for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(g,i===j+1?teal:0xd1c3a8,-.766+i*.381,1.172-j*.361,.381,.246,.215,.062,.029)
       stack(-.978,.64,.352,4);stack(.998,.556,.362,7);stack(.618,.984,.329,4)
       const c=coin(all,-.219,.571,.958,.554,pi*.407);c.rotation.z=-.151
     }
     const scenes={shelter,rent,adapt,burial,compensation,pension,decision,bill,debt}
     scenes[file]()
     // Tight consistent orthographic framing of each model, with transparent trim.
     scene.updateMatrixWorld();camera.updateMatrixWorld()
     const limits=new T.Box3(), v=new T.Vector3(), mtx=new T.Matrix4()
     all.traverse(o=>{
       if(!o.geometry||o.material.transparent)return
       mtx.multiplyMatrices(camera.matrixWorldInverse,o.matrixWorld)
       const positions=o.geometry.attributes.position
       for(let i=0;i<positions.count;i++)limits.expandByPoint(v.fromBufferAttribute(positions,i).applyMatrix4(mtx))
     })
     const span=limits.getSize(new T.Vector3()), center=limits.getCenter(new T.Vector3())
     const h=Math.max(span.x,span.y)*.56
     Object.assign(camera,{left:center.x-h,right:center.x+h,top:center.y+h,bottom:center.y-h})
     camera.updateProjectionMatrix()
     renderer.render(scene,camera)
     const img=renderer.domElement.toDataURL('image/webp',.94)
     const c=document.createElement('canvas'); c.width=c.height=512
     const cx=c.getContext('2d')
     const decoded=new Image();decoded.src=img;await decoded.decode();if(decoded.naturalWidth!==512||decoded.naturalHeight!==512||!img.startsWith('data:image/webp;'))throw Error('format');cx.drawImage(decoded,0,0)
     document.body.append(c,c.cloneNode())
     document.body.lastChild.style.width='64px';document.body.lastChild.style.height='64px'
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
 await p.setViewportSize({width:1108,height:820})
 await p.screenshot({path:join(out,'outcomes-preview.png')})
}finally{await b.close()}
