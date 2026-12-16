"use client";

import Link from "next/link";
import { LogoSymbole, LogoTexte } from "./logo";
import { usePathname } from "next/navigation";
import { type ReactNode, Suspense, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { CLE_BARRE, type Environnement, NAVIGATION } from "./navigation";
import { useT } from "@/i18n/client";
import { LANGUES } from "@/i18n/langues";

/** Variantes de la barre repliée (attribut `data-repliee` sur <html>). */
const REPLIEE = {
  masque: "in-data-[repliee]:hidden",
  centre: "in-data-[repliee]:justify-center in-data-[repliee]:px-0",
};

/** Lien actif, que l’URL porte ou non le préfixe de langue (/fr, /en). */
function actif(chemin: string, href: string) {
  const sansLangue =
    chemin.replace(new RegExp(`^/(${LANGUES.join("|")})(?=/|$)`), "") || "/";
  return sansLangue === href || sansLangue.startsWith(href + "/");
}

/** Pastille d’environnement : on voit d’emblée sur quelle plateforme on agit. */
function PastilleEnvironnement({ env }: { env: Environnement }) {
  const t = useT();
  const styles = {
    PROD: "border-danger-line bg-danger-tint text-danger",
    TEST: "border-warning-line bg-warning-tint text-warning",
    MOCK: "border-line bg-surface-container-low text-on-surface-variant",
  }[env];
  const point = { PROD: "bg-danger", TEST: "bg-warning", MOCK: "bg-outline" }[
    env
  ];
  const libelle = `${env} · ${t("console interne")}`;
  return (
    <div
      title={libelle}
      className={cn(
        "mx-space-md flex items-center gap-space-sm rounded-xl border px-space-sm py-1 text-mini font-semibold",
        "in-data-[repliee]:mx-auto in-data-[repliee]:border-0 in-data-[repliee]:bg-transparent in-data-[repliee]:p-space-xs",
        styles,
      )}
    >
      <span
        className={cn(
          "h-1.5 w-1.5 shrink-0 rounded-full in-data-[repliee]:h-2 in-data-[repliee]:w-2",
          point,
        )}
      />
      <span className={cn("truncate", REPLIEE.masque)}>{libelle}</span>
    </div>
  );
}

/** Liens de navigation (lit le chemin courant). */
function Liens() {
  const t = useT();
  const chemin = usePathname();
  return (
    <>
      {NAVIGATION.map((section, s) => (
        <div key={section.titre} className="flex flex-col gap-0.5">
          {s > 0 && (
            <div className="mx-space-sm mb-space-xs hidden h-px bg-line in-data-[repliee]:block" />
          )}
          <p
            className={cn(
              "px-space-sm pb-1 text-caption uppercase tracking-wider text-outline",
              REPLIEE.masque,
            )}
          >
            {t(section.titre)}
          </p>
          {section.liens.map((lien) => {
            const courant = actif(chemin, lien.href);
            const libelle = t(lien.label);
            return (
              <Link
                key={lien.href}
                href={lien.href}
                title={libelle}
                aria-current={courant ? "page" : undefined}
                className={cn(
                  "group flex items-center gap-space-sm rounded-xl px-space-sm py-2 text-label-md transition-colors",
                  REPLIEE.centre,
                  courant
                    ? "bg-forest-tint font-semibold text-primary"
                    : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface",
                )}
              >
                <span
                  className={cn(
                    "material-symbols-outlined text-icon-md transition-colors",
                    courant
                      ? "text-secondary"
                      : "text-outline group-hover:text-secondary",
                  )}
                >
                  {lien.icone}
                </span>
                <span className={cn("truncate", REPLIEE.masque)}>
                  {libelle}
                </span>
              </Link>
            );
          })}
        </div>
      ))}
    </>
  );
}

/**
 * État replié : attribut `data-repliee` sur <html>, posé avant affichage par SCRIPT_BARRE
 * (aucun saut de mise en page) ; le style ne dépend que de lui, React ne lit l’état que pour le bouton.
 */
const EVENEMENT_BARRE = "g1-barre";
const lireRepliee = () => document.documentElement.hasAttribute("data-repliee");
const abonner = (rappel: () => void) => {
  window.addEventListener(EVENEMENT_BARRE, rappel);
  return () => window.removeEventListener(EVENEMENT_BARRE, rappel);
};

/** Cadre client du back-office : barre latérale blanche (dépliée ou repliée), barre du haut et zone de contenu. */
export function CadreBackoffice({
  environnement,
  enTete,
  children,
}: {
  environnement: Environnement;
  /** Barre du haut (recherche, langue, compte), rendue côté serveur. */
  enTete: ReactNode;
  children: ReactNode;
}) {
  const t = useT();
  const repliee = useSyncExternalStore(abonner, lireRepliee, () => false);

  const basculer = () => {
    const suivante = !lireRepliee();
    document.documentElement.toggleAttribute("data-repliee", suivante);
    try {
      localStorage.setItem(CLE_BARRE, suivante ? "repliee" : "depliee");
    } catch {
      // Stockage indisponible (navigation privée) : le repli vaut pour la page courante.
    }
    window.dispatchEvent(new Event(EVENEMENT_BARRE));
  };

  return (
    <div className="min-h-screen bg-canvas">
      <aside className="fixed inset-y-0 left-0 z-50 flex w-sidebar flex-col gap-space-md border-r border-line bg-surface-container-lowest py-space-lg transition-[width] duration-200 in-data-[repliee]:w-sidebar-collapsed">
        <div className="flex items-center gap-space-sm px-space-lg in-data-[repliee]:flex-col in-data-[repliee]:px-0">
          <LogoSymbole className="h-8.5" />
          <div className={cn("flex min-w-0 flex-1 flex-col", REPLIEE.masque)}>
            <LogoTexte className="h-4" />
            <span className="mt-1 text-mini text-outline">
              {t("Back-office")}
            </span>
          </div>
          <button
            type="button"
            onClick={basculer}
            aria-expanded={!repliee}
            aria-label={
              repliee
                ? t("Déplier la barre latérale")
                : t("Replier la barre latérale")
            }
            title={
              repliee
                ? t("Déplier la barre latérale")
                : t("Replier la barre latérale")
            }
            className="flex h-7 w-7 items-center justify-center rounded-xl text-outline transition-colors hover:bg-surface-container-low hover:text-on-surface"
          >
            {/* Enveloppes : la classe d’icône (CSS hors couche) l’emporterait sur `hidden`. */}
            <span className={cn("flex", REPLIEE.masque)}>
              <span className="material-symbols-outlined text-icon-md">
                left_panel_close
              </span>
            </span>
            <span className="hidden in-data-[repliee]:flex">
              <span className="material-symbols-outlined text-icon-md">
                left_panel_open
              </span>
            </span>
          </button>
        </div>

        <PastilleEnvironnement env={environnement} />

        <nav
          aria-label={t("Navigation du back-office")}
          className="flex min-h-0 flex-1 flex-col gap-space-lg overflow-y-auto px-space-md [scrollbar-width:thin] in-data-[repliee]:[scrollbar-width:none] in-data-[repliee]:gap-space-xs in-data-[repliee]:px-space-sm"
        >
          {/* Le chemin courant (usePathname) demande Suspense sur les routes dynamiques. */}
          <Suspense fallback={null}>
            <Liens />
          </Suspense>
        </nav>
      </aside>

      <div className="min-h-screen w-full pl-sidebar transition-[padding] duration-200 in-data-[repliee]:pl-sidebar-collapsed">
        <header className="fixed top-0 right-0 left-sidebar z-40 flex h-16 items-center justify-between gap-space-lg border-b border-line bg-surface-container-lowest px-space-2xl transition-[left] duration-200 in-data-[repliee]:left-sidebar-collapsed">
          {enTete}
        </header>
        <main className="pt-16">{children}</main>
      </div>
    </div>
  );
}
