import type { ReactNode } from "react";
import { type Brut, dateHeure, texte } from "@/lib/api/brut";
import { Tableau, Vide } from "./blocs-module";
import { useT } from "@/i18n/client";

/** Colonne d’un tableau lu dans l’API : libellé et rendu de la cellule. */
export type Colonne = [string, (o: Brut, i: number) => ReactNode];

/** Tableau d’objets bruts : la clé de ligne est l’identifiant (`id`, `key`, `code`) ou la position. */
export function TableauBrut({
  colonnes,
  lignes,
  vide,
  onLigne,
}: {
  colonnes: Colonne[];
  lignes: Brut[];
  vide: string;
  onLigne?: (cle: string, o: Brut) => void;
}) {
  const cle = (o: Brut, i: number) =>
    texte(o.id ?? o._id ?? o.key ?? o.code) || String(i);
  return (
    <Tableau
      colonnes={colonnes.map(([l]) => l)}
      vide={vide}
      onLigne={
        onLigne
          ? (k) => onLigne(k, lignes.find((o, i) => cle(o, i) === k) ?? {})
          : undefined
      }
      lignes={lignes.map((o, i) => ({
        cle: cle(o, i),
        cellules: colonnes.map(([, f]) => f(o, i)),
      }))}
    />
  );
}

const valeur = (v: unknown): ReactNode => {
  if (v === null || v === undefined || v === "") return "–";
  if (typeof v === "boolean") return v ? "Oui" : "Non";
  if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}T/.test(v))
    return dateHeure(v);
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (Array.isArray(v) && v.every((x) => typeof x !== "object"))
    return v.join(", ") || "–";
  return (
    <pre className="max-h-48 overflow-auto whitespace-pre-wrap rounded-xl border border-line bg-canvas p-space-sm font-mono text-label-sm">
      {JSON.stringify(v, null, 2)}
    </pre>
  );
};

/** Fiche clé / valeur d’un objet lu dans l’API (libellés fournis, sinon la clé). */
export function Fiche({
  o,
  libelles = {},
  masquer = [],
}: {
  o: Brut;
  libelles?: Record<string, string>;
  masquer?: string[];
}) {
  const t = useT();
  const cles = Object.keys(o).filter((k) => !masquer.includes(k));
  if (!cles.length) return <Vide>{t("Aucune donnée.")}</Vide>;
  return (
    <dl className="grid grid-cols-1 overflow-hidden rounded-xl border border-line text-body-sm md:grid-cols-[minmax(12rem,auto)_1fr]">
      {cles.map((k, i) => (
        <div key={k} className="contents">
          <dt
            className={`bg-canvas px-space-md py-space-sm text-label-sm font-semibold text-on-surface-variant ${i ? "border-t border-line" : ""}`}
          >
            {libelles[k] ?? k}
          </dt>
          <dd
            className={`min-w-0 break-words px-space-md py-space-sm text-on-surface ${i ? "md:border-t md:border-line" : ""}`}
          >
            {valeur(o[k])}
          </dd>
        </div>
      ))}
    </dl>
  );
}
