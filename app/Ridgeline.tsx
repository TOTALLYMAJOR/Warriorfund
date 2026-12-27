export default function Ridgeline(){
  return <picture className="ridgeline" aria-hidden="true">
   <source media="(max-width:500px)" sizes="100vw"
     srcSet="/ridgeline-phone-480.webp 480w, /ridgeline-phone-800.webp 800w, /ridgeline-phone-1280.webp 1280w, /ridgeline-phone-1600.webp 1600w"/>
   <img alt="" fetchPriority="high" width={3840} height={793} src="/ridgeline-1600.webp"
     sizes="(max-width:760px) 100vw, (max-width:1150px) 1440px, (max-width:1840px) 1840px, 100vw"
     srcSet="/ridgeline-960.webp 960w, /ridgeline-1600.webp 1600w, /ridgeline-1920.webp 1920w, /ridgeline-2880.webp 2880w, /ridgeline-3840.webp 3840w"/>
 </picture>
}
