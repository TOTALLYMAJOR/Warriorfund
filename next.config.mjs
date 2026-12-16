if (!['mock','disabled'].includes(process.env.CHECKOUT_MODE ?? 'mock') || process.env.VERCEL) {
  throw new Error('Local preview only. Use mock or disabled checkout.')
}
export default {
  devIndicators: false, poweredByHeader:false,
  experimental:{cpus: 3},
  async headers(){
    return [{source:'/:path*',headers:[
      {key:'X-Robots-Tag',value:'noindex, nofollow, noarchive'},
      {key:'Referrer-Policy',value:'no-referrer'},
      {key:'X-Content-Type-Options',value:'nosniff'},
      {key:'X-Frame-Options',value:'DENY'},
      {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
      {key:'Content-Security-Policy',value:"default-src 'self'; connect-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'"+(process.env.NODE_ENV==='development'?" 'unsafe-eval'":"")+"; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"}
    ]}]
  }
}
