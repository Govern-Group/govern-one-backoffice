import { type NextRequest, NextResponse } from "next/server";
import { COOKIE_LANGUE, estLangue } from "@/i18n/langues";

const UN_AN = 60 * 60 * 24 * 365;

/** Changement de langue (`/langue?l=en`) : mémorisé dans un cookie, puis retour à la page d’origine. */
export function GET(req: NextRequest) {
  const l = req.nextUrl.searchParams.get("l");
  const origine = req.headers.get("referer");
  let retour = "/";
  try {
    const u = origine ? new URL(origine) : null;
    // Retour interne uniquement (pas de redirection ouverte).
    if (u && u.host === req.nextUrl.host) retour = u.pathname + u.search;
  } catch {
    /* page d’accueil */
  }
  const res = NextResponse.redirect(new URL(retour, req.url));
  if (estLangue(l)) res.cookies.set(COOKIE_LANGUE, l, { path: "/", maxAge: UN_AN, sameSite: "lax", secure: process.env.NODE_ENV === "production" });
  return res;
}
