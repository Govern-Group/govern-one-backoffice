"use client";

import { Badge } from "@/components/ui";
import { type Brut, jour, liste, objet, premier, texte } from "@/lib/api/brut";
import type { PaysApi } from "@/lib/api/plateforme-reel";
import { Carte, Statut, Vide } from "@/features/commun/blocs-module";
import {
  type ChampOp,
  Op,
  type Option,
} from "@/features/commun/operation-champs";
import { Panneau, usePanneau } from "@/features/commun/panneau";
import { Fiche, TableauBrut } from "@/features/commun/tableau-brut";
import { lirePays, operationPays as action } from "./actions-pays";
import { useT } from "@/i18n/client";

const CONCLUSIONS: Option[] = [
  { value: "acceptable", label: "Acceptable" },
  { value: "conditional", label: "Sous conditions" },
  { value: "local-hosting-required", label: "Hébergement local exigé" },
];
const libConclusion = (c: string) =>
  CONCLUSIONS.find((x) => x.value === c)?.label ?? c;
const avisDe = (p: Brut) => objet(p.clearance ?? p.opinion);

const nomPays = (p: Brut) =>
  typeof p.name === "string"
    ? p.name
    : texte(objet(p.name).fr) || texte(objet(p.name).en);
const STATUTS_PAYS: Record<
  string,
  [string, "success" | "warning" | "danger" | "muted" | "info"]
> = {
  baseline: ["Socle (ouvert)", "info"],
  active: ["Activé", "success"],
  cleared: ["Avis favorable", "success"],
  conditional: ["Sous conditions", "warning"],
  "not-cleared": ["Sans avis", "muted"],
  blocked: ["Bloqué", "danger"],
};
const StatutPays = ({ v }: { v: string }) => {
  const [l, t] = STATUTS_PAYS[v] ?? [v || "–", "muted" as const];
  return <Badge tone={t}>{l}</Badge>;
};

const champsAvis = (): ChampOp[] => [
  { nom: "reference", label: "Référence de l’avis", requis: true },
  { nom: "counsel", label: "Conseil local", requis: true },
  { nom: "opinionDate", label: "Date de l’avis", type: "date", requis: true },
  {
    nom: "conclusion",
    label: "Conclusion",
    type: "choix",
    options: CONCLUSIONS,
    requis: true,
  },
  {
    nom: "conditions",
    label: "Conditions",
    type: "zone",
    aide: "Une par ligne.",
  },
  { nom: "reviewDue", label: "À revoir avant le", type: "date" },
  { nom: "documentName", label: "Document : nom", requis: true },
  {
    nom: "documentSha256",
    label: "Document : empreinte SHA-256",
    requis: true,
  },
  { nom: "decisionOwner", label: "Décisionnaire (si hébergement local exigé)" },
];

