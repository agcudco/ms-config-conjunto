import { NextRequest, NextResponse } from 'next/server';
export function middleware(request: NextRequest) {
    const path = request.nextUrl.pathname;
    if (!request.cookies.get('access_token')) return NextResponse.redirect(new URL('/auth/login', request.url));
    if (path !== '/' && path !== '/roles' && !request.cookies.get('selected_role')) return NextResponse.redirect(new URL('/roles', request.url));
    return NextResponse.next();
}
export const config = { matcher: ['/roles', '/modulo', '/conjunto/:path*', '/admin/:path*', '/residente/:path*', '/finanzas/:path*'] };
