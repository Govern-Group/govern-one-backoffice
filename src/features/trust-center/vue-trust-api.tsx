"use client";

import { Badge } from "@/components/ui";
import {
  type Brut,
  dateHeure,
  jour,
  objet,
  premier,
  texte,
} from "@/lib/api/brut";
import type { TrustApi } from "@/lib/api/plateforme-reel";
import { Carte, Statut, Indicateurs } from "@/features/commun/blocs-module";
import {
  type ChampOp,
  Op,
  type Option,
} from "@/features/commun/operation-champs";
import { TableauBrut } from "@/features/commun/tableau-brut";
import { operationTrust as action } from "./actions-trust";
import { useT } from "@/i18n/client";

const STATUTS: Option[] = [
  { value: "available", label: "Disponible" },
  { value: "building", label: "En construction" },
  { value: "roadmap", label: "Feuille de route" },
];
const NATURES: Option[] = [
  { value: "internal", label: "Preuve interne" },
  { value: "signed-report", label: "Rapport signé" },
  { value: "certificate", label: "Certificat" },
];
const champsAffirmation = (a: Brut): ChampOp[] => {
  const p = objet(a.evidence);
  return [
    {
      nom: "text",
      label: "Affirmation",
      type: "zone",
      requis: true,
      defaut: texte(a.text),
    },
    {
      nom: "status",
      label: "Statut",
      type: "choix",
      options: STATUTS,
      defaut: texte(a.status) || "building",
    },
    {
      nom: "inProduction",
      label: "Capacité en production",
      type: "case",
      defaut: String(a.inProduction === true),
    },
    { nom: "owner", label: "Propriétaire", defaut: texte(a.owner) },
    {
      nom: "reviewDate",
      label: "Date de revue",
      type: "date",
      defaut: texte(a.reviewDate).slice(0, 10),
    },
    { nom: "evidenceRef", label: "Preuve : référence", defaut: texte(p.ref) },
    {
      nom: "evidenceDate",
      label: "Preuve : date",
      type: "date",
      defaut: texte(p.date).slice(0, 10),
    },
    {
      nom: "evidenceKind",
      label: "Preuve : nature",
      type: "choix",
      options: [{ value: "", label: "–" }, ...NATURES],
      defaut: texte(p.kind),
    },
  ];
};

