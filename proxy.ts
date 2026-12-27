import {NextResponse, type NextRequest} from 'next/server.js'

import {createHash,timingSafeEqual} from 'node:crypto'

const betaHost = 'financialcopilot.mbmapps.com'

export function proxy(request: NextRequest) {
  const host = request.headers.get('host')
  const origin = request.headers.get('origin')
  if (process.env.VERCEL || process.env.WF_HOSTED === '1' || process.env.NEXT_PUBLIC_WF_HOSTED === '1') {
    const headers = {'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow, noarchive'}
    const digest = process.env.WF_PREVIEW_DIGEST?.trim()
    const site = process.env.WF_SITE_HOST ?? 'warriorfund.mbmapps.com'
    const beta = process.env.WF_PUBLIC_BETA === '1'
    if (process.env.WF_HOSTED !== '1' || process.env.CHECKOUT_MODE !== 'disabled' ||
        host !== site || !['warriorfund.mbmapps.com',betaHost].includes(site) ||
        request.headers.get('x-forwarded-proto') !== 'https' ||
        (origin && origin !== 'https://' + host)) {
      return new NextResponse(null,{status:403,headers})
    }
    if (beta) {
      if (site !== betaHost || digest) return new NextResponse(null,{status:403,headers})
      if (/^\/(support|checkout)(\/|$)/.test(request.nextUrl.pathname))
        return new NextResponse(null,{status:404,headers})
    } else {
      if (!digest || !/^[a-f0-9]{64}$/.test(digest)) return new NextResponse(null,{status:403,headers})
      const supplied = createHash('sha256').update(request.headers.get('authorization') ?? '').digest()
      if (!timingSafeEqual(supplied,Buffer.from(digest,'hex'))) {
        return new NextResponse('Private preview. Ask the organizer for access.',{
          status:401,headers:{...headers,'WWW-Authenticate':'Basic realm="Warriorfund preview"'}
        })
      }
    }
    if (!['GET','HEAD'].includes(request.method) || /^\/(api|owner)(\/|$)/.test(request.nextUrl.pathname)) {
      return new NextResponse(null,{status:404,headers})
    }
    const clean = new Headers(request.headers)
    clean.delete('authorization')
    return NextResponse.next({request:{headers:clean},headers})
  }
  if (!host || !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ||
      (origin && origin !== 'http://' + host) || request.headers.get('x-forwarded-host') && request.headers.get('x-forwarded-host') !== host) {
    return new NextResponse('Local preview only', {status:403})
  }
  return NextResponse.next()
}
