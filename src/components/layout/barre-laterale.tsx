"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { NAVIGATION } from "./navigation";

function actif(chemin: string, href: string) {
  return chemin === href || chemin.startsWith(href + "/");
}

/** Barre latérale vert foncé du back-office. */
export function BarreLaterale() {
  const chemin = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-50 flex w-64 flex-col justify-between overflow-y-auto bg-primary text-on-primary">
      <div className="flex flex-col">
        <div className="flex h-16 items-center justify-between border-b border-primary-container px-space-lg">
          <div className="flex items-center gap-space-sm">
            <span className="material-symbols-outlined text-primary-fixed">shield_with_house</span>
            <div className="flex flex-col">
              <span className="text-headline-sm leading-none tracking-tight">Govern One</span>
              <span className="mt-0.5 text-caption uppercase tracking-wider text-primary-fixed-dim">Ingénierie GRC</span>
            </div>
          </div>
          <span className="material-symbols-outlined text-[18px] text-on-primary-container">terminal</span>
        </div>
        <nav aria-label="Navigation du back-office" className="space-y-space-md px-space-md py-space-md">
          {NAVIGATION.map((section) => (
            <div key={section.titre} className="space-y-space-xs">
              <p className="px-space-sm py-1 text-caption uppercase tracking-wider text-primary-fixed-dim">{section.titre}</p>
              <div className="space-y-0.5">
                {section.liens.map((lien) =>
                  lien.href ? (
                    <Link
                      key={lien.label}
                      href={lien.href}
                      aria-current={actif(chemin, lien.href) ? "page" : undefined}
                      className={cn(
                        "flex items-center gap-space-sm rounded-lg px-space-sm py-1.5 text-label-md transition-colors",
                        actif(chemin, lien.href)
                          ? "bg-primary-container font-semibold text-on-primary"
                          : "text-primary-fixed hover:bg-primary-container hover:text-on-primary",
                      )}
                    >
                      <span className="material-symbols-outlined text-[18px]">{lien.icone}</span>
                      <span>{lien.label}</span>
                    </Link>
                  ) : (
                    <span
                      key={lien.label}
                      title="Écran pas encore disponible"
                      className="flex cursor-not-allowed items-center gap-space-sm rounded-lg px-space-sm py-1.5 text-label-md text-primary-fixed/50"
                    >
                      <span className="material-symbols-outlined text-[18px]">{lien.icone}</span>
                      <span>{lien.label}</span>
                      <span className="ml-auto text-[10px] uppercase tracking-wider">Bientôt</span>
                    </span>
                  ),
                )}
              </div>
            </div>
          ))}
        </nav>
      </div>
      <div className="border-t border-primary-container p-space-md text-caption text-primary-fixed-dim">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-secondary-fixed" />
          Console interne
        </span>
      </div>
    </aside>
  );
}
