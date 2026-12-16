import {NextResponse, type NextRequest} from 'next/server'

export function proxy(request: NextRequest) {
  const host = request.headers.get('host')
  const origin = request.headers.get('origin')
  if (!host || !/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host) ||
      (origin && origin !== 'http://' + host) || request.headers.get('x-forwarded-host') && request.headers.get('x-forwarded-host') !== host) {
    return new NextResponse('Local preview only', {status:403})
  }
  return NextResponse.next()
}
