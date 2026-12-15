import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";

// Lapisan pertama proteksi /admin (redirect cepat). Otorisasi sesungguhnya tetap
// dicek di server pada setiap halaman dan server action (src/server/auth/session.ts).
const { auth } = NextAuth(authConfig);

const LOGIN = "/admin/login";
const CHANGE_PASSWORD = "/admin/ganti-password";

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl;
  const user = req.auth?.user;

  if (pathname === LOGIN) {
    return user ? NextResponse.redirect(new URL("/admin", req.nextUrl)) : NextResponse.next();
  }
  if (!user) {
    const url = new URL(LOGIN, req.nextUrl);
    url.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(url);
  }
  if (user.mustChangePassword && pathname !== CHANGE_PASSWORD) {
    return NextResponse.redirect(new URL(CHANGE_PASSWORD, req.nextUrl));
  }
  return NextResponse.next();
});

export const config = { matcher: ["/admin", "/admin/:path*"] };
