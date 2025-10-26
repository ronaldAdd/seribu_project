import { NextResponse } from "next/server";

export function middleware(req) {
  const isLoggedIn = req.cookies.get("__session");
  const currentPath = req.nextUrl.pathname;

  const protectedPaths = ["/dashboard"];
  const publicOnlyPaths = ["/login"];

  // Kalau belum login dan buka "/", redirect ke login
  if (currentPath === "/" && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Kalau sudah login dan buka "/", redirect ke dashboard
  if (currentPath === "/" && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  // Kalau belum login dan akses halaman yang dilindungi
  if (protectedPaths.includes(currentPath) && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Kalau sudah login dan buka login page, redirect ke dashboard
  if (publicOnlyPaths.includes(currentPath) && isLoggedIn) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/dashboard"], // Semua route yang ingin dicek
};
