import { Suspense } from "react";
import { getIdentitePlateforme } from "@/lib/api/identite";
import { urlApi } from "@/lib/server/backend";
import { BarreLaterale } from "./barre-laterale";

function environnement() {
  const url = urlApi();
  if (!url) return "MOCK • Back-office";
  return /staging|dev|test|qa|sandbox|preview|localhost/.test(url) ? "TEST • Back-office" : "PROD • Back-office";
}

async function CompteConnecte() {
  const moi = await getIdentitePlateforme();
  return (
    <details className="relative">
      <summary className="flex cursor-pointer list-none items-center gap-space-sm rounded px-1 py-0.5 hover:bg-surface-container">
        <div className="text-right">
          <div className="text-label-md font-semibold leading-tight text-on-surface">{moi.nom}</div>
          <div className="mt-0.5 text-caption font-medium leading-none text-secondary">{moi.roles.join(" · ") || "Aucun rôle"}</div>
        </div>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-label-sm font-semibold text-on-primary">
          {moi.initiales}
        </div>
      </summary>
      <div className="absolute right-0 top-full z-50 mt-space-xs w-64 rounded-xl border border-surface-variant bg-surface-container-lowest p-space-md shadow-lg">
        <p className="truncate text-label-md font-semibold text-on-surface">{moi.email}</p>
        <p className="mt-space-xs flex items-center gap-1 text-caption text-on-surface-variant">
          <span className="material-symbols-outlined text-[14px]">{moi.mfa ? "verified_user" : "gpp_maybe"}</span>
          {moi.mfa ? "Double authentification active" : "Double authentification inactive"}
        </p>
        {moi.reelle && (
          <form action="/deconnexion" method="post" className="mt-space-md border-t border-surface-variant pt-space-md">
            <button
              type="submit"
              className="flex w-full items-center gap-space-sm rounded-lg px-space-sm py-1.5 text-label-md text-error hover:bg-error-container"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              Se déconnecter
            </button>
          </form>
        )}
      </div>
    </details>
  );
}

function CompteAttente() {
  return <div aria-hidden className="h-8 w-40 animate-pulse rounded bg-surface-container" />;
}

/** Cadre du back-office : barre latérale vert foncé, barre du haut « Console interne ». */
export function BackofficeShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface">
      <BarreLaterale />
      <div className="pl-64">
        <header className="fixed left-64 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-surface-variant bg-surface-container-lowest px-space-xl">
          <div className="flex items-center gap-space-md">
            <span className="whitespace-nowrap text-headline-sm font-bold tracking-tight text-primary">Govern One</span>
            <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded border border-warning-line bg-warning-tint px-2 py-0.5 text-[11px] font-semibold tracking-wide text-warning">
              <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-warning" />
              CONSOLE INTERNE
            </span>
            <span className="h-4 w-px bg-surface-variant" />
            <span className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded bg-surface-container px-2 py-1 lg:inline-flex text-label-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-[14px] text-secondary">dns</span>
              <span className="font-mono text-[11px] font-medium">{environnement()}</span>
            </span>
          </div>
          <Suspense fallback={<CompteAttente />}>
            <CompteConnecte />
          </Suspense>
        </header>
        <main className="w-full pt-16">{children}</main>
      </div>
    </div>
  );
}