export function PaysApiVue({ donnees }: { donnees: PaysApi }) {
  const tr = useT();
  const panneau = usePanneau(lirePays);
  return (
    <>
      <Carte
        titre={tr("Fiches pays")}
        sous={tr(
          "Aucun pays activé sans avis du conseil local à jour et conditions remplies ; l’activation revient à une autre personne que le rédacteur.",
        )}
        actions={
          <Op
            op="pays-avis"
            titre="Enregistrer l’avis du conseil local"
            bouton="Enregistrer un avis"
            icone="gavel"
            action={action}
            champs={[
              { nom: "code", label: "Pays (code ISO)", requis: true },
              ...champsAvis(),
            ]}
          />
        }
      >
        <TableauBrut
          vide={tr("Aucune fiche pays.")}
          lignes={donnees.pays}
          onLigne={(k, o) => panneau.ouvrir(k, o)}
          colonnes={[
            [
              tr("Pays"),
              (p) => (
                <span className="tabular font-semibold">{texte(p.code)}</span>
              ),
            ],
            [tr("Nom"), (p) => nomPays(p)],
            [
              tr("Avis"),
              (p) =>
                texte(avisDe(p).conclusion) ? (
                  libConclusion(texte(avisDe(p).conclusion))
                ) : (
                  <Badge tone="warning">Sans avis</Badge>
                ),
            ],
            [tr("À revoir avant"), (p) => jour(avisDe(p).reviewDue)],
            [tr("Statut"), (p) => <StatutPays v={texte(p.status)} />],
            [
              tr("Nouveaux clients"),
              (p) =>
                p.acceptsNewOrganizations === true
                  ? tr("Acceptés")
                  : tr("Fermés"),
            ],
          ]}
        />
      </Carte>

      <Panneau
        panneau={panneau}
        titre={tr("Pays {v1} · {v2}", {
          v1: panneau.ouvert?.id ?? "",
          v2: nomPays(panneau.ouvert?.ligne ?? {}),
        })}
      >
        {(d) => {
          const code = panneau.ouvert?.id ?? "";
          const avis = avisDe(d);
          const conditions = Array.isArray(avis.conditions)
            ? (avis.conditions as unknown[])
            : [];
          const historique = liste(premier(d, "history", "versions"));
          return (
            <>
              <div className="flex flex-wrap gap-space-sm">
                <Op
                  op="pays-avis"
                  titre={tr("Nouvel avis du conseil local")}
                  bouton={tr("Nouvel avis")}
                  icone="gavel"
                  action={action}
                  caches={{ code }}
                  champs={champsAvis()}
                />
                <Op
                  op="pays-activer"
                  titre={tr("Activer le pays {code}", { code })}
                  bouton={tr("Activer le pays")}
                  icone="flag"
                  action={action}
                  caches={{ code }}
                  envoi={tr("Activer")}
                />
              </div>
              <Carte titre={tr("Conditions de l’avis")}>
                {conditions.length ? (
                  <TableauBrut
                    vide=""
                    lignes={conditions.map((c) =>
                      typeof c === "string" ? { text: c } : objet(c),
                    )}
                    colonnes={[
                      [
                        tr("Condition"),
                        (c) => texte(premier(c, "text", "label")),
                      ],
                      [
                        tr("État"),
                        (c) =>
                          c.fulfilled === true || texte(c.fulfilledAt) ? (
                            <Badge tone="success">Remplie</Badge>
                          ) : (
                            <Badge tone="warning">À remplir</Badge>
                          ),
                      ],
                      [
                        "",
                        (c, i) =>
                          c.fulfilled === true ||
                          texte(c.fulfilledAt) ? null : (
                            <Op
                              op="pays-condition"
                              titre="Marquer la condition remplie"
                              bouton="Remplie"
                              petit
                              action={action}
                              caches={{ code, index: String(i) }}
                              envoi="Confirmer"
                            />
                          ),
                      ],
                    ]}
                  />
                ) : (
                  <Vide>{tr("Aucune condition.")}</Vide>
                )}
              </Carte>
              <Carte titre={tr("Avis en vigueur")}>
                <Fiche o={avis} masquer={["conditions"]} />
              </Carte>
              {historique.length > 0 && (
                <Carte titre={tr("Historique")}>
                  <TableauBrut
                    vide=""
                    lignes={historique}
                    colonnes={[
                      [
                        tr("Version"),
                        (h, i) => (
                          <span className="tabular">
                            {texte(h.version) || i + 1}
                          </span>
                        ),
                      ],
                      [
                        tr("Conclusion"),
                        (h) =>
                          libConclusion(
                            texte(
                              objet(h.clearance).conclusion ?? h.conclusion,
                            ),
                          ),
                      ],
                      [
                        tr("Le"),
                        (h) => jour(h.at ?? h.recordedAt ?? h.opinionDate),
                      ],
                    ]}
                  />
                </Carte>
              )}
            </>
          );
        }}
      </Panneau>
    </>
  );
}
