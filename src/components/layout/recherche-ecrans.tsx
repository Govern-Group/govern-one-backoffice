"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { AUTRES_ECRANS, NAVIGATION } from "./navigation";
import { useT } from "@/i18n/client";

/** Sans accents ni casse, pour la recherche. */
const normaliser = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/** Recherche d’écran de la barre du haut : un clic ou Ctrl K (⌘ K) ouvre la fenêtre. */
export function RechercheEcrans() {
  const t = useT();
  const router = useRouter();
  const [ouvert, setOuvert] = useState(false);
  const [requete, setRequete] = useState("");
  const [index, setIndex] = useState(0);
  const champ = useRef<HTMLInputElement>(null);

  const ouvrir = () => {
    setRequete("");
    setIndex(0);
    setOuvert(true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setRequete("");
        setIndex(0);
        setOuvert((o) => !o);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (ouvert) champ.current?.focus();
  }, [ouvert]);

  const q = normaliser(requete.trim());
  const resultats = [...NAVIGATION, ...AUTRES_ECRANS].flatMap((s) =>
    s.liens.map((l) => ({ ...l, section: t(s.titre), libelle: t(l.label) })),
  ).filter((l) => !q || normaliser(l.libelle).includes(q) || normaliser(l.section).includes(q));
  const courant = Math.min(index, Math.max(resultats.length - 1, 0));

  const aller = (href: string) => {
    setOuvert(false);
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") setOuvert(false);
    else if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((courant + 1) % Math.max(resultats.length, 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((courant - 1 + resultats.length) % Math.max(resultats.length, 1));
    } else if (e.key === "Enter" && resultats[courant]) {
      e.preventDefault();
      aller(resultats[courant].href);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={ouvrir}
        aria-haspopup="dialog"
        aria-label={t("Rechercher un écran")}
        className="relative flex h-input w-80 items-center gap-space-sm rounded-xl border border-outline-variant bg-surface-container-lowest pr-16 pl-space-md text-left text-body-sm text-outline transition-colors hover:border-outline"
      >
        <span className="material-symbols-outlined text-icon-md">search</span>
        <span className="truncate">{t("Rechercher un écran…")}</span>
        <kbd className="pointer-events-none absolute right-space-md rounded border border-outline-variant bg-surface-container px-1.5 py-0.5 font-sans text-mini text-on-surface-variant">
          Ctrl K
        </kbd>
      </button>

      {/* Portail : la barre du haut (fixe, z-40) enfermerait la fenêtre sous la barre latérale. */}
      {ouvert &&
        createPortal(
          <div className="fixed inset-0 z-60 flex items-start justify-center p-space-4xl">
            <div onClick={() => setOuvert(false)} className="absolute inset-0 bg-ink/50" />
            <div
              role="dialog"
              aria-modal="true"
              aria-label={t("Rechercher un écran")}
              onKeyDown={onKeyDown}
              className="relative w-full max-w-lg overflow-hidden rounded-xl border border-line bg-surface-container-lowest shadow-modal"
            >
              <div className="flex items-center gap-space-sm border-b border-line px-space-lg">
                <span className="material-symbols-outlined text-icon-lg text-outline">search</span>
                <input
                  ref={champ}
                  value={requete}
                  onChange={(e) => {
                    setRequete(e.target.value);
                    setIndex(0);
                  }}
                  placeholder={t("Aller à un écran…")}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls="resultats-recherche"
                  aria-activedescendant={resultats[courant] ? `resultat-${courant}` : undefined}
                  className="h-input flex-1 bg-transparent text-body-md text-on-surface outline-none focus-visible:outline-none"
                />
                <kbd className="rounded border border-outline-variant px-1 text-tiny text-outline">Échap</kbd>
              </div>
              <ul id="resultats-recherche" role="listbox" className="max-h-96 overflow-y-auto p-space-sm">
                {resultats.length === 0 && (
                  <li className="px-space-sm py-space-lg text-center text-body-sm text-on-surface-variant">
                    {t("Aucun écran ne correspond.")}
                  </li>
                )}
                {resultats.map((r, i) => (
                  <li
                    key={r.href}
                    id={`resultat-${i}`}
                    role="option"
                    aria-selected={i === courant}
                    onMouseEnter={() => setIndex(i)}
                    onClick={() => aller(r.href)}
                    className={cn(
                      "flex cursor-pointer items-center gap-space-sm rounded-xl px-space-sm py-2 text-label-md",
                      i === courant ? "bg-forest-tint text-primary" : "text-on-surface-variant",
                    )}
                  >
                    <span
                      className={cn(
                        "material-symbols-outlined text-icon-md",
                        i === courant ? "text-secondary" : "text-outline",
                      )}
                    >
                      {r.icone}
                    </span>
                    <span className="flex-1 truncate">{r.libelle}</span>
                    <span className="text-caption text-outline">{r.section}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
