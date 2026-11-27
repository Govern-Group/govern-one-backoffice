import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge, Card, CardHeader, EmptyState } from "@/components/ui";
import { BoutonStatut, StatutParIdentifiant } from "@/features/clients/bouton-statut";
import { FormulaireCreation } from "@/features/clients/formulaire-creation";
import { getClientsConnus, getEditions, type StatutClient } from "@/lib/api/clients";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Tenants & Déploiements" };

const STATUTS: Record<StatutClient, { label: string; tone: "secondary" | "muted" | "tertiary" | "outline" }> = {
  active: { label: "Actif", tone: "secondary" },
  provisioning: { label: "Provisionnement", tone: "muted" },
  suspended: { label: "Suspendu", tone: "tertiary" },
  failed: { label: "Échec", tone: "outline" },
};

async function ListeClients() {
  const clients = await getClientsConnus();
  if (!clients.length) {
    return (
      <EmptyState
        icon="apartment"
        title="Aucun client dans le journal récent"
        description="Les clients créés depuis ce back-office apparaîtront ici. Un client plus ancien se gère par son identifiant ci-dessous."
      />
    );
  }
  return (
    <ul className="divide-y divide-surface-variant">
      {clients.map((c) => {
        const statut = c.statut ? STATUTS[c.statut] : null;
        return (
          <li key={c.tenantId} className="flex items-center gap-space-lg py-space-md">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-fixed text-on-primary-fixed">
              <span className="material-symbols-outlined text-[18px]">apartment</span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-label-md font-semibold text-on-surface">{c.nom}</p>
              <p className="tabular font-mono text-caption text-on-surface-variant">
                {c.tenantId}
                {c.edition && ` · ${c.edition}`}
                {c.creeLe && ` · créé le ${formatDate(c.creeLe)}`}
              </p>
            </div>
            {statut && <Badge tone={statut.tone}>{statut.label}</Badge>}
            {(c.statut === "active" || c.statut === "suspended") && <BoutonStatut tenantId={c.tenantId} suspendu={c.statut === "suspended"} />}
          </li>
        );
      })}
    </ul>
  );
}

async function Creation() {
  return <FormulaireCreation editions={await getEditions()} />;
}

function Attente({ hauteur }: { hauteur: string }) {
  return <div aria-busy="true" className={`${hauteur} animate-pulse rounded-xl bg-surface-container`} />;
}

export default function Page() {
  return (
    <div className="flex flex-col">
      <div className="bg-surface-container-lowest p-space-xl">
        <span className="rounded bg-primary-container px-2 py-0.5 text-caption font-semibold uppercase tracking-wider text-on-primary">Clients & offres</span>
        <h1 className="mt-space-xs text-headline-lg font-bold tracking-tight text-primary">Tenants & Déploiements</h1>
        <p className="max-w-4xl text-body-md text-on-surface-variant">
          Provisionnement des organisations clientes (base dédiée, rôles par défaut, premier administrateur) et contrôle de leur accès.
        </p>
      </div>
      <div className="grid grid-cols-12 gap-space-xl p-space-xl">
        <div className="col-span-12 flex flex-col gap-space-xl xl:col-span-7">
          <Card>
            <CardHeader title="Clients connus" icon="list" subtitle="Reconstitué depuis le journal d’audit plateforme (pas encore de liste dans l’API)." />
            <div className="mt-space-md">
              <Suspense fallback={<Attente hauteur="h-40" />}>
                <ListeClients />
              </Suspense>
            </div>
          </Card>
          <Card>
            <CardHeader title="Suspendre ou réactiver" icon="power_settings_new" subtitle="Suspendre coupe l’accès et révoque les sessions ; réactiver impose une nouvelle connexion." />
            <div className="mt-space-md">
              <StatutParIdentifiant />
            </div>
          </Card>
        </div>
        <div className="col-span-12 xl:col-span-5">
          <Suspense fallback={<Attente hauteur="h-[36rem]" />}>
            <Creation />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
