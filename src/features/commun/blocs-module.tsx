import Link from "next/link";
import type { ReactNode } from "react";
import { Badge, type BadgeTone } from "@/components/ui";
import { Tr } from "@/i18n/client";

/** Carte de section des écrans réels. */
export function Carte({
  titre,
  sous,
  actions,
  children,
}: {
  titre: string;
  sous?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="flex flex-col overflow-hidden rounded-full border border-line bg-surface-container-lowest shadow-hairline">
      <header className="flex flex-wrap items-start justify-between gap-space-md border-b border-line px-space-xl py-space-lg">
        <div className="flex min-w-0 items-start gap-space-sm">
          <span
            aria-hidden
            className="mt-1.5 h-4 w-1 shrink-0 rounded-full bg-secondary"
          />
          <div className="min-w-0">
            <h2 className="text-headline-sm font-bold tracking-tight text-primary">
              {titre}
            </h2>
            {sous && (
              <p className="mt-0.5 max-w-3xl text-body-sm text-on-surface-variant">
                {sous}
              </p>
            )}
          </div>
        </div>
        {actions && (
          <div className="flex flex-wrap gap-space-sm">{actions}</div>
        )}
      </header>
      <div className="flex flex-col gap-space-md px-space-xl py-space-lg">
        {children}
      </div>
    </section>
  );
}

export const Vide = ({ children }: { children: ReactNode }) => (
  <p className="flex items-center gap-space-sm rounded-xl border border-dashed border-line bg-canvas px-space-lg py-space-md text-body-sm text-on-surface-variant">
    <span
      aria-hidden
      className="material-symbols-outlined text-[18px] text-outline"
    >
      inbox
    </span>
    <span>{children}</span>
  </p>
);

