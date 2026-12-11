"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { NAVIGATION } from "./navigation";
import { useT } from "@/i18n/client";
import { LANGUES } from "@/i18n/langues";

/** Lien actif, que l’URL porte ou non le préfixe de langue (/fr, /en). */
function actif(chemin: string, href: string) {
  const sansLangue =
    chemin.replace(new RegExp(`^/(${LANGUES.join("|")})(?=/|$)`), "") || "/";
  return sansLangue === href || sansLangue.startsWith(href + "/");
}

/** Barre latérale vert foncé du back-office. */
export function BarreLaterale() {
  const t = useT();
  const chemin = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto bg-forest-darker text-on-primary">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(400px_260px_at_0%_0%,color-mix(in_srgb,var(--color-secondary)_30%,transparent),transparent)]"
      />
      <div className="relative flex h-16 shrink-0 items-center gap-space-sm px-space-lg">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-container text-secondary-fixed">
          <span className="material-symbols-outlined text-[20px]">
            shield_with_house
          </span>
        </span>
        <div className="flex flex-col">
          <span className="text-headline-sm font-bold leading-none tracking-tight">
            {t("Govern One")}
          </span>
          <span className="mt-1 text-caption uppercase tracking-wider text-primary-fixed-dim">
            {t("Ingénierie GRC")}
          </span>
        </div>
      </div>

      <nav
        aria-label={t("Navigation du back-office")}
        className="relative flex flex-1 flex-col gap-space-lg px-space-md py-space-lg"
      >
        {NAVIGATION.map((section) => (
          <div key={section.titre} className="flex flex-col gap-1">
            <p className="px-space-sm pb-1 text-caption font-semibold uppercase tracking-wider text-primary-fixed-dim/70">
              {t(section.titre)}
            </p>
            {section.liens.map((lien) => {
              const courant = actif(chemin, lien.href);
              return (
                <Link
                  key={lien.label}
                  href={lien.href}
                  aria-current={courant ? "page" : undefined}
                  className={cn(
                    "group relative flex items-center gap-space-sm rounded-xl px-space-sm py-2 text-label-md transition-colors",
                    courant
                      ? "bg-primary-container font-semibold text-on-primary shadow-popover"
                      : "text-primary-fixed/85 hover:bg-primary-container/60 hover:text-on-primary",
                  )}
                >
                  {courant && (
                    <span
                      aria-hidden
                      className="absolute inset-y-2 left-0 w-1 rounded-full bg-secondary-fixed"
                    />
                  )}
                  <span
                    className={cn(
                      "material-symbols-outlined flex h-7 w-7 items-center justify-center rounded-lg text-[18px] transition-colors",
                      courant
                        ? "bg-secondary-fixed/15 text-secondary-fixed"
                        : "text-primary-fixed-dim group-hover:text-secondary-fixed",
                    )}
                  >
                    {lien.icone}
                  </span>
                  <span className="truncate">{t(lien.label)}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="relative m-space-md mt-0 rounded-full border border-primary-container bg-primary-container/40 p-space-md">
        <span className="flex items-center gap-space-sm text-label-sm font-semibold text-on-primary">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-secondary-fixed opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-secondary-fixed" />
          </span>
          {t("Console interne")}
        </span>
        <p className="mt-1 text-caption text-primary-fixed-dim">
          {t("Chaque action est journalisée")}
        </p>
      </div>
    </aside>
  );
}
