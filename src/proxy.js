import { NextResponse } from "next/server";

// Route guard only — there are NO Next.js API routes in this project.
// Session verification happens against the Express server (Better Auth
// now lives there); this proxy simply forwards the cookie to check it.
const SERVER_URL = (process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000").replace(/\/$/, "");

export async function proxy(request) {
  try {
    const res = await fetch(`${SERVER_URL}/api/auth/get-session`, {
      headers: { cookie: request.headers.get("cookie") || "" },
    });
    const data = await res.json().catch(() => null);
    if (!data?.user) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/add-group",
    "/groups/:path*",
    "/my-groups",
    "/protected",
  ],
};
