type Scene = 'letter'|'home'|'van'|'care'
const sources=(name:string,widths:number[])=>widths.map(w=>`/help/${name}-${w}.webp ${w}w`).join(', ')

export default function Ridgeline({scene='letter'}:{scene?:Scene}){
  return <picture className="ridgeline" aria-hidden="true">
    <source media="(max-width:500px)" sizes="100vw" srcSet={sources(scene+'-phone',[480,800,1280])}/>
    <img alt="" fetchPriority="high" width={3840} height={1270} src={`/help/${scene}-1600.webp`}
      sizes="100vw" srcSet={sources(scene,[960,1600,2400,3840])}/>
  </picture>
}
