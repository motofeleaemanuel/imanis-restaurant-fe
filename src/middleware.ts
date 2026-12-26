import createMiddleware from 'next-intl/middleware';
import { NextRequest, NextResponse } from 'next/server';
import { isOnHoliday, reopening } from './components/holiday/schedule';
import { routing } from './i18n/routing';

const localize = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const closed = isOnHoliday();
  if (pathname === '/api' || pathname.startsWith('/api/')) {
    if (!closed) return NextResponse.next();
    return NextResponse.json({ error: 'Closed for holidays' }, {
      status: 503,
      headers: {
        'Cache-Control': 'no-store',
        'Retry-After': new Date(reopening).toUTCString(),
      },
    });
  }

  // Keep next-intl's locale negotiation, cookies and redirects. Route all pages
  // to a separate entry point so no restaurant page data is rendered or sent.
  const response = localize(request);
  if (closed && response.ok) {
    const url = request.nextUrl.clone();
    url.pathname = '/holiday';
    response.headers.set('x-middleware-rewrite', url.href);
    response.headers.set('Cache-Control', 'no-store');
  }
  return response;
}

export const config = {
  matcher: ['/api/:path*', '/((?!api|trpc|_next|_vercel|.*\\..*).*)']
};
