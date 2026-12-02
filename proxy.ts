import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Access-code gate for the design prototype (Next 16 "proxy", formerly middleware).
 * Off when PROTOTYPE_ACCESS_CODE is unset. Visit any page with ?code=XXXX once;
 * a cookie remembers it. Every response also carries a noindex header.
 */
const COOKIE = "nm_proto_access";

export function proxy(request: NextRequest) {
  const code = process.env.PROTOTYPE_ACCESS_CODE;
  const withNoindex = (res: NextResponse) => {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  };

  if (!code) return withNoindex(NextResponse.next());

  const { searchParams, pathname } = request.nextUrl;
  if (pathname === "/access") return withNoindex(NextResponse.next());

  const supplied = searchParams.get("code");
  if (supplied && supplied === code) {
    const url = request.nextUrl.clone();
    url.searchParams.delete("code");
    const res = NextResponse.redirect(url);
    res.cookies.set(COOKIE, code, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    return withNoindex(res);
  }

  if (request.cookies.get(COOKIE)?.value === code) return withNoindex(NextResponse.next());

  const url = request.nextUrl.clone();
  url.pathname = "/access";
  url.search = `?next=${encodeURIComponent(pathname)}`;
  return withNoindex(NextResponse.redirect(url));
}

// Only static assets bypass the gate: Next's own files, the favicon and robots.txt, and any
// path ending in a static-file extension (product images live in /public/products/*.jpg).
// Pages, including /products/<slug>, never match the extension rule, so they stay gated.
// (Next.js needs the matcher as a static string literal.)
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|robots\\.txt|.*\\.(?:avif|bmp|css|gif|ico|jpe?g|js|map|mp4|otf|png|svg|ttf|webm|webmanifest|webp|woff2?)$).*)",
  ],
};
