export const AUTH_COOKIE_NAME = "lms_access_token"

/**
 * Checks that a cookie value is non-empty and, if it is a JWT,
 * verifies its `exp` claim has not already expired.
 * Works in both Edge (proxy) and Node runtimes without external deps.
 */
export function isTokenFormatValidAndUnexpired(
  token?: string | null
): boolean {
  if (!token) return false
  const trimmed = token.trim()
  if (!trimmed || trimmed === "undefined" || trimmed === "null") {
    return false
  }

  const parts = trimmed.split(".")
  if (parts.length !== 3) {
    // Non-JWT opaque token — let the backend validate it
    return true
  }

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/")
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4)
    const json = atob(padded)
    const payload = JSON.parse(json) as { exp?: unknown }

    if (typeof payload.exp === "number" && payload.exp * 1000 <= Date.now()) {
      return false
    }

    return true
  } catch {
    // Malformed JWT payload
    return false
  }
}

export function isPublicPathname(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname === "/login" ||
    pathname.startsWith("/login") ||
    pathname === "/register" ||
    pathname.startsWith("/register") ||
    pathname === "/instructors" ||
    pathname.startsWith("/instructors/") ||
    pathname === "/explore" ||
    pathname.startsWith("/explore/") ||
    pathname === "/privacy-policy" ||
    pathname.startsWith("/privacy-policy/")
  )
}
