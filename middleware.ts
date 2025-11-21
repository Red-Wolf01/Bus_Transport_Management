import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { verifyToken } from "@/lib/auth"

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Protected routes
  const protectedRoutes = {
    "/admin": ["admin"],
    "/driver": ["driver", "admin"],
    "/my-tickets": ["client", "admin"],
  }

  // Check if route is protected
  const matchedRoute = Object.keys(protectedRoutes).find((route) => pathname.startsWith(route))

  if (matchedRoute) {
    const token = request.cookies.get("auth_token")?.value

    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url))
    }

    const user = await verifyToken(token)

    if (!user) {
      return NextResponse.redirect(new URL("/login", request.url))
    }

    const allowedRoles = protectedRoutes[matchedRoute as keyof typeof protectedRoutes]

    if (!allowedRoles.includes(user.role)) {
      return NextResponse.redirect(new URL("/", request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/admin/:path*", "/driver/:path*", "/my-tickets/:path*"],
}
