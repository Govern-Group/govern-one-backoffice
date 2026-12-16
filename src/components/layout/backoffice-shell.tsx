import { Suspense } from "react";
import { getIdentitePlateforme } from "@/lib/api/identite";
import { urlApi } from "@/lib/server/backend";
import { CadreBackoffice } from "./barre-laterale";
import { MenuUtilisateur, SelecteurLangue } from "./barre-du-haut";
import { RechercheEcrans } from "./recherche-ecrans";
import type { Environnement } from "./navigation";

function environnement(): Environnement {
  const url = urlApi();
  if (!url) return "MOCK";
  return /staging|dev|test|qa|sandbox|preview|localhost/.test(url) ? "TEST" : "PROD";
}

/** Compte connecté (lu dans l’API) et lien vers la documentation Swagger de l’API. */
async function CompteConnecte() {
  const moi = await getIdentitePlateforme();
  const url = urlApi();
  return <MenuUtilisateur compte={moi} docApi={url ? `${url.replace(/\/+$/, "")}/docs` : undefined} />;
}

function CompteAttente() {
  return <div aria-hidden className="h-10 w-48 animate-pulse rounded-xl bg-surface-container-low" />;
}

/** Barre du haut : recherche à gauche ; langue et compte à droite. */
function BarreDuHaut() {
  return (
    <>
      <RechercheEcrans />
      <div className="flex items-center gap-space-md">
        <SelecteurLangue />
        <span aria-hidden className="h-6 w-px bg-outline-variant" />
        <Suspense fallback={<CompteAttente />}>
          <CompteConnecte />
        </Suspense>
      </div>
    </>
  );
}

/** Cadre du back-office : barre latérale blanche (environnement, navigation) et barre du haut. */
export function BackofficeShell({ children }: { children: React.ReactNode }) {
  return (
    <CadreBackoffice environnement={environnement()} enTete={<BarreDuHaut />}>
      {children}
    </CadreBackoffice>
  );
}
