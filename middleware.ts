import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

const publicRoutes = [
  "/", "/login", "/register", "/services", "/portfolio", "/contact",
  "/privacy", "/terms", "/refund", "/accept-invite",
  "/forgot-password", "/reset-password", "/verify-otp", "/api/keep-alive",
];
const adminRoutes = [
  "/dashboard", "/catalog", "/clients", "/projects", "/billing",
  "/team", "/proposals", "/settings", "/rate-card",
];
const clientRoutes = [
  "/overview", "/my-proposals", "/my-projects", "/subscriptions", "/documents", "/invoices",
];

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith("/api/")) return NextResponse.next();
  if (publicRoutes.some((r) => pathname === r || pathname.startsWith(`${r}/`))) {
    return NextResponse.next();
  }

  const session = await auth();
  if (!session?.user) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const userRole = session.user.role;

  if (adminRoutes.some((r) => pathname.startsWith(r)) && userRole === "CLIENT") {
    return NextResponse.redirect(new URL("/overview", req.url));
  }
  if (clientRoutes.some((r) => pathname.startsWith(r)) && userRole !== "CLIENT") {
    if (pathname.startsWith("/invoices")) {
      return NextResponse.redirect(new URL(pathname.replace("/invoices", "/billing"), req.url));
    }
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};