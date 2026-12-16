import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

// Y is up. One model unit equals one fifth of the compass radius.
export function createTerrain(canvas:HTMLCanvasElement, start:number, links:NodeListOf<HTMLAnchorElement>) {
 const scene=new T.Scene()
 const camera=new T.OrthographicCamera(-6,6,4.5,-4.5,.1,70)
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 const sun=new T.DirectionalLight(0xffebc8,2.45)
 sun.castShadow=true
 sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{near:1,far:35,left:-7,right:7,top:7,bottom:-7})
 sun.shadow.normalBias=.012
 sun.shadow.bias=-.00025
 scene.add(sun,new T.HemisphereLight(0xf4ffff,0x9bbac5,1.65))
 const model=new T.Group()
 scene.add(model)
 const materials=new Map<string,T.MeshStandardMaterial>()
 const batches=new Map<T.Material,T.BufferGeometry[]>()
 function finish(geometry:T.BufferGeometry,shade:string,x=0,y=0,z=0,ry=0){
   if(!materials.has(shade)) materials.set(shade,new T.MeshStandardMaterial({
    color:shade,metalness:shade===gold ? .38 : .04,roughness:shade===gold ? .33 : .8
   }))
   const material=materials.get(shade)!
   if(!batches.has(material)) batches.set(material,[])
   geometry.rotateY(ry).translate(x,y,z)
   const flat=geometry.index?geometry.toNonIndexed():geometry
   if(flat!==geometry)geometry.dispose()
   batches.get(material)!.push(flat)
 }
 const gold='#d89735',deep='#0c3842',cream='#ffefd2'
 const disc=(r:number,h:number,y:number,c:string)=>finish(new T.CylinderGeometry(r,r,h,128),c,0,y)
 const block=(x:number,y:number,z:number,w:number,h:number,d:number,c:string,a=0)=>finish(new T.BoxGeometry(w,h,d),c,x,y,z,a)
 disc(4.94,.18,-.61,deep)
 disc(5,.065,-.485,gold)
 disc(4.99,.32,-.30,'#104853')
 disc(5,.06,-.115,gold)
 disc(4.97,.10,-.04,deep)
 disc(4.69,.05,.002,'#40a8a4')
 for(let i=0;i<120;i++){
   const a=i*Math.PI/60
   block(4.83*Math.sin(a),.017,4.83*Math.cos(a),.022,.013,i%5===0?.21:.072,i%5===0?cream:gold,a)
 }
 // Cut-paper contour rings, with a constant edge profile at each height.
 function contour(x:number,z:number,w:number,d:number,base:number,h:number,seed:number,c:string){
   const shape=new T.Shape()
   for(let i=0;i<88;i++){
     const a=i*Math.PI/44
     const r=1+.078*Math.cos(3*a+seed)+.035*Math.sin(6*a+seed)+.027*Math.sin(9*a-seed)+.014*Math.sin(16*a+seed)
     const u=w*r*Math.cos(a),v=d*r*Math.sin(a)
     if(i===0)shape.moveTo(u,v)
     else shape.lineTo(u,v)
   }
   shape.closePath()
   const geometry=new T.ExtrudeGeometry(shape,{depth:h,bevelSize:.017,bevelThickness:.014,bevelSegments:1})
   finish(geometry.rotateX(-Math.PI/2),c,x,base,z)
 }
 const greens=['#155859','#1b6861','#227969','#348975','#539c82','#75ae90','#9bbda0']
 const land=['#2c786c','#549879','#8ab886','#b6c98e']
 for(let i=0;i<4;i++)contour(0,-.27,4.13-i*.11,3.79-i*.13,.04+i*.095,.085,2,land[i])
 function peak(x:number,z:number,w:number,d:number,h:number,count:number,seed:number,lean:number){
   for(let i=0;i<count;i++){
    const t=i/count, k=Math.pow(1-t,.86)
    contour(x+lean*t,z-t*.28,w*k,d*k,.29+i*h/count,h/count-.013,seed+t*.75,
      t>.77?'#f6f1db':t>.69?'#c6d9c4':greens[Math.floor(t*9)])
   }
 }
 peak(-1.95,-1.47,1.84,1.55,2.22,15,1.8,-.29)
 peak(1.78,-1.15,1.91,1.79,2.72,18,4.8,.45)
 peak(.12,-1.65,2.05,1.91,3.52,23,1,-.16)
 peak(-3.06,.25,.83,.95,.76,6,4,.03)
 peak(2.97,.34,.85,1.04,.81,6,1,.2)
 // A small lagoon and contrasting contour lines around the shore.
 contour(-.38,1.25,1.21,.77,.425,.035,.7,'#f6dd9b')
 contour(-.38,1.25,1.12,.68,.461,.02,.7,'#58bdba')
 contour(-.38,1.25,.91,.51,.486,.012,.7,'#288f94')
 for(let i=0;i<9;i++)block(-.75+.44*Math.sin(i*2),.505,1+i*.068,.10+(i%3)*.1,.007,.012,'#a4ddd3')
 let state=758
 const random=()=>((state=state*16807%2147483647)/2147483647)
 function pine(x:number,y:number,z:number,h:number){
   finish(new T.CylinderGeometry(.022,.034,h*.55,6),'#63472d',x,y+h*.27,z)
   for(let j=0;j<3;j++)finish(new T.ConeGeometry(h*(.224-j*.037),h*.50,8),[deep,'#115551','#167161'][j],x,y+h*(.45+j*.18),z)
 }
 for(const [x,z,n] of [[-2.68,1.29,10],[-1.72,.19,9],[1.5,.16,11],[2.55,1.32,8],[1.22,2.18,8],[-1.27,2.45,6],[-.08,.26,7]]){
  for(let i=0;i<n;i++)pine(x+(random()-.5)*.88,.414,z+(random()-.5)*.48,.35+random()*.76)
 }
 // Cabin with a pitched roof, porch, window panes and chimney.
 block(-1.86,.77,1.43,.99,.72,.81,cream)
 finish(new T.CylinderGeometry(.55,.55,.82,3,Math.PI/2).rotateX(Math.PI/2),'#f1c785',-1.86,1.1,1.43)
 for(const side of [-1,1]){
   finish(new T.BoxGeometry(.87,.08,1.04).rotateZ(-side*.76),'#b64d2d',-1.86+side*.303,1.27,1.43)
   block(-1.86+side*.314,.82,1.85,.17,.21,.035,deep)
 }
 block(-1.83,.683,1.855,.20,.49,.04,'#90512e')
 block(-2.19,1.416,1.29,.144,.47,.17,deep)
 block(-1.83,.48,1.95,.69,.089,.22,'#bd8340')
 // Van and lighthouse.
 block(.08,.66,2.56,.91,.32,.44,'#faf4e1')
 block(.01,.87,2.56,.73,.22,.425,'#faf4e1')
 for(const x of [-.255,.008,.27])block(x,.866,2.785,.192,.138,.022,'#153d4e')
 for(const x of [-.21,.35])for(const z of [2.33,2.79]){
   finish(new T.CylinderGeometry(.136,.136,.079,16).rotateX(Math.PI/2),deep,x,.56,z)
   finish(new T.CylinderGeometry(.061,.061,.085,16).rotateX(Math.PI/2),cream,x,.56,z)
 }
 for(let i=0;i<5;i++)finish(new T.CylinderGeometry(.278-i*.029,.307-i*.029,.236,20),i%2?'#c55330':cream,1.87,.552+i*.236,1.26)
 finish(new T.CylinderGeometry(.29,.29,.075,24),deep,1.87,1.66,1.26)
 finish(new T.CylinderGeometry(.18,.18,.255,16),gold,1.87,1.814,1.26)
 finish(new T.ConeGeometry(.29,.212,16),deep,1.87,2.045,1.26)
 block(-.06,4.09,-1.93,.04,1.05,.04,deep)
 block(.21,4.45,-1.93,.51,.29,.055,'#e35429')
 const trail=new T.CatmullRomCurve3([[-1.84,2.02],[-1.38,2.18],[-.89,2.10],[0,2.56],[.87,2.79],[1.88,2.07],[1.87,1.26],[1.12,.86],[.7,.44]].map(([x,z])=>new T.Vector3(x,.454,z)))
 finish(new T.TubeGeometry(trail,110,.097,8,false),cream)
 finish(new T.TubeGeometry(trail,110,.052,8,false),gold,0,.058)
 for(const [material,parts] of batches){
   const mesh=new T.Mesh(mergeGeometries(parts),material)
   mesh.castShadow=true
   mesh.receiveShadow=true
   model.add(mesh)
   for(const part of parts)part.dispose()
 }
 batches.clear()
 const stops=[[-1.85,1.82,1.43],[.08,1.14,2.56],[1.87,2.34,1.26],[.19,4.84,-1.93]]
 const screen=new T.Vector3()
 const marker=new T.Group()
 const bead=new T.Mesh(new T.SphereGeometry(.125,20,16),new T.MeshBasicMaterial({color:0xffaf24}))
 const ring=new T.Mesh(new T.TorusGeometry(.211,.034,8,40),new T.MeshBasicMaterial({color:0xffffff}))
 marker.add(bead,ring)
 scene.add(marker)
 let active=start, width=1,height=1
 function draw(position:number,tilt:number){
   active=position
   const lower=Math.min(2,Math.floor(position)),t=position-lower
   const yaw=[.42,-.12,-.65,.08]
   const angle=yaw[lower]*(1-t)+yaw[lower+1]*t+tilt*.18
   camera.position.set(14*Math.sin(angle),10.6+position*.68,14*Math.cos(angle))
   camera.lookAt(0,1.04,0)
   sun.position.set(-6+position*3,10,5)
   const p=stops[lower],q=stops[lower+1]
   marker.position.set(p[0]*(1-t)+q[0]*t,p[1]*(1-t)+q[1]*t+Math.sin(t*Math.PI)*.8,p[2]*(1-t)+q[2]*t)
   marker.quaternion.copy(camera.quaternion)
   renderer.render(scene,camera)
   links.forEach((link,i)=>{
     screen.fromArray(stops[i]).project(camera)
     link.style.transform='translate('+((1+screen.x)*width/2-22)+'px,'+((1-screen.y)*height/2-22)+'px)'
   })
 }
 function resize(){
   width=canvas.clientWidth
   height=canvas.clientHeight
   if(!width||!height)return
   const half=Math.max(5.57,4.65*width/height)
   camera.left=-half;camera.right=half
   camera.top=half*height/width;camera.bottom=-camera.top
   camera.updateProjectionMatrix()
   renderer.setPixelRatio(Math.min(1.75,devicePixelRatio))
   renderer.setSize(width,height,false)
   draw(active,0)
 }
 const observer=new ResizeObserver(resize)
 observer.observe(canvas)
 resize()
 return {draw,dispose(){
  observer.disconnect()
  for(const child of model.children)if(child instanceof T.Mesh)child.geometry.dispose()
  for(const material of materials.values())material.dispose()
  for(const m of [bead,ring]){m.geometry.dispose();m.material.dispose()}
  sun.shadow.dispose()
  renderer.dispose()
 }}
}
