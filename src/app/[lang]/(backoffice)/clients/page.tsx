import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge, Card, CardHeader, EmptyState } from "@/components/ui";
import {
  BoutonStatut,
  StatutParIdentifiant,
} from "@/features/clients/bouton-statut";
import {
  BoutonEdition,
  FormulaireEdition,
} from "@/features/clients/changer-edition";
import { FormulaireCreation } from "@/features/clients/formulaire-creation";
import { EnTeteModule } from "@/features/commun/blocs-module";
import { CorpsModule } from "@/features/commun/module-api";
import {
  getClientsConnus,
  getEditions,
  type StatutClient,
} from "@/lib/api/clients";
import { formatDate } from "@/lib/format";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Tenants & Déploiements") };
}

const STATUTS: Record<
  StatutClient,
  { label: string; tone: "secondary" | "muted" | "tertiary" | "outline" }
> = {
  active: { label: "Actif", tone: "secondary" },
  provisioning: { label: "Provisionnement", tone: "muted" },
  suspended: { label: "Suspendu", tone: "tertiary" },
  failed: { label: "Échec", tone: "outline" },
};

async function ListeClients() {
  const t = await getT();
  const [clients, editions] = await Promise.all([
    getClientsConnus(),
    getEditions(),
  ]);
  if (!clients.length) {
    return (
      <EmptyState
        icon="apartment"
        title={t("Aucun client dans le journal récent")}
        description={t(
          "Les clients créés depuis ce back-office apparaîtront ici. Un client plus ancien se gère par son identifiant ci-dessous.",
        )}
      />
    );
  }
  return (
    <ul className="flex flex-col gap-space-sm">
      {clients.map((c) => {
        const statut = c.statut ? STATUTS[c.statut] : null;
        return (
          <li
            key={c.tenantId}
            className="flex items-center gap-space-lg rounded-xl border border-line px-space-md py-space-md transition-colors hover:border-secondary/40 hover:bg-canvas"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-tint text-secondary">
              <span className="material-symbols-outlined text-[18px]">
                apartment
              </span>
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-label-md font-semibold text-on-surface">
                {c.nom}
              </p>
              <p className="tabular font-mono text-caption text-on-surface-variant">
                {c.tenantId}
                {c.edition && ` · ${c.edition}`}
                {c.creeLe && t(" · créé le {v1}", { v1: formatDate(c.creeLe) })}
              </p>
            </div>
            {statut && <Badge tone={statut.tone}>{t(statut.label)}</Badge>}
            {(c.statut === "active" || c.statut === "suspended") && (
              <BoutonEdition
                tenantId={c.tenantId}
                nom={c.nom}
                editionActuelle={c.edition}
                editions={editions}
              />
            )}
            {(c.statut === "active" || c.statut === "suspended") && (
              <BoutonStatut
                tenantId={c.tenantId}
                suspendu={c.statut === "suspended"}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}

async function Creation() {
  return <FormulaireCreation editions={await getEditions()} />;
}

async function EditionParIdentifiant() {
  return <FormulaireEdition editions={await getEditions()} />;
}

function Attente({ hauteur }: { hauteur: string }) {
  return (
    <div
      aria-busy="true"
      className={`${hauteur} animate-pulse rounded-full bg-surface-container`}
    />
  );
}

export default async function Page() {
  const t = await getT();
  return (
    <div className="flex flex-col">
      <EnTeteModule
        section="Clients & support"
        titre={t("Tenants & Déploiements")}
        sous={t(
          "Provisionnement des organisations clientes (base dédiée, rôles par défaut, premier administrateur) et contrôle de leur accès.",
        )}
      />
      <CorpsModule>
        <div className="grid grid-cols-12 gap-space-xl">
          <div className="col-span-12 flex flex-col gap-space-xl xl:col-span-7">
            <Card>
              <CardHeader
                title={t("Clients connus")}
                icon="list"
                subtitle={t(
                  "Reconstitué depuis le journal d’audit plateforme (pas encore de liste dans l’API).",
                )}
              />
              <div className="mt-space-md">
                <Suspense fallback={<Attente hauteur="h-40" />}>
                  <ListeClients />
                </Suspense>
              </div>
            </Card>
            <Card>
              <CardHeader
                title={t("Suspendre ou réactiver")}
                icon="power_settings_new"
                subtitle={t(
                  "Suspendre coupe l’accès et révoque les sessions ; réactiver impose une nouvelle connexion.",
                )}
              />
              <div className="mt-space-md">
                <StatutParIdentifiant />
              </div>
            </Card>
            <Card>
              <CardHeader
                title={t("Changer l’Édition")}
                icon="workspace_premium"
                subtitle={t(
                  "Aperçu de l’impact (modules, quotas, rôles) avant application ; motif obligatoire pour une Édition inférieure. Effet immédiat, journalisé.",
                )}
              />
              <div className="mt-space-md">
                <Suspense fallback={<Attente hauteur="h-24" />}>
                  <EditionParIdentifiant />
                </Suspense>
              </div>
            </Card>
          </div>
          <div className="col-span-12 xl:col-span-5">
            <Suspense fallback={<Attente hauteur="h-[36rem]" />}>
              <Creation />
            </Suspense>
          </div>
        </div>
      </CorpsModule>
    </div>
  );
}
