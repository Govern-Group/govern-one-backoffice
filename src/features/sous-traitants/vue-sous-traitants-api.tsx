"use client";

import { Badge } from "@/components/ui";
import { type Brut, jour, liste, objet, premier, texte } from "@/lib/api/brut";
import type { SousTraitantsApi } from "@/lib/api/plateforme-reel";
import {
  Carte,
  Statut,
  Vide,
  Indicateurs,
} from "@/features/commun/blocs-module";
import { Calcul } from "@/features/commun/calcul";
import { type ChampOp, Op } from "@/features/commun/operation-champs";
import { Panneau, usePanneau } from "@/features/commun/panneau";
import { Fiche, TableauBrut } from "@/features/commun/tableau-brut";
import {
  lireResumeTrust,
  lireSousTraitant,
  operationSousTraitants as action,
} from "./actions-sous-traitants";
import { useT } from "@/i18n/client";

/** Champs d’une fiche, préremplis depuis la version courante. */
function champsFiche(f: Brut): ChampOp[] {
  const dpa = objet(f.dpa);
  return [
    { nom: "name", label: "Nom", requis: true, defaut: texte(f.name) },
    {
      nom: "service",
      label: "Service rendu",
      requis: true,
      defaut: texte(f.service),
    },
    {
      nom: "purpose",
      label: "Finalité",
      type: "zone",
      requis: true,
      defaut: texte(f.purpose),
    },
    {
      nom: "dataCategories",
      label: "Catégories de données",
      requis: true,
      aide: "Séparées par des virgules.",
      defaut: Array.isArray(f.dataCategories)
        ? f.dataCategories.join(", ")
        : "",
    },
    {
      nom: "hostingCountry",
      label: "Pays d’hébergement",
      requis: true,
      defaut: texte(f.hostingCountry),
      aide: "Différent de l’hébergement principal : transfert « à analyser ».",
    },
    {
      nom: "transferAnalysisRef",
      label: "Référence de l’analyse de transfert",
      defaut: texte(f.transferAnalysisRef),
    },
    {
      nom: "dpaStatus",
      label: "Accord de traitement",
      type: "choix",
      options: [
        { value: "signed", label: "Signé" },
        { value: "unsigned", label: "Non signé" },
      ],
      defaut: texte(dpa.status) || "unsigned",
    },
    {
      nom: "dpaDate",
      label: "Signé le",
      type: "date",
      defaut: texte(dpa.date).slice(0, 10),
    },
    {
      nom: "dpaVersion",
      label: "Version de l’accord",
      defaut: texte(dpa.version),
    },
    {
      nom: "dpaDocument",
      label: "Référence du document",
      defaut: texte(dpa.document),
    },
    {
      nom: "ulterieurs",
      label: "Sous-traitants ultérieurs",
      type: "zone",
      aide: "Un par ligne : « nom : pays : service ».",
      defaut: liste(f.subprocessors)
        .map(
          (s) => `${texte(s.name)} : ${texte(s.country)} : ${texte(s.service)}`,
        )
        .join("\n"),
    },
    {
      nom: "reviewDate",
      label: "Date de revue",
      type: "date",
      requis: true,
      defaut: texte(f.reviewDate).slice(0, 10),
    },
    {
      nom: "effectiveDate",
      label: "Date d’effet",
      type: "date",
      requis: true,
      aide: "Hors urgence : 30 jours au moins après la validation.",
    },
    {
      nom: "emergency",
      label: "Changement d’urgence (CTO et RSSI)",
      type: "case",
    },
    { nom: "reason", label: "Motif", type: "zone", motif: true, requis: true },
  ];
}

const courante = (s: Brut) => {
  const versions = liste(s.versions);
  return versions.length ? { ...s, ...versions[versions.length - 1] } : s;
};

