import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require the user to be authenticated
const PROTECTED_ROUTES = ['/', '/subscriptions', '/add', '/analytics', '/settings', '/calendar', '/donation'];

// Routes that are only accessible to unauthenticated users (redirect to dashboard if logged in)
const AUTH_ROUTES = ['/login', '/signup', '/forgot-password'];

function isProtected(pathname: string) {
  return PROTECTED_ROUTES.some((route) =>
    route === '/' ? pathname === '/' : pathname === route || pathname.startsWith(`${route}/`)
  );
}

function isAuthRoute(pathname: string) {
  return AUTH_ROUTES.some((route) => pathname === route || pathname.startsWith(`${route}/`));
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Read Supabase session cookie — Supabase stores the session as a cookie
  // named `sb-<project-ref>-auth-token` or as `supabase-auth-token`
  const hasSession = request.cookies.getAll().some(
    (c) =>
      (c.name.startsWith('sb-') && c.name.endsWith('-auth-token')) ||
      c.name === 'supabase-auth-token'
  );

  // If the user is NOT logged in and tries to access a protected route → redirect to login
  if (isProtected(pathname) && !hasSession) {
    const loginUrl = new URL('/login', request.url);
    // Preserve the intended destination so we can redirect back after login
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // If the user IS logged in and tries to access auth pages → redirect to dashboard
  if (isAuthRoute(pathname) && hasSession) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Run on all routes except Next.js internals, static files, and API routes
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|logo.png|manifest.json|sw.js|workbox-.*|ads.txt|api/).*)',
  ],
};
