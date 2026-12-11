"use client";

import { usePathname, useRouter } from "next/navigation";
import { Badge, Select } from "@/components/ui";
import { dateHeure, jour, liste, objet, texte } from "@/lib/api/brut";
import type { SupportApi } from "@/lib/api/plateforme-reel";
import {
  Carte,
  Statut,
  Vide,
  Indicateurs,
} from "@/features/commun/blocs-module";
import { Op } from "@/features/commun/operation-champs";
import { Panneau, usePanneau } from "@/features/commun/panneau";
import { Fiche, TableauBrut } from "@/features/commun/tableau-brut";
import { lireSortie, operationSupport as action } from "./actions-support";
import { useT } from "@/i18n/client";

const MOTIFS_SORTIE = [
  { value: "subscription-end", label: "Fin d’abonnement" },
  { value: "deletion-request", label: "Demande de suppression" },
];

export function SupportApiVue({ donnees }: { donnees: SupportApi }) {
  const tr = useT();
  const { tenant, clients, acces, cles, sorties } = donnees;
  const router = useRouter();
  const chemin = usePathname();
  const panneau = usePanneau(lireSortie);
  const choisir = (t: string) =>
    router.push(t ? `${chemin}?tenant=${encodeURIComponent(t)}` : chemin);
  return (
    <>
      <Indicateurs
        items={[
          {
            libelle: tr("Clients"),
            valeur: clients.length,
            icone: "apartment",
          },
          {
            libelle: tr("Accès exceptionnels"),
            valeur: acces.length,
            icone: "key",
          },
          {
            libelle: tr("Clés de données"),
            valeur: cles.length,
            icone: "encrypted",
          },
          {
            libelle: tr("Sorties de clients"),
            valeur: sorties.length,
            icone: "logout",
          },
        ]}
      />
      <Carte
        titre={tr("Client concerné")}
        sous={tr(
          "Les accès exceptionnels et les clés de données se consultent client par client.",
        )}
      >
        <div className="w-full max-w-md">
          <Select
            aria-label={tr("Client")}
            value={tenant}
            onChange={(e) => choisir(e.target.value)}
            options={[
              { value: "", label: tr("Choisir un client") },
              ...clients,
            ]}
          />
        </div>
      </Carte>

      {tenant && (
        <>
          <Carte
            titre={tr("Accès exceptionnels")}
            sous={tr(
              "Ticket et motif obligatoires, jamais l’administration ; lecture seule par défaut, 4 h par défaut et 24 h au plus. Le client approuve.",
            )}
            actions={
              <Op
                op="acces-demander"
                titre="Demander un accès exceptionnel"
                bouton="Demander un accès"
                icone="key"
                action={action}
                caches={{ tenantId: tenant }}
                champs={[
                  { nom: "ticket", label: "Ticket de support", requis: true },
                  {
                    nom: "reason",
                    label: "Motif",
                    type: "zone",
                    motif: true,
                    requis: true,
                  },
                  {
                    nom: "modules",
                    label: "Modules",
                    requis: true,
                    aide: "Clés séparées par des virgules (jamais l’administration).",
                  },
                  {
                    nom: "entityIds",
                    label: "Entités",
                    aide: "Facultatif : identifiants séparés par des virgules.",
                  },
                  {
                    nom: "mode",
                    label: "Mode",
                    type: "choix",
                    options: [
                      { value: "read", label: "Lecture seule" },
                      { value: "write", label: "Écriture (justifiée)" },
                    ],
                  },
                  {
                    nom: "writeJustification",
                    label: "Justification de l’écriture",
                    type: "zone",
                  },
                  {
                    nom: "durationMinutes",
                    label: "Durée (minutes)",
                    type: "nombre",
                    defaut: "240",
                    aide: "1 440 minutes (24 h) au plus.",
                  },
                ]}
              />
            }
          >
            <TableauBrut
              vide={tr("Aucune demande chez ce client.")}
              lignes={acces}
              colonnes={[
                [
                  tr("Ticket"),
                  (a) => <span className="tabular">{texte(a.ticket)}</span>,
                ],
                [
                  tr("Modules"),
                  (a) => (Array.isArray(a.modules) ? a.modules.join(", ") : ""),
                ],
                [
                  tr("Mode"),
                  (a) =>
                    texte(a.mode) === "write" ? (
                      <Badge tone="warning">Écriture</Badge>
                    ) : (
                      tr("Lecture")
                    ),
                ],
                [tr("Statut"), (a) => <Statut v={texte(a.status)} />],
                [tr("Échéance"), (a) => dateHeure(a.expiresAt ?? a.endsAt)],
                [
                  "",
                  (a) =>
                    /approved|active/.test(texte(a.status)) ? (
                      <Op
                        op="acces-session"
                        titre="Ouvrir la session d’accès"
                        bouton="Ouvrir la session"
                        petit
                        description="Jeton limité au périmètre approuvé ; chaque requête est journalisée chez le client."
                        action={action}
                        caches={{ tenantId: tenant, id: texte(a.id ?? a._id) }}
                        envoi="Ouvrir"
                      />
                    ) : null,
                ],
              ]}
            />
          </Carte>

          <Carte
            titre={tr("Clés de données")}
            sous={tr(
              "Versions et KEK d’enveloppe ; aucun matériel de clé n’est jamais affiché.",
            )}
            actions={
              <Op
                op="cle-rotation"
                titre="Rotation de la clé de données"
                bouton="Rotation"
                icone="autorenew"
                description="Nouvelle version active ; l’ancienne reste lisible (retirée) jusqu’au re-chiffrement."
                action={action}
                caches={{ tenantId: tenant }}
                envoi="Lancer la rotation"
              />
            }
          >
            <TableauBrut
              vide={tr("Aucune clé.")}
              lignes={cles}
              colonnes={[
                [
                  tr("Version"),
                  (k) => <span className="tabular">{texte(k.version)}</span>,
                ],
                [tr("Statut"), (k) => <Statut v={texte(k.status)} />],
                [
                  "KEK",
                  (k) => <code className="text-caption">{texte(k.kekId)}</code>,
                ],
                [tr("Créée"), (k) => dateHeure(k.createdAt)],
                [tr("Retirée"), (k) => dateHeure(k.retiredAt)],
              ]}
            />
          </Carte>
        </>
      )}

      <Carte
        titre={tr("Sorties de clients")}
        sous={tr(
          "Grâce de 60 jours, approbations RSSI puis CTO, destruction, certificat signé.",
        )}
        actions={
          <Op
            op="sortie-ouvrir"
            titre="Ouvrir la sortie d’un client"
            bouton="Ouvrir une sortie"
            icone="logout"
            action={action}
            champs={[
              {
                nom: "tenantId",
                label: "Client",
                type: "choix",
                options: clients,
                requis: true,
                defaut: tenant,
              },
              {
                nom: "reason",
                label: "Motif",
                type: "choix",
                options: MOTIFS_SORTIE,
                requis: true,
              },
            ]}
          />
        }
      >
        <TableauBrut
          vide={tr("Aucune sortie en cours.")}
          lignes={sorties}
          onLigne={(k, o) => panneau.ouvrir(k, o)}
          colonnes={[
            [
              tr("Client"),
              (s) => <span className="tabular">{texte(s.tenantId)}</span>,
            ],
            [
              tr("Motif"),
              (s) =>
                MOTIFS_SORTIE.find((m) => m.value === texte(s.reason))?.label ??
                texte(s.reason),
            ],
            [tr("Fin de grâce"), (s) => jour(s.graceEndsAt ?? s.graceUntil)],
            [tr("Statut"), (s) => <Statut v={texte(s.status)} />],
          ]}
        />
      </Carte>

      <Panneau
        panneau={panneau}
        titre={tr("Sortie du client {v1}", {
          v1: texte(panneau.ouvert?.ligne.tenantId),
        })}
      >
        {(d) => {
          const id = panneau.ouvert?.id ?? "";
          const approbations = liste(d.approvals);
          const certificat = objet(d.certificate);
          return (
            <>
              <div className="flex flex-wrap gap-space-sm">
                <Op
                  op="sortie-approuver"
                  titre={tr("Approuver la destruction")}
                  bouton={tr("Approuver")}
                  icone="verified"
                  description={tr("RSSI puis CTO, deux personnes distinctes.")}
                  action={action}
                  caches={{ id }}
                  envoi={tr("Approuver")}
                />
                <Op
                  op="sortie-detruire"
                  titre={tr("Exécuter la destruction")}
                  bouton={tr("Détruire")}
                  icone="delete_forever"
                  description={tr(
                    "Irréversible. Exige la grâce écoulée, deux approbations et l’accusé d’export ou la renonciation du client.",
                  )}
                  action={action}
                  caches={{ id }}
                  champs={[
                    {
                      nom: "confirmation",
                      label: tr("Saisissez DÉTRUIRE pour confirmer"),
                      requis: true,
                    },
                  ]}
                  envoi={tr("Détruire définitivement")}
                />
                {Object.keys(certificat).length > 0 && (
                  <Op
                    op="sortie-certificat"
                    titre={tr("Signer le certificat de destruction")}
                    bouton={tr("Signer le certificat")}
                    icone="draw"
                    action={action}
                    caches={{ id }}
                    envoi={tr("Signer")}
                  />
                )}
              </div>
              <Carte titre={tr("Approbations")}>
                {approbations.length ? (
                  <TableauBrut
                    vide=""
                    lignes={approbations}
                    colonnes={[
                      [tr("Par"), (a) => texte(a.by ?? a.email ?? a.userId)],
                      [tr("Rôle"), (a) => texte(a.role)],
                      [tr("Le"), (a) => dateHeure(a.at)],
                    ]}
                  />
                ) : (
                  <Vide>{tr("Aucune approbation.")}</Vide>
                )}
              </Carte>
              <Carte titre={tr("Dossier")}>
                <Fiche o={d} masquer={["approvals"]} />
              </Carte>
            </>
          );
        }}
      </Panneau>
    </>
  );
}