export function SousTraitantsApiVue({
  donnees,
}: {
  donnees: SousTraitantsApi;
}) {
  const t = useT();
  const { registre, controle } = donnees;
  const panneau = usePanneau(lireSousTraitant);
  const defauts = liste(
    controle?.failures ?? controle?.items ?? controle?.issues,
  );
  return (
    <>
      <Indicateurs
        items={[
          {
            libelle: t("Sous-traitants"),
            valeur: registre.length,
            icone: "hub",
          },
          {
            libelle: t("En défaut"),
            valeur: defauts.length,
            icone: "report",
            alerte: defauts.length > 0,
          },
        ]}
      />
      {controle && (
        <Carte
          titre={t("Contrôle de déploiement")}
          sous={t(
            "Sous-traitants actifs en défaut : un résultat négatif doit bloquer le déploiement.",
          )}
        >
          {controle.ok === true ? (
            <p className="flex items-center gap-space-sm text-body-sm">
              <Badge tone="success">{t("Conforme")}</Badge>{" "}
              {t("Aucun sous-traitant actif en défaut.")}
            </p>
          ) : (
            <TableauBrut
              vide={t("Défauts non détaillés.")}
              lignes={defauts}
              colonnes={[
                [
                  t("Sous-traitant"),
                  (d) => texte(premier(d, "name", "key", "id")),
                ],
                [
                  t("Défauts"),
                  (d) =>
                    Array.isArray(d.reasons)
                      ? d.reasons.join(", ")
                      : texte(premier(d, "reason", "issue")),
                ],
              ]}
            />
          )}
        </Carte>
      )}
      <Carte
        titre={t("Registre des sous-traitants")}
        sous={t(
          "Fiches versionnées, accord de traitement, transferts à analyser, revue annuelle.",
        )}
        actions={
          <Op
            op="st-proposer"
            titre="Proposer un nouveau sous-traitant"
            bouton="Nouveau sous-traitant"
            icone="add_business"
            action={action}
            champs={[
              { nom: "key", label: "Clé", requis: true },
              ...champsFiche({}),
            ]}
          />
        }
      >
        <TableauBrut
          vide={t("Registre vide.")}
          lignes={registre}
          onLigne={(k, o) => panneau.ouvrir(k, o)}
          colonnes={[
            [
              t("Sous-traitant"),
              (s) => (
                <span className="font-semibold">{texte(courante(s).name)}</span>
              ),
            ],
            [t("Service"), (s) => texte(courante(s).service)],
            [t("Hébergement"), (s) => texte(courante(s).hostingCountry)],
            [
              t("Accord"),
              (s) =>
                texte(objet(courante(s).dpa).status) === "signed" ? (
                  <Badge tone="success">Signé</Badge>
                ) : (
                  <Badge tone="warning">Non signé</Badge>
                ),
            ],
            [
              t("Revue"),
              (s) =>
                s.reviewDue === true || s.toReview === true ? (
                  <Badge tone="warning">À revoir</Badge>
                ) : (
                  jour(courante(s).reviewDate)
                ),
            ],
            [t("Statut"), (s) => <Statut v={texte(s.status)} />],
          ]}
        />
      </Carte>
      <Carte
        titre={t("Version résumée pour le Trust Center")}
        sous={t("Sans contrat ni condition commerciale.")}
      >
        <Calcul
          libelle={t("Afficher le résumé")}
          lancer={() => lireResumeTrust()}
        />
      </Carte>

      <Panneau
        panneau={panneau}
        titre={t("Sous-traitant {v1}", {
          v1: texte(courante(panneau.ouvert?.ligne ?? {}).name),
        })}
      >
        {(d) => {
          const id = panneau.ouvert?.id ?? "";
          const versions = liste(d.versions);
          return (
            <>
              <div className="flex flex-wrap gap-space-sm">
                <Op
                  op="st-changer"
                  titre={t("Proposer un changement")}
                  bouton={t("Proposer un changement")}
                  icone="edit"
                  action={action}
                  caches={{ id }}
                  champs={champsFiche(courante(d))}
                />
                <Op
                  op="st-activer"
                  titre={t("Activer pour des données de clients réels")}
                  bouton={t("Activer")}
                  icone="play_circle"
                  action={action}
                  caches={{ id }}
                  envoi={t("Activer")}
                />
                <Op
                  op="st-revue"
                  titre={t("Enregistrer la revue annuelle")}
                  bouton={t("Revue annuelle")}
                  icone="event_repeat"
                  action={action}
                  caches={{ id }}
                  champs={[
                    {
                      nom: "nextReviewDate",
                      label: t("Prochaine revue (vide : 12 mois)"),
                      type: "date",
                    },
                  ]}
                />
              </div>
              <Carte titre={t("Versions")}>
                {versions.length ? (
                  <TableauBrut
                    vide=""
                    lignes={versions}
                    colonnes={[
                      [
                        t("Version"),
                        (x, i) => (
                          <span className="tabular">
                            {texte(premier(x, "version", "v")) || i + 1}
                          </span>
                        ),
                      ],
                      [t("Statut"), (x) => <Statut v={texte(x.status)} />],
                      [t("Effet"), (x) => jour(x.effectiveDate)],
                      [
                        t("Urgence"),
                        (x) => (x.emergency === true ? t("Oui") : ""),
                      ],
                      [t("Motif"), (x) => texte(x.reason)],
                      [
                        "",
                        (x, i) => {
                          if (
                            !/proposed|pending|awaiting/.test(texte(x.status))
                          )
                            return null;
                          const caches = {
                            id,
                            v:
                              texte(premier(x, "version", "v")) ||
                              String(i + 1),
                          };
                          return (
                            <div className="flex flex-wrap justify-end gap-space-xs">
                              <Op
                                op="st-valider"
                                titre="Valider la version"
                                bouton="Valider"
                                petit
                                action={action}
                                caches={caches}
                                envoi="Valider"
                              />
                              <Op
                                op="st-refuser"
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
                ) : (
                  <Vide>{t("Aucune version.")}</Vide>
                )}
              </Carte>
              <Carte titre={t("Fiche")}>
                <Fiche o={courante(d)} masquer={["versions"]} />
              </Carte>
            </>
          );
        }}
      </Panneau>
    </>
  );
}
