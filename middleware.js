import { NextResponse } from 'next/server';

function decodeJwt(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(decoded);
  } catch (error) {
    return null;
  }
}

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Retrieve the auth token cookie
  const tokenCookie = request.cookies.get('auth_token');
  const token = tokenCookie?.value;
  const user = token ? decodeJwt(token) : null;

  // Check if token is expired
  const isExpired = user && user.exp && Date.now() >= user.exp * 1000;

  // Path groups
  const isUserPath = pathname.startsWith('/user');
  const isStaffPath = pathname.startsWith('/staff');
  const isAdminPath = pathname.startsWith('/admin');
  const isProfilePath = pathname.startsWith('/profile');
  const isAuthPath = pathname.startsWith('/login') || pathname.startsWith('/signup');

  // If user is not authenticated or token is expired
  if (!user || isExpired) {
    // If trying to access protected paths, redirect to login
    if (isUserPath || isStaffPath || isAdminPath || isProfilePath) {
      const loginUrl = new URL('/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
  } else {
    // User is authenticated
    
    // Redirect authenticated users away from login/signup to their dashboard
    if (isAuthPath) {
      if (user.role === 'admin') {
        return NextResponse.redirect(new URL('/admin/dashboard', request.url));
      } else if (user.role === 'staff') {
        return NextResponse.redirect(new URL('/staff/dashboard', request.url));
      } else {
        return NextResponse.redirect(new URL('/user/dashboard', request.url));
      }
    }

    // Role authorization guards
    if (isUserPath && user.role !== 'user' && user.role !== 'admin') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }

    if (isStaffPath && user.role !== 'staff' && user.role !== 'admin') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }

    if (isAdminPath && user.role !== 'admin') {
      return NextResponse.redirect(new URL('/unauthorized', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/user/:path*',
    '/staff/:path*',
    '/admin/:path*',
    '/profile/:path*',
    '/login',
    '/signup',
  ],
};
