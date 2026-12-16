export type Match={id:string,reason:string,routeId?:string}
type Route={id:string,name:string}
export type Family={
  id:string,name:string,category:string,authority:string,priority:string,
  question:string,unsure:string,url:string,warning:string,hold:boolean,
  unresolved:string[],routes:Route[]
}
export type Guidance={
  id:string,sources:{url:string,title:string}[],
  routes:(Route&{url:string,screen?:string,action?:string})[],
  documents?:string,timing?:string,interaction?:string,review?:string,value?:string
}
