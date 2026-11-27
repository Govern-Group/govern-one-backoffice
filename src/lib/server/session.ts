import "server-only";
import { cookies } from "next/headers";

/**
 * Session du back-office : jeton plateforme (`platform-jwt`) gardé dans un cookie httpOnly,
 * jamais exposé au navigateur. L'API ferme la session après 15 minutes d'inactivité.
 */
export const COOKIE_SESSION = "g1_bo_session";
/** Étape de connexion en cours (jeton d'étape de 10 minutes : MFA, mot de passe imposé…). */
export const COOKIE_ETAPE = "g1_bo_etape";

export type Session = { token: string };

export type EtapeConnexion = {
  type: "mfa" | "mot-de-passe" | "enrolement";
  flowToken: string;
  email: string;
};

const DUREE_PAR_DEFAUT = 8 * 60 * 60;

function encoder(valeur: unknown) {
  return Buffer.from(JSON.stringify(valeur), "utf8").toString("base64url");
}

function decoder<T>(brut: string | undefined): T | null {
  if (!brut) return null;
  try {
    return JSON.parse(Buffer.from(brut, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

/** Contenu (non vérifié) d'un JWT : seulement pour lire l'échéance. */
export function lireJeton(token: string): { exp?: number; sid?: string; sub?: string } {
  return decoder(token.split(".")[1]) ?? {};
}

const options = (maxAge: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge,
});

export async function lireSession(): Promise<Session | null> {
  const s = decoder<Session>((await cookies()).get(COOKIE_SESSION)?.value);
  return s?.token ? s : null;
}

/** À appeler depuis une Server Action ou un Route Handler. */
export async function ouvrirSession(session: Session) {
  const { exp } = lireJeton(session.token);
  const restant = exp ? Math.max(60, exp - Math.floor(Date.now() / 1000)) : DUREE_PAR_DEFAUT;
  const jar = await cookies();
  jar.set(COOKIE_SESSION, encoder(session), options(restant));
  jar.delete(COOKIE_ETAPE);
}

export async function fermerSession() {
  const jar = await cookies();
  jar.delete(COOKIE_SESSION);
  jar.delete(COOKIE_ETAPE);
}

export async function lireEtape(): Promise<EtapeConnexion | null> {
  return decoder<EtapeConnexion>((await cookies()).get(COOKIE_ETAPE)?.value);
}

export async function ecrireEtape(etape: EtapeConnexion) {
  (await cookies()).set(COOKIE_ETAPE, encoder(etape), options(10 * 60));
}

export async function effacerEtape() {
  (await cookies()).delete(COOKIE_ETAPE);
}
