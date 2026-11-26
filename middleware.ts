import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

const authRoutes = ["/login", "/register"];
const adminRoutes = ["/dashboard", "/catalog", "/clients", "/projects", "/billing", "/team"];
const clientRoutes = ["/overview", "/subscriptions", "/documents", "/invoices"];

export default async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await auth();
  const userRole = session?.user?.role;

  // 1. NextAuth API routes ko hamesha allow karein
  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  // 2. Agar user pehle se logged in hai aur /login ya /register par hai, to dashboard bhejein
  if (session && authRoutes.includes(pathname)) {
    const redirectPath = userRole === "CLIENT" ? "/overview" : "/dashboard";
    return NextResponse.redirect(new URL(redirectPath, req.url));
  }

  // 3. Home page ("/") exact match check karein (startsWith nahi)
  if (pathname === "/") {
    // Agar aap chahte hain ki logged-in user "/" par aane par seedha portal jaye, to niche wali 3 lines uncomment karein:
    // if (session) {
    //   return NextResponse.redirect(new URL(userRole === "CLIENT" ? "/overview" : "/dashboard", req.url));
    // }
    return NextResponse.next();
  }

  // 4. Public auth routes (non-logged-in users ke liye)
  if (authRoutes.includes(pathname)) {
    return NextResponse.next();
  }

  // 5. Baaki API routes ko unka auth khud handle karne dein
  if (pathname.startsWith("/api/")) {
    return NextResponse.next();
  }

  // 6. Protected routes - login zaroori hai
  if (!session) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 7. Admin routes check
  if (adminRoutes.some((route) => pathname.startsWith(route))) {
    if (userRole === "CLIENT") {
      return NextResponse.redirect(new URL("/overview", req.url));
    }
  }

  // 8. Client routes check
  if (clientRoutes.some((route) => pathname.startsWith(route))) {
    if (userRole !== "CLIENT") {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
