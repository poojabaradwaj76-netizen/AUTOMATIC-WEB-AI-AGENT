import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Check if user is logged in
  const currentUser = request.cookies.get('currentUser')?.value;

  // Allow auth pages without login
  if (pathname === '/login' || pathname === '/signup') {
    if (currentUser) {
      // Redirect to dashboard if already logged in
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    return NextResponse.next();
  }

  // Protect dashboard route
  if (pathname === '/dashboard' || pathname.startsWith('/dashboard/')) {
    if (!currentUser) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/login', '/signup', '/dashboard/:path*', '/'],
};
