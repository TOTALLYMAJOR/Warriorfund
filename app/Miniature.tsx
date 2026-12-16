export default function Miniature({index, records=false}:{index:number, records?:boolean}) {
  return <span aria-hidden="true" className={records ? "miniature recordArt" : "miniature"} style={{
    backgroundPosition:(index%3)*50+'% '+Math.floor(index/3)*50+'%',
    viewTransitionName:(records?'record-':'landmark-')+index
  }}/>
}
