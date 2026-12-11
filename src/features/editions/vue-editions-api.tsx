"use client";

import { Badge } from "@/components/ui";
import { type Brut, dateHeure, liste, objet, texte } from "@/lib/api/brut";
import type { EditionsApi } from "@/lib/api/plateforme-reel";
import { Carte, Statut, Indicateurs } from "@/features/commun/blocs-module";
import { Op } from "@/features/commun/operation-champs";
import { Panneau, usePanneau } from "@/features/commun/panneau";
import { Fiche, TableauBrut } from "@/features/commun/tableau-brut";
import {
  lireJeuParametres,
  operationEditions as action,
} from "./actions-editions";
import { DetailVersion } from "./detail-version";
import { useT } from "@/i18n/client";

const STATUT_CAPACITE: Record<
  string,
  [string, "success" | "warning" | "muted"]
> = {
  available: ["Disponible", "success"],
  beta: ["Bêta", "warning"],
  roadmap: ["Feuille de route", "muted"],
};

function champsEdition(e: Brut, capacites: Brut[]) {
  const q = objet(e.quotas);
  const modules = capacites
    .filter(
      (c) => texte(c.family) === "business" && texte(c.status) !== "roadmap",
    )
    .map((c) => texte(c.key));
  return [
    { nom: "name", label: "Nom", requis: true, defaut: texte(e.name) },
    {
      nom: "modules",
      label: "Modules métier inclus",
      type: "zone" as const,
      requis: true,
      aide: `Clés séparées par des virgules. Disponibles : ${modules.join(", ") || "voir le catalogue"}.`,
      defaut: Array.isArray(e.modules)
        ? (e.modules as string[]).join(", ")
        : "",
    },
    {
      nom: "users",
      label: "Quota d’utilisateurs",
      type: "nombre" as const,
      defaut: texte(q.users),
    },
    {
      nom: "entities",
      label: "Quota d’entités",
      type: "nombre" as const,
      defaut: texte(q.entities),
    },
    {
      nom: "customRoles",
      label: "Rôles personnalisés",
      type: "case" as const,
      defaut: String(objet(e.features).customRoles === true),
    },
  ];
}