/** Tableau simple : en-têtes et cellules déjà rendues. */
export function Tableau({
  colonnes,
  lignes,
  vide,
  onLigne,
}: {
  colonnes: string[];
  lignes: { cle: string; cellules: ReactNode[] }[];
  vide: string;
  onLigne?: (cle: string) => void;
}) {
  if (!lignes.length) return <Vide>{vide}</Vide>;
  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full border-collapse">
        <thead className="bg-canvas">
          <tr>
            {colonnes.map((c, i) => (
              <th
                key={i}
                className="whitespace-nowrap px-space-md py-space-sm text-left text-caption font-semibold uppercase tracking-wider text-on-surface-variant"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lignes.map((l) => (
            <tr
              key={l.cle}
              onClick={onLigne ? () => onLigne(l.cle) : undefined}
              className={`border-t border-line transition-colors hover:bg-canvas ${onLigne ? "cursor-pointer" : ""}`}
            >
              {l.cellules.map((c, i) => (
                <td
                  key={i}
                  className="px-space-md py-space-sm align-top text-body-sm text-on-surface"
                >
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const TONS: Record<string, BadgeTone> = {
  active: "success",
  approved: "success",
  validated: "success",
  closed: "success",
  issued: "success",
  done: "success",
  effective: "success",
  resolved: "success",
  adopted: "success",
  published: "success",
  "in-force": "success",
  draft: "muted",
  planned: "muted",
  preparation: "muted",
  cancelled: "muted",
  archived: "muted",
  submitted: "info",
  "in-progress": "info",
  fieldwork: "info",
  reporting: "info",
  sent: "info",
  open: "warning",
  pending: "warning",
  returned: "warning",
  "to-verify": "warning",
  rejected: "danger",
  overdue: "danger",
  late: "danger",
  "no-response": "danger",
  ineffective: "danger",
};
export const LIBELLES_STATUT: Record<string, string> = {
  active: "Actif",
  approved: "Approuvé",
  validated: "Validé",
  closed: "Clos",
  issued: "Émis",
  done: "Terminé",
  effective: "Efficace",
  resolved: "Résolu",
  adopted: "Adopté",
  published: "Publié",
  "in-force": "En vigueur",
  amended: "Modifié",
  replaced: "Remplacé",
  repealed: "Abrogé",
  draft: "Brouillon",
  planned: "Planifié",
  preparation: "Préparation",
  cancelled: "Annulé",
  archived: "Archivé",
  submitted: "Soumis",
  "in-progress": "En cours",
  fieldwork: "Terrain",
  reporting: "Rapport",
  sent: "Envoyé",
  open: "Ouvert",
  pending: "En attente",
  returned: "Renvoyé",
  "to-verify": "À vérifier",
  rejected: "Refusé",
  overdue: "En retard",
  late: "En retard",
  "no-response": "Sans réponse",
  ineffective: "Inefficace",
  closure: "Clôture",
};

export function Statut({ v }: { v: string }) {
  if (!v) return null;
  return (
    <Badge tone={TONS[v] ?? "neutral"}>
      <Tr>{LIBELLES_STATUT[v] ?? v}</Tr>
    </Badge>
  );
}

export const GRAVITES = [
  { value: "low", label: "Faible" },
  { value: "medium", label: "Modérée" },
  { value: "high", label: "Élevée" },
  { value: "critical", label: "Critique" },
];
export function Gravite({ v }: { v: string }) {
  if (!v) return null;
  return (
    <Badge
      tone={
        v === "critical" || v === "high"
          ? "danger"
          : v === "medium"
            ? "warning"
            : "muted"
      }
    >
      <Tr>{GRAVITES.find((g) => g.value === v)?.label ?? v}</Tr>
    </Badge>
  );
}

/** Bandeau d’un écran : surtitre de section, titre, sous-titre et onglets. */
export function EnTeteModule({
  section,
  titre,
  sous,
  onglets = [],
  actif = "",
}: {
  section?: string;
  titre: string;
  sous: string;
  onglets?: { href: string; libelle: string }[];
  actif?: string;
}) {
  const avecOnglets = onglets.length > 1;
  return (
    <header className="relative overflow-hidden border-b border-line bg-surface-container-lowest">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(700px_260px_at_100%_0%,var(--color-forest-tint)_0%,transparent_70%)]"
      />
      <div
        className={`relative flex flex-col gap-space-xs px-space-2xl pt-space-2xl ${avecOnglets ? "pb-0" : "pb-space-xl"}`}
      >
        {section && (
          <span className="flex items-center gap-space-xs text-caption font-semibold uppercase tracking-wider text-secondary">
            <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
            <Tr>{section}</Tr>
          </span>
        )}
        <h1 className="text-headline-lg font-extrabold tracking-tight text-primary">
          {titre}
        </h1>
        <p className="max-w-3xl text-body-md text-on-surface-variant">{sous}</p>
        {avecOnglets && (
          <nav className="-mb-px mt-space-md flex flex-wrap gap-space-lg">
            {onglets.map((o) => (
              <Link
                key={o.href}
                href={o.href}
                aria-current={o.href === actif ? "page" : undefined}
                className={`border-b-2 pb-space-sm font-label-md text-label-md transition-colors ${o.href === actif ? "border-secondary font-semibold text-primary" : "border-transparent text-on-surface-variant hover:border-line hover:text-primary"}`}
              >
                <Tr>{o.libelle}</Tr>
              </Link>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}

/** Indicateur de synthèse affiché en tête d’écran. */
export type Indicateur = {
  libelle: string;
  valeur: number | string;
  icone: string;
  alerte?: boolean;
};

/** Rangée d’indicateurs de synthèse (comptes calculés sur les données déjà lues). */
export function Indicateurs({ items }: { items: Indicateur[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(12rem,1fr))] gap-space-md">
      {items.map((x) => (
        <div
          key={x.libelle}
          className="flex items-center gap-space-md rounded-full border border-line bg-surface-container-lowest p-space-lg shadow-hairline"
        >
          <span
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${x.alerte ? "bg-warning-tint text-warning" : "bg-forest-tint text-secondary"}`}
          >
            <span className="material-symbols-outlined text-[22px]">
              {x.icone}
            </span>
          </span>
          <div className="min-w-0">
            <p
              className={`tabular text-headline-md font-extrabold leading-none tracking-tight ${x.alerte ? "text-warning" : "text-primary"}`}
            >
              {x.valeur}
            </p>
            <p className="mt-1 truncate text-caption font-semibold uppercase tracking-wider text-on-surface-variant">
              {x.libelle}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
