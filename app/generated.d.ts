declare module '*federal-catalog.generated.json' {
  const catalog:{asOf:string,families:import('./federal').Family[]}
  export default catalog
}

declare module '*federal-guidance.generated.json' {
  const guidance:Record<string,import('./federal').Guidance>
  export default guidance
}
