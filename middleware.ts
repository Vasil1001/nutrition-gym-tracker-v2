import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - _next/webpack-hmr (dev hot reload websocket)
     * - .well-known (browser / devtools metadata probes)
     * - favicon.ico (favicon file)
     * - static asset extensions (images, fonts, etc.)
     */
    '/((?!_next/static|_next/image|_next/webpack-hmr|\\.well-known|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff|woff2|ttf|otf)$).*)'
  ]
}
