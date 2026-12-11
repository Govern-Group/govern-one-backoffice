import { Suspense } from "react";
import { Tr } from "@/i18n/client";
import { getIdentitePlateforme } from "@/lib/api/identite";
import { urlApi } from "@/lib/server/backend";
import { BarreLaterale } from "./barre-laterale";
import { LANGUES, NOMS_LANGUES } from "@/i18n/langues";
import { getLangue, getT } from "@/i18n/serveur";

function environnement() {
  const url = urlApi();
  if (!url) return "MOCK • Back-office";
  return /staging|dev|test|qa|sandbox|preview|localhost/.test(url)
    ? "TEST • Back-office"
    : "PROD • Back-office";
}

async function CompteConnecte() {
  const [moi, t, langue] = await Promise.all([
    getIdentitePlateforme(),
    getT(),
    getLangue(),
  ]);
  return (
    <details className="relative">
      <summary className="flex cursor-pointer list-none items-center gap-space-sm rounded-full py-1 pr-1 pl-space-sm transition-colors hover:bg-canvas">
        <div className="text-right">
          <div className="text-label-md font-semibold leading-tight text-on-surface">
            {moi.nom}
          </div>
          <div className="mt-0.5 text-caption font-medium leading-none text-secondary">
            {moi.roles.join(" · ") || t("Aucun rôle")}
          </div>
        </div>
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-container text-label-sm font-semibold text-secondary-fixed">
          {moi.initiales}
        </div>
      </summary>
      <div className="absolute right-0 top-full z-50 mt-space-xs w-72 rounded-full border border-line bg-surface-container-lowest p-space-lg shadow-modal">
        <p className="truncate text-label-md font-semibold text-on-surface">
          {moi.email}
        </p>
        <p className="mt-space-xs flex items-center gap-1 text-caption text-on-surface-variant">
          <span className="material-symbols-outlined text-[14px]">
            {moi.mfa ? "verified_user" : "gpp_maybe"}
          </span>
          {moi.mfa
            ? t("Double authentification active")
            : t("Double authentification inactive")}
        </p>
        <div className="mt-space-md flex items-center justify-between border-t border-line pt-space-md text-label-sm">
          <span className="text-on-surface-variant">{t("Langue")}</span>
          <span className="flex gap-1">
            {LANGUES.map((l) =>
              l === langue ? (
                <span
                  key={l}
                  aria-current="true"
                  className="rounded bg-surface-container px-2 py-0.5 font-semibold text-primary"
                >
                  {NOMS_LANGUES[l]}
                </span>
              ) : (
                // Route de changement de langue (cookie puis retour à la page) : navigation complète voulue.
                // eslint-disable-next-line @next/next/no-html-link-for-pages
                <a
                  key={l}
                  href={`/langue?l=${l}`}
                  hrefLang={l}
                  className="rounded px-2 py-0.5 text-on-surface-variant hover:bg-surface-container hover:text-primary"
                >
                  {NOMS_LANGUES[l]}
                </a>
              ),
            )}
          </span>
        </div>
        {moi.reelle && (
          <form
            action="/deconnexion"
            method="post"
            className="mt-space-md border-t border-line pt-space-md"
          >
            <button
              type="submit"
              className="flex w-full items-center gap-space-sm rounded-lg px-space-sm py-1.5 text-label-md text-error hover:bg-error-container"
            >
              <span className="material-symbols-outlined text-[18px]">
                logout
              </span>
              {t("Se déconnecter")}
            </button>
          </form>
        )}
      </div>
    </details>
  );
}

function CompteAttente() {
  return (
    <div
      aria-hidden
      className="h-8 w-40 animate-pulse rounded bg-surface-container"
    />
  );
}

/** Cadre du back-office : barre latérale vert foncé, barre du haut « Console interne ». */
export function BackofficeShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas">
      {/* La barre lit le chemin courant (usePathname) : derrière Suspense pour les routes dynamiques. */}
      <Suspense
        fallback={
          <aside
            aria-hidden
            className="fixed inset-y-0 left-0 z-50 w-64 bg-forest-darker"
          />
        }
      >
        <BarreLaterale />
      </Suspense>
      <div className="pl-64">
        <header className="fixed left-64 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-line bg-surface-container-lowest/85 px-space-xl backdrop-blur-md">
          <div className="flex items-center gap-space-sm">
            <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full border border-warning-line bg-warning-tint px-space-sm py-1 text-tiny font-semibold tracking-wide text-warning">
              <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-warning" />
              <Tr>CONSOLE INTERNE</Tr>
            </span>
            <span className="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-canvas px-space-sm py-1 lg:inline-flex text-label-sm text-on-surface-variant">
              <span className="material-symbols-outlined text-[14px] text-secondary">
                dns
              </span>
              <span className="font-mono text-tiny font-medium">
                {environnement()}
              </span>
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
