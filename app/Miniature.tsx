export default function Miniature({index}:{index:number}) {
  return <span aria-hidden="true" className="miniature" style={{
    backgroundPosition:(index%3)*50+'% '+Math.floor(index/3)*50+'%',
    viewTransitionName:'landmark-'+index
  }}/>
}
