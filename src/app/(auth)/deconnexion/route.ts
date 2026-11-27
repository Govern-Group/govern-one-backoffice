import { NextResponse, type NextRequest } from "next/server";
import { api, modeApi } from "@/lib/server/backend";
import { fermerSession, lireSession } from "@/lib/server/session";

/**
 * Déconnexion du back-office.
 * - `POST` (bouton « Se déconnecter ») : ferme la session plateforme côté API puis efface le cookie.
 * - `GET ?motif=expiree` : appelée après un 401 de l'API ; efface seulement le cookie.
 *   Un GET ne rappelle jamais l'API : un simple lien externe ne peut pas fermer une session.
 */
export async function POST(request: NextRequest) {
  if (modeApi() && (await lireSession())) {
    try {
      await api("POST /platform/me/logout");
    } catch {
      /* session déjà fermée côté API */
    }
  }
  await fermerSession();
  return NextResponse.redirect(new URL("/connexion?motif=deconnecte", request.url), 303);
}

export async function GET(request: NextRequest) {
  await fermerSession();
  return NextResponse.redirect(new URL("/connexion?motif=expiree", request.url));
}
