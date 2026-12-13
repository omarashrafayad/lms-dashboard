import { NextRequest, NextResponse } from "next/server";

export function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const hasToken = !!token && token !== "undefined" && token !== "null";
  const { pathname, searchParams } = request.nextUrl;

  const isLandingPage = pathname === "/";
  const isLoginPage = pathname === "/login" || pathname.startsWith("/login");
  const isPublicCatalogPage =
    pathname === "/instructors" ||
    pathname.startsWith("/instructors/") ||
    pathname === "/explore" ||
    pathname.startsWith("/explore/");

  // Public Landing Page at "/"
  if (isLandingPage) {
    // Redirect authenticated users to their dashboard unless explicitly previewing
    if (hasToken && searchParams.get("preview") !== "true") {
      return NextResponse.redirect(new URL("/overview", request.url));
    }
    return NextResponse.next();
  }

  // Public catalog pages (All Instructors, Instructor Detail, All Courses, Course Detail)
  if (isPublicCatalogPage) {
    return NextResponse.next();
  }

  // If user is accessing the login page
  if (isLoginPage) {
    if (hasToken) {
      return NextResponse.redirect(new URL("/overview", request.url));
    }
    return NextResponse.next();
  }

  // If user is accessing any protected page without a token
  if (!hasToken) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, images, etc.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};