export function EditionsApiVue({ donnees }: { donnees: EditionsApi }) {
  const tr = useT();
  const { editions, capacites, jeux } = donnees;
  const panneau = usePanneau(lireJeuParametres);
  const jeu = panneau.ouvert?.ligne;
  return (
    <>
      <Indicateurs
        items={[
          {
            libelle: tr("Éditions"),
            valeur: editions.length,
            icone: "workspace_premium",
          },
          {
            libelle: tr("Capacités"),
            valeur: capacites.length,
            icone: "extension",
          },
          {
            libelle: tr("Jeux de paramètres"),
            valeur: jeux.length,
            icone: "tune",
          },
        ]}
      />
      <Carte
        titre={tr("Éditions")}
        sous={tr(
          "Une modification prend effet immédiatement pour tous les clients de l’Édition.",
        )}
        actions={
          <Op
            op="edition-enregistrer"
            titre="Créer une Édition"
            bouton="Nouvelle Édition"
            icone="add"
            action={action}
            champs={[
              {
                nom: "key",
                label: "Clé",
                requis: true,
                aide: "Ex. : essential, premium.",
              },
              ...champsEdition({}, capacites),
            ]}
          />
        }
      >
        <TableauBrut
          vide={tr("Aucune Édition.")}
          lignes={editions}
          colonnes={[
            [
              tr("Édition"),
              (e) => <span className="font-semibold">{texte(e.name)}</span>,
            ],
            [tr("Clé"), (e) => <span className="tabular">{texte(e.key)}</span>],
            [
              tr("Modules"),
              (e) =>
                Array.isArray(e.modules)
                  ? (e.modules as string[]).join(", ")
                  : "–",
            ],
            [
              tr("Quotas"),
              (e) => (
                <span className="tabular">{`${texte(objet(e.quotas).users) || "∞"} util. · ${texte(objet(e.quotas).entities) || "∞"} entités`}</span>
              ),
            ],
            [
              "",
              (e) =>
                e.hypothesis === true ? (
                  <Badge tone="warning">Hypothèse</Badge>
                ) : e.active === false ? (
                  <Badge tone="muted">Inactive</Badge>
                ) : (
                  <Badge tone="success">Active</Badge>
                ),
            ],
            [
              "",
              (e) => (
                <Op
                  op="edition-enregistrer"
                  titre={`Modifier l’Édition ${texte(e.name)}`}
                  bouton="Modifier"
                  petit
                  description="Remplace la définition : effet immédiat pour tous les clients de cette Édition."
                  action={action}
                  caches={{ key: texte(e.key) }}
                  champs={champsEdition(e, capacites)}
                />
              ),
            ],
          ]}
        />
      </Carte>

      <Carte
        titre={tr("Jeux de paramètres plateforme")}
        sous={tr(
          "Versions rédigées, approuvées par des personnes distinctes du rédacteur, puis en vigueur à leur date d’effet.",
        )}
      >
        <TableauBrut
          vide={tr("Aucun jeu de paramètres déclaré.")}
          lignes={jeux}
          onLigne={(k, o) => panneau.ouvrir(k, o)}
          colonnes={[
            [
              tr("Jeu"),
              (j) => (
                <span className="font-semibold">
                  {texte(j.label) || texte(j.key)}
                </span>
              ),
            ],
            [tr("Clé"), (j) => <span className="tabular">{texte(j.key)}</span>],
            [tr("Lot"), (j) => texte(j.epic)],
            [
              tr("Approbations exigées"),
              (j) => (
                <span className="tabular">{texte(j.requiredApprovals)}</span>
              ),
            ],
          ]}
        />
      </Carte>

      <Carte
        titre={tr("Catalogue des capacités")}
        sous={tr(
          "Famille « core » toujours incluse ; « business » selon l’Édition.",
        )}
      >
        <TableauBrut
          vide={tr("Catalogue vide.")}
          lignes={capacites}
          colonnes={[
            [
              tr("Capacité"),
              (c) => <span className="font-semibold">{texte(c.label)}</span>,
            ],
            [tr("Clé"), (c) => <span className="tabular">{texte(c.key)}</span>],
            [tr("Lot"), (c) => texte(c.epic)],
            [
              tr("Famille"),
              (c) => (texte(c.family) === "core" ? tr("Socle") : tr("Métier")),
            ],
            [
              tr("Statut"),
              (c) => {
                const [l, t] = STATUT_CAPACITE[texte(c.status)] ?? [
                  texte(c.status),
                  "muted" as const,
                ];
                return <Badge tone={t}>{l}</Badge>;
              },
            ],
            [
              tr("Permissions"),
              (c) => (
                <span className="text-caption">
                  {liste(c.permissions).length ||
                    (Array.isArray(c.permissions) ? c.permissions.length : 0)}
                </span>
              ),
            ],
          ]}
        />
      </Carte>

      <Panneau
        panneau={panneau}
        titre={tr("Jeu {v1}", { v1: texte(jeu?.label) || texte(jeu?.key) })}
        description={tr("Historique des versions et version en vigueur.")}
      >
        {(d) => {
          const key = texte(jeu?.key);
          const versions = liste(d.versions);
          const active = objet(d.active);
          return (
            <>
              <div className="flex flex-wrap gap-space-sm">
                <Op
                  op="param-rediger"
                  titre={tr("Rédiger une version")}
                  bouton={tr("Nouvelle version")}
                  icone="edit_note"
                  action={action}
                  caches={{ key }}
                  champs={[
                    {
                      nom: "values",
                      label: tr("Valeurs (JSON)"),
                      type: "zone",
                      requis: true,
                      defaut: JSON.stringify(active.values ?? {}, null, 2),
                    },
                    {
                      nom: "effectiveFrom",
                      label: tr("En vigueur à partir du"),
                      type: "date",
                    },
                    { nom: "reason", label: tr("Motif"), type: "zone" },
                  ]}
                />
              </div>
              <Carte titre={tr("Version en vigueur")}>
                {texte(active.version) ? (
                  <Fiche o={objet(active.values)} />
                ) : (
                  <p className="text-body-sm text-on-surface-variant">
                    {tr("Aucune version en vigueur.")}
                  </p>
                )}
              </Carte>
              <TableauBrut
                vide={tr("Aucune version.")}
                lignes={versions}
                colonnes={[
                  [
                    tr("Version"),
                    (x) => <span className="tabular">{texte(x.version)}</span>,
                  ],
                  [tr("Statut"), (x) => <Statut v={texte(x.status)} />],
                  [tr("Effet"), (x) => dateHeure(x.effectiveFrom)],
                  [
                    tr("Approbations"),
                    (x) => (
                      <span className="tabular">{`${Array.isArray(x.approvals) ? x.approvals.length : 0} / ${texte(x.requiredApprovals)}`}</span>
                    ),
                  ],
                  [
                    tr("Motif"),
                    (x) => texte(x.reason) || texte(x.rejectionReason),
                  ],
                  [
                    "",
                    (x) => {
                      const caches = { key, version: texte(x.version) };
                      const detail =
                        typeof x.version === "number" ? (
                          <DetailVersion cle={key} version={x.version} />
                        ) : null;
                      if (!/draft|awaiting/.test(texte(x.status)))
                        return <div className="flex justify-end">{detail}</div>;
                      return (
                        <div className="flex flex-wrap justify-end gap-space-xs">
                          {detail}
                          <Op
                            op="param-modifier"
                            titre="Modifier le brouillon"
                            bouton="Modifier"
                            petit
                            description="Annule les approbations recueillies ; vous ne pourrez plus approuver."
                            action={action}
                            caches={caches}
                            champs={[
                              {
                                nom: "values",
                                label: "Valeurs (JSON)",
                                type: "zone",
                                defaut: JSON.stringify(x.values ?? {}, null, 2),
                              },
                              {
                                nom: "effectiveFrom",
                                label: "En vigueur à partir du",
                                type: "date",
                                defaut: texte(x.effectiveFrom).slice(0, 10),
                              },
                              {
                                nom: "reason",
                                label: "Motif",
                                type: "zone",
                                defaut: texte(x.reason),
                              },
                            ]}
                          />
                          <Op
                            op="param-approuver"
                            titre="Approuver la version"
                            bouton="Approuver"
                            petit
                            action={action}
                            caches={{
                              ...caches,
                              expectedHash: texte(x.valuesHash),
                            }}
                            envoi="Approuver"
                          />
                          <Op
                            op="param-refuser"
                            titre="Refuser la version"
                            bouton="Refuser"
                            petit
                            action={action}
                            caches={caches}
                            champs={[
                              {
                                nom: "reason",
                                label: "Motif",
                                type: "zone",
                                motif: true,
                                requis: true,
                              },
                            ]}
                          />
                        </div>
                      );
                    },
                  ],
                ]}
              />
            </>
          );
        }}
      </Panneau>
    </>
  );
}
