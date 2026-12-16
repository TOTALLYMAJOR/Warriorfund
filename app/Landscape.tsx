// Original layered park illustration. Fixed coordinates keep server and client output identical.
function Forest({x,y,count,step,size,color,slope=0}:{x:number,y:number,count:number,step:number,size:number,color:string,slope?:number}){
 return <g fill={color}>{Array.from({length:count},(_,i)=>{
 const height=size*(.48+.52*Math.abs(Math.sin(i*21.28+6)))
 return <use key={i} href="#fir" transform={'translate('+(x+i*step)+' '+(y+i*slope+Math.sin(i*.8)*4)+') scale('+(height/100)+')'}/>
 })}</g>
}
export default function Landscape(){
 return <svg className="landscape" viewBox="0 0 900 460" aria-hidden="true" preserveAspectRatio="xMaxYMax meet">
 <defs>
 <linearGradient id="sky" x2="0" y2="1"><stop stopColor="#cee8e6"/><stop offset=".67" stopColor="#fff2d6"/></linearGradient>
 <linearGradient id="mist"><stop stopColor="white" stopOpacity="0"/><stop offset=".43" stopColor="white"/></linearGradient>
 <mask id="fade"><rect width="900" height="460" fill="url(#mist)"/></mask>
 <linearGradient id="lake" x2="0" y2="1"><stop stopColor="#99d3c6"/><stop offset="1" stopColor="#438f93"/></linearGradient>
 <path id="fir" d="M0-100l-5 22 3-1-8 16 5-2-8 13 6-1-10 17 8-3-12 19 10-3-13 18 21-4V0h6v-9l21 4-13-18 10 3-12-19 8 3-10-17 6 1-8-13 5 2-8-16 3 1Z"/>
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".65" numOctaves="3" stitchTiles="stitch"/></filter>
 </defs>
 <g mask="url(#fade)">
 <path fill="url(#sky)" d="M0 0H900V460H0Z"/>
 <circle cx="599" cy="138" r="78" fill="#ffc575"/>
 <g fill="#fffdf1"><path d="M128 136h385q-18-11-64-9-25-32-62-19-29-51-80-8-49-10-74 25Z"/><path d="M662 85h238V42l-59 15q-37-23-64 13-44-10-55 10Z"/><path d="m456 152 240 2-33-6-61 1-22-4Z"/></g>
 <path fill="#92beba" d="m0 224 220-60 100 26 124-49 81 53 49-15 28 5 107-54 94 68 97-16v278H0Z"/>
 <path fill="#518d95" d="m0 242 207-46 74 5 36-29 36 12 62-34 24-28 33 18 17-6 29 22 76 52 75 17 61-56 81-56 89 42v305H0Z"/>
 <path fill="#326779" d="m439 122 13 32 31 12 13 21 53 16 45 5-76-52-29-22-17 6Z"/>
 <path fill="#fff8e4" d="m382 168 33-18 24-28 33 18 17-6 29 22 22 16-40-14-8-9-14 9-31-15 14 23-22-14-12 3 5-15Z"/>
 <path fill="#287879" d="m0 202 210-10 73 24 50-14 71 28 102-11 76 19 42-11 46-23 76-8 154-64v210H0Z"/>
 <path fill="#155760" d="M900 147 728 217l-51 5-95 42H390l-100-38-73 17L0 195v128h900Z"/>
 <Forest x={612} y={259} count={65} step={5} size={36} slope={-1.65} color="#155760"/>
 <Forest x={221} y={233} count={51} step={5} size={35} slope={.83} color="#155760"/>
 <path fill="url(#lake)" d="M0 268h900v192H0Z"/>
 <path fill="#d2ebe0" d="M252 270h449l-187 5 113 5-214-2Zm307 19 151 4-195 2Zm-198 9 154 4-215 2Zm162 19 242 3-134 3Z"/>
 <path fill="#f8e9bd" d="m534 277 81 1-65 2Zm-14 7 87 1-104 2Zm-18 6 65 1-74 2Zm-33 20 113 1-96 4Z"/>
 <path fill="#114b50" d="M900 204 770 286 656 304l150 9 94 10ZM128 233l187 46 127 8-209 3Z"/>
 <Forest x={709} y={299} count={28} step={7} size={86} slope={-2.2} color="#114b50"/>
 <path fill="#438572" d="M0 301q240-6 439 31l120 17 341-23v134H0Z"/>
 <path fill="#184f4b" d="M0 371q201-62 443-25l159 39 298-80v155H0Z"/>
 <Forest x={273} y={355} count={25} step={7} size={56} color="#184f4b"/>
 <path fill="#0d3740" d="M900 289q-128 28-202 66T444 401L201 460h699Z"/>
 <Forest x={638} y={401} count={32} step={10} size={87} slope={-2.2} color="#0d3740"/>
 <g fill="#0c3540"><use href="#fir" transform="translate(785 390) scale(2.18)"/><use href="#fir" transform="translate(856 389) scale(3.5)"/><use href="#fir" transform="translate(900 372) scale(2.55)"/></g>
 <path fill="#86a775" d="M0 350q220-42 408 15t281 53l211 42H0Z"/>
 <path fill="#f5d49b" d="M394 342q169 10 88 33T578 460H383q-39-56 57-79t-46-39"/>
 <path fill="#295e53" d="M0 370q320-8 408 90H0Zm900 15-162 12-193 29 94 34h261Z"/>
 <Forest x={825} y={458} count={7} step={15} size={170} color="#102f3b"/>
 <g fill="none" stroke="#16495a" strokeWidth="3" strokeLinecap="round"><path d="M510 83q11-1 17 7 4-10 15-12M554 58q8-1 13 5 4-7 11-8M479 73q6 0 10 4 3-5 8-6"/></g>
 <rect width="900" height="460" filter="url(#grain)" opacity=".12" style={{mixBlendMode:'multiply'}}/>
 </g></svg>
}
