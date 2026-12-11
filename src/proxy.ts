import { NextResponse, type NextRequest } from "next/server";
import { COOKIE_LANGUE, estLangue, langueNavigateur } from "@/i18n/langues";

const COOKIE_SESSION = "g1_bo_session";

/** Pages accessibles sans session : connexion, déconnexion, invitation, changement de langue. */
const PUBLIQUES = /^\/(connexion|deconnexion|invitation|langue)(\/|$)/;

/**
 * 1. Contrôle optimiste : en mode API, une page sans cookie de session renvoie vers la connexion
 *    (la vraie vérification reste celle de l'API, 401).
 * 2. Langue : l’adresse reste sans préfixe ; la page est servie, par réécriture interne, sous `/fr/…` ou `/en/…`
 *    selon la langue choisie (cookie), sinon celle du navigateur.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (estLangue(pathname.split("/")[1])) return NextResponse.next();

  const api = (process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "").trim();
  if (api && !PUBLIQUES.test(pathname) && !request.cookies.has(COOKIE_SESSION)) {
    const url = new URL("/connexion", request.url);
    const suite = pathname + search;
    if (suite !== "/" && suite !== "/contenu") url.searchParams.set("suite", suite);
    return NextResponse.redirect(url);
  }

  const memo = request.cookies.get(COOKIE_LANGUE)?.value;
  const langue = estLangue(memo) ? memo : langueNavigateur(request.headers.get("accept-language"));
  return NextResponse.rewrite(new URL(`/${langue}${pathname}${search}`, request.url));
}

export const config = {
  matcher: ["/((?!_next|favicon\\.ico|images|.*\\.[a-z0-9]+$).*)"],
};
