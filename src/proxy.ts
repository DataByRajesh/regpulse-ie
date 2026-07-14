import { NextRequest, NextResponse } from "next/server";

const SESSION_COOKIE = "regpulse_session";
const publicPaths = ["/login", "/favicon.ico"];

function secret() {
  return process.env.REGPULSE_SESSION_SECRET || (process.env.NODE_ENV === "production" ? "" : "regpulse-local-development-secret");
}

function base64UrlToBytes(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  return Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
}

function bytesToBase64Url(bytes: ArrayBuffer) {
  const binary = String.fromCharCode(...new Uint8Array(bytes));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

async function validSession(value?: string) {
  if (!value) return false;
  const key = secret();
  if (!key) return false;
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return false;
  const cryptoKey = await crypto.subtle.importKey("raw", new TextEncoder().encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const expected = bytesToBase64Url(await crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(payload)));
  if (expected !== signature) return false;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payload))) as { issuedAt?: number; userId?: string };
    return Boolean(parsed.userId && parsed.issuedAt && Date.now() - parsed.issuedAt < 12 * 60 * 60 * 1000);
  } catch {
    return false;
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (publicPaths.some((path) => pathname === path || pathname.startsWith("/_next") || pathname.startsWith("/api"))) return NextResponse.next();
  if (await validSession(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("next", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};