import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const role = req.nextauth.token?.role;

    // Admin-only routes
    if (pathname.startsWith("/admin/users") && role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Admin + Supervisor routes
    if (pathname.startsWith("/admin") && role !== "ADMIN" && role !== "SUPERVISOR") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // Customer-only: new ticket
    if (pathname.startsWith("/tickets/new") && role !== "CUSTOMER") {
      return NextResponse.redirect(new URL("/tickets", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
  }
);

export const config = {
  matcher: ["/dashboard/:path*", "/tickets/:path*", "/admin/:path*"],
};
