import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const cookieKey = process.env.NODE_ENV === 'production' ? '__Secure-authjs.session-token' : 'authjs.session-token';
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    salt: cookieKey,
    cookieName: cookieKey
  });
  
  const adminDashboard = "/admin/dashboard";
  const userDashboard = "/user/dashboard";

  // Guest-only routes
  if (pathname === "/sign-in" || pathname === "/sign-up") {
    if (token) {
      const redirectPath = token.role === "ADMIN" ? adminDashboard : userDashboard;
      return NextResponse.redirect(new URL(redirectPath, request.url));
    }
    return NextResponse.next();
  }

  if (pathname === "/") return NextResponse.next();

  // Protected routes - add pathname to headers for all authenticated routes
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);

  if (pathname.startsWith("/admin")) {
    if (!token) return NextResponse.redirect(new URL("/sign-in", request.url));
    if (token.role !== "ADMIN") return NextResponse.redirect(new URL(userDashboard, request.url));
    
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  if (pathname.startsWith("/user")) {
    if (!token) return NextResponse.redirect(new URL("/sign-in", request.url));
    if (token.role !== "USER") return NextResponse.redirect(new URL(adminDashboard, request.url));
    
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  // Handle profile routes (/{userId}/profile)
  if (pathname.match(/^\/[^\/]+\/profile$/)) {
    if (!token) return NextResponse.redirect(new URL("/sign-in", request.url));
    
    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};