export function TrustApiVue({ donnees }: { donnees: TrustApi }) {
  const t = useT();
  const { affirmations, demandes } = donnees;
  return (
    <>
      <Indicateurs
        items={[
          {
            libelle: t("Affirmations"),
            valeur: affirmations.length,
            icone: "verified",
          },
          {
            libelle: t("Demandes reçues"),
            valeur: demandes.length,
            icone: "mark_email_unread",
          },
        ]}
      />
      <Carte
        titre={t("Registre des affirmations")}
        sous={t(
          "« À revoir » au-delà de la date de revue ou après un changement d’hébergeur ou de sous-traitant.",
        )}
        actions={
          <Op
            op="affirmation-creer"
            titre="Créer une affirmation"
            bouton="Nouvelle affirmation"
            icone="add_comment"
            action={action}
            champs={[
              {
                nom: "section",
                label: "Section",
                requis: true,
                aide: "Ex. : hébergement, chiffrement, continuité.",
              },
              ...champsAffirmation({}),
            ]}
          />
        }
      >
        <TableauBrut
          vide={t("Aucune affirmation.")}
          lignes={affirmations}
          colonnes={[
            [t("Section"), (a) => texte(a.section)],
            [t("Affirmation"), (a) => texte(a.text)],
            [
              t("Statut"),
              (a) => (
                <Badge
                  tone={texte(a.status) === "available" ? "success" : "muted"}
                >
                  {STATUTS.find((s) => s.value === texte(a.status))?.label ??
                    texte(a.status)}
                </Badge>
              ),
            ],
            [
              t("Revue"),
              (a) =>
                a.toReview === true || a.reviewDue === true ? (
                  <Badge tone="warning">À revoir</Badge>
                ) : (
                  jour(a.reviewDate)
                ),
            ],
            [t("Propriétaire"), (a) => texte(a.owner)],
            [
              "",
              (a) => {
                const id = texte(a.id ?? a._id);
                if (/withdrawn/.test(texte(a.state ?? a.lifecycle)))
                  return <Statut v="withdrawn" />;
                return (
                  <div className="flex flex-wrap justify-end gap-space-xs">
                    <Op
                      op="affirmation-modifier"
                      titre="Modifier l’affirmation"
                      bouton="Modifier"
                      petit
                      action={action}
                      caches={{ id }}
                      champs={[
                        ...champsAffirmation(a),
                        {
                          nom: "note",
                          label: "Note de modification",
                          type: "zone",
                        },
                      ]}
                    />
                    <Op
                      op="affirmation-retirer"
                      titre="Retirer une affirmation inexacte"
                      bouton="Retirer"
                      petit
                      action={action}
                      caches={{ id }}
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
      </Carte>

      <Carte
        titre={t("Versions du Trust Center")}
        sous={t(
          "Préparée (affirmations complètes), validée par le RSSI distinct de l’auteur et des propriétaires, puis publiée et immuable.",
        )}
      >
        <div className="flex flex-wrap gap-space-sm">
          <Op
            op="version-preparer"
            titre={t("Préparer une version")}
            bouton={t("Préparer une version")}
            icone="draft"
            action={action}
            champs={[
              { nom: "title", label: t("Titre") },
              { nom: "reason", label: t("Motif"), type: "zone", requis: true },
            ]}
          />
          <Op
            op="version-valider"
            titre={t("Valider une version (RSSI)")}
            bouton={t("Valider une version")}
            icone="verified_user"
            action={action}
            champs={[{ nom: "v", label: t("Numéro de version"), requis: true }]}
            envoi={t("Valider")}
          />
          <Op
            op="version-publier"
            titre={t("Publier une version validée")}
            bouton={t("Publier une version")}
            icone="publish"
            description={t("Une version publiée est immuable.")}
            action={action}
            champs={[{ nom: "v", label: t("Numéro de version"), requis: true }]}
            envoi={t("Publier")}
          />
        </div>
      </Carte>

      <Carte titre={t("Documents et accord de confidentialité")}>
        <div className="flex flex-wrap gap-space-sm">
          <Op
            op="document-ajouter"
            titre={t("Ajouter un document")}
            bouton={t("Ajouter un document")}
            icone="note_add"
            action={action}
            champs={[
              { nom: "title", label: t("Titre"), requis: true },
              { nom: "body", label: t("Contenu"), type: "zone", requis: true },
              {
                nom: "shareable",
                label: t("Partageable avec les évaluateurs"),
                type: "case",
              },
            ]}
          />
          <Op
            op="nda-publier"
            titre={t("Publier une version de l’accord de confidentialité")}
            bouton={t("Publier l’accord de confidentialité")}
            icone="gavel"
            action={action}
            champs={[
              { nom: "text", label: t("Texte"), type: "zone", requis: true },
              {
                nom: "counselValidatedBy",
                label: t("Validé par (conseil)"),
                requis: true,
              },
            ]}
            envoi={t("Publier")}
          />
        </div>
      </Carte>

      <Carte
        titre={t("Demandes d’accès")}
        sous={t(
          "Registre exportable avec empreinte ; acceptation : accès nominatif de 30 jours.",
        )}
      >
        <TableauBrut
          vide={t("Aucune demande.")}
          lignes={demandes}
          colonnes={[
            [
              t("Demandeur"),
              (d) =>
                `${texte(premier(d, "name", "requesterName"))} ${texte(premier(d, "company", "organization")) && `· ${texte(premier(d, "company", "organization"))}`}`,
            ],
            [t("E-mail"), (d) => texte(premier(d, "email", "requesterEmail"))],
            [t("Le"), (d) => dateHeure(d.createdAt ?? d.at)],
            [t("Statut"), (d) => <Statut v={texte(d.status)} />],
            [
              "",
              (d) => {
                const id = texte(d.id ?? d._id);
                const statut = texte(d.status);
                return (
                  <div className="flex flex-wrap justify-end gap-space-xs">
                    {/pending|new|submitted/.test(statut) || !statut ? (
                      <Op
                        op="demande-decider"
                        titre="Décider de la demande"
                        bouton="Décider"
                        petit
                        action={action}
                        caches={{ id }}
                        champs={[
                          {
                            nom: "decision",
                            label: "Décision",
                            type: "choix",
                            options: [
                              { value: "accepted", label: "Accepter" },
                              { value: "refused", label: "Refuser" },
                            ],
                          },
                          { nom: "reason", label: "Motif", type: "zone" },
                        ]}
                      />
                    ) : null}
                    {/accepted|active|granted/.test(statut) && (
                      <Op
                        op="demande-revoquer"
                        titre="Révoquer l’accès"
                        bouton="Révoquer"
                        petit
                        description="Effet immédiat sur tous les liens."
                        action={action}
                        caches={{ id }}
                        envoi="Révoquer"
                      />
                    )}
                  </div>
                );
              },
            ],
          ]}
        />
      </Carte>
    </>
  );
}
