import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  isTokenFormatValidAndUnexpired,
} from "@/lib/auth/authCookie";

export function proxy(request: NextRequest) {
  const rawToken = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const hasToken = isTokenFormatValidAndUnexpired(rawToken);
  const hasExpiredOrInvalidCookie = Boolean(rawToken) && !hasToken;
  const { pathname, searchParams } = request.nextUrl;

  const withCookieCleanup = (response: NextResponse) => {
    if (hasExpiredOrInvalidCookie) {
      response.cookies.delete(AUTH_COOKIE_NAME);
    }
    return response;
  };

  const isLandingPage = pathname === "/";
  const isAuthPage =
    pathname === "/login" ||
    pathname.startsWith("/login") ||
    pathname === "/register" ||
    pathname.startsWith("/register");
  const isPublicCatalogPage =
    pathname === "/instructors" ||
    pathname.startsWith("/instructors/") ||
    pathname === "/explore" ||
    pathname.startsWith("/explore/") ||
    pathname === "/privacy-policy" ||
    pathname.startsWith("/privacy-policy/");

  // Public Landing Page at "/"
  if (isLandingPage) {
    // Redirect authenticated users to their dashboard unless explicitly previewing
    if (hasToken && searchParams.get("preview") !== "true") {
      return NextResponse.redirect(new URL("/overview", request.url));
    }
    return withCookieCleanup(NextResponse.next());
  }

  // Public catalog pages (All Instructors, Instructor Detail, All Courses, Course Detail)
  if (isPublicCatalogPage) {
    return withCookieCleanup(NextResponse.next());
  }

  // If user is accessing login or register page
  if (isAuthPage) {
    if (hasToken) {
      return NextResponse.redirect(new URL("/overview", request.url));
    }
    return withCookieCleanup(NextResponse.next());
  }

  // If user is accessing any protected page without a valid token
  if (!hasToken) {
    return withCookieCleanup(
      NextResponse.redirect(new URL("/login", request.url))
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - firebase-messaging-sw.js & /firebase/* (FCM service worker & compat scripts)
     * - favicon.ico, images, etc.
     */
    "/((?!_next/static|_next/image|favicon.ico|firebase-messaging-sw\\.js|firebase/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
