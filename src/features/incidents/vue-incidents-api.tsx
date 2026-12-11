"use client";

import Link from "next/link";
import { Badge } from "@/components/ui";
import {
  type Brut,
  dateHeure,
  jour,
  liste,
  objet,
  premier,
  texte,
} from "@/lib/api/brut";
import type { IncidentApi, IncidentsApi } from "@/lib/api/plateforme-reel";
import {
  Carte,
  Statut,
  Vide,
  Indicateurs,
} from "@/features/commun/blocs-module";
import { Calcul } from "@/features/commun/calcul";
import {
  type ChampOp,
  Op,
  type Option,
} from "@/features/commun/operation-champs";
import { Fiche, TableauBrut } from "@/features/commun/tableau-brut";
import {
  controlerPays,
  lireManquements,
  lireSyntheseAnnuelle,
  operationIncidents as action,
} from "./actions-incidents";
import { useT } from "@/i18n/client";

const SEVERITES: Option[] = [
  { value: "S1", label: "S1 · critique" },
  { value: "S2", label: "S2 · majeur" },
  { value: "S3", label: "S3 · modéré" },
  { value: "S4", label: "S4 · mineur" },
];
const TON_SEVERITE: Record<string, "danger" | "warning" | "info" | "muted"> = {
  S1: "danger",
  S2: "warning",
  S3: "info",
  S4: "muted",
};
const Severite = ({ v }: { v: string }) =>
  v ? <Badge tone={TON_SEVERITE[v] ?? "muted"}>{v}</Badge> : null;
const TYPES_LIGNE: Option[] = [
  { value: "action", label: "Action" },
  { value: "cause", label: "Cause" },
  { value: "impact", label: "Impact" },
  { value: "decision", label: "Décision" },
  { value: "severity", label: "Changement de gravité" },
  { value: "correction", label: "Correction d’une ligne" },
];
const ref = (o: Brut) => texte(premier(o, "reference", "ref", "id", "_id"));
const idDe = (o: Brut) => texte(o.id ?? o._id);
const LIEN = "font-semibold text-primary underline-offset-2 hover:underline";

/* ---------------------------------------------------------------- Registre */

export function IncidentsApiVue({ donnees }: { donnees: IncidentsApi }) {
  const tr = useT();
  const { incidents, gels, fiches } = donnees;
  const ouverts = incidents.filter((i) => !/closed/.test(texte(i.status)));
  return (
    <>
      <Indicateurs
        items={[
          {
            libelle: tr("Incidents"),
            valeur: incidents.length,
            icone: "emergency",
          },
          {
            libelle: tr("En cours"),
            valeur: ouverts.length,
            icone: "pending_actions",
            alerte: ouverts.length > 0,
          },
          {
            libelle: tr("Journaux gelés"),
            valeur: gels.length,
            icone: "ac_unit",
          },
          {
            libelle: tr("Fiches pays"),
            valeur: fiches.length,
            icone: "public",
          },
        ]}
      />
      <Carte
        titre={tr("Registre des incidents")}
        sous={tr("{length} incident(s) · {length_} en cours", {
          length: incidents.length,
          length_: ouverts.length,
        })}
        actions={
          <Op
            op="incident-ouvrir"
            titre="Ouvrir un incident"
            bouton="Ouvrir un incident"
            icone="emergency"
            description="Heure de détection UTC ; délai de nomination des responsables : 15 min en S1, 1 h en S2."
            action={action}
            champs={[
              { nom: "title", label: "Intitulé", requis: true },
              {
                nom: "severity",
                label: "Gravité",
                type: "choix",
                options: SEVERITES,
                requis: true,
                defaut: "S3",
              },
              {
                nom: "category",
                label: "Catégorie",
                type: "choix",
                options: [
                  { value: "availability", label: "Disponibilité" },
                  { value: "security", label: "Sécurité" },
                ],
              },
              {
                nom: "source",
                label: "Source de la détection",
                requis: true,
                aide: "Supervision, client, équipe…",
              },
              {
                nom: "services",
                label: "Services touchés",
                aide: "Séparés par des virgules.",
              },
              {
                nom: "tenants",
                label: "Clients touchés (identifiants)",
                aide: "Séparés par des virgules.",
              },
              {
                nom: "personalData",
                label: "Données personnelles concernées",
                type: "case",
              },
            ]}
          />
        }
      >
        <TableauBrut
          vide={tr("Aucun incident.")}
          lignes={incidents}
          colonnes={[
            [
              tr("Incident"),
              (i) => (
                <Link
                  href={`/incidents/${encodeURIComponent(idDe(i) || ref(i))}`}
                  className={`${LIEN} tabular`}
                >
                  {ref(i)}
                </Link>
              ),
            ],
            [tr("Intitulé"), (i) => texte(i.title)],
            [tr("Gravité"), (i) => <Severite v={texte(i.severity)} />],
            [
              tr("Catégorie"),
              (i) =>
                texte(i.category) === "security"
                  ? tr("Sécurité")
                  : tr("Disponibilité"),
            ],
            [tr("Détecté"), (i) => dateHeure(i.detectedAt ?? i.createdAt)],
            [tr("Statut"), (i) => <Statut v={texte(i.status)} />],
          ]}
        />
      </Carte>

      <Carte
        titre={tr("Page de statut")}
        sous={tr(
          "État par service, sans aucune donnée client ; en S1, validation par un second lecteur.",
        )}
        actions={
          <>
            <Op
              op="statut-maj"
              titre="Mettre à jour la page de statut"
              bouton="Mettre à jour"
              icone="campaign"
              action={action}
              champs={[
                {
                  nom: "services",
                  label: "Services",
                  type: "zone",
                  requis: true,
                  aide: "Un par ligne : « nom : operational | degraded | outage | maintenance ».",
                },
                { nom: "message", label: "Message public", type: "zone" },
                {
                  nom: "incidentId",
                  label: "Incident lié",
                  type: "choix",
                  options: [
                    { value: "", label: "Aucun" },
                    ...ouverts.map((i) => ({
                      value: idDe(i),
                      label: `${ref(i)} · ${texte(i.title)}`,
                    })),
                  ],
                },
              ]}
            />
            <Op
              op="statut-publier"
              titre="Valider une mise à jour (second lecteur)"
              bouton="Valider une mise à jour"
              icone="fact_check"
              action={action}
              champs={[
                {
                  nom: "id",
                  label: "Identifiant de la mise à jour",
                  requis: true,
                },
              ]}
              envoi="Valider"
            />
          </>
        }
      >
        <p className="text-body-sm text-on-surface-variant">
          {tr(
            "La mise à jour publiée est visible sur la page de statut publique de Govern One.",
          )}
        </p>
      </Carte>

      <Carte
        titre={tr("Journaux gelés")}
        sous={tr(
          "À consulter avant toute purge de journaux : un incident en cours les gèle.",
        )}
      >
        <TableauBrut
          vide={tr("Aucun journal gelé.")}
          lignes={gels}
          colonnes={[
            [tr("Journal"), (g) => texte(premier(g, "log", "name", "stream"))],
            [
              tr("Incident"),
              (g) => texte(premier(g, "incidentRef", "incidentId")),
            ],
            [
              tr("Depuis"),
              (g) => dateHeure(premier(g, "frozenAt", "since", "at")),
            ],
          ]}
        />
      </Carte>

      <Carte
        titre={tr("Fiches pays de notification")}
        sous={tr(
          "Validées par un conseil ; l’outil n’affirme aucun délai légal par défaut. Aucun pays ouvert sans fiche.",
        )}
        actions={
          <Op
            op="fiche-pays"
            titre="Enregistrer une fiche pays"
            bouton="Nouvelle fiche"
            icone="flag"
            action={action}
            champs={[
              { nom: "country", label: "Pays (code ISO)", requis: true },
              {
                nom: "obligations",
                label: "Obligations de notification",
                type: "zone",
                requis: true,
              },
              {
                nom: "deadlinesHours",
                label: "Délais (heures)",
                aide: "Ex. : 24, 72.",
              },
              {
                nom: "validatedBy",
                label: "Validée par (conseil)",
                requis: true,
              },
              {
                nom: "validatedAt",
                label: "Validée le",
                type: "date",
                requis: true,
              },
            ]}
          />
        }
      >
        <TableauBrut
          vide={tr("Aucune fiche pays.")}
          lignes={fiches}
          colonnes={[
            [
              tr("Pays"),
              (f) => (
                <span className="tabular font-semibold">
                  {texte(f.country)}
                </span>
              ),
            ],
            [tr("Obligations"), (f) => texte(f.obligations)],
            [
              tr("Délais"),
              (f) =>
                Array.isArray(f.deadlinesHours)
                  ? `${f.deadlinesHours.join(" h, ")} h`
                  : "–",
            ],
            [
              tr("Validée"),
              (f) => `${texte(f.validatedBy)} · ${jour(f.validatedAt)}`,
            ],
          ]}
        />
        <Calcul
          libelle={tr("Contrôler avant ouverture")}
          champ={tr("Pays, ex. : BJ, CI")}
          lancer={controlerPays}
        />
      </Carte>

      <Carte
        titre={tr("Indicateurs")}
        sous={tr(
          "Synthèse annuelle sans donnée client, manquements de détection du mois.",
        )}
      >
        <div className="grid grid-cols-1 gap-space-lg lg:grid-cols-2">
          <Calcul
            libelle={tr("Synthèse annuelle")}
            champ={tr("Année")}
            defaut={String(new Date().getFullYear())}
            lancer={lireSyntheseAnnuelle}
          />
          <Calcul
            libelle={tr("Manquements de détection")}
            champ={tr("Mois (AAAA-MM)")}
            defaut={new Date().toISOString().slice(0, 7)}
            lancer={lireManquements}
          />
        </div>
      </Carte>
    </>
  );
}

/* ---------------------------------------------------------------- Détail d’un incident */

export function IncidentApiVue({ donnees }: { donnees: IncidentApi }) {
  const tr = useT();
  const { id, incident: i, obligations, clients, comptes } = donnees;
  const caches = { id };
  const personnes: Option[] = [
    { value: "", label: tr("Choisir") },
    ...comptes.map((c) => ({
      value: texte(c.id ?? c._id),
      label: texte(c.email) || texte(c.name),
    })),
  ];
  const registre = liste(premier(i, "entries", "log", "timeline"));
  const roles = objet(i.roles);
  const clos = /closed/.test(texte(i.status));
  const communication: ChampOp[] = [
    {
      nom: "kind",
      label: tr("Type"),
      type: "choix",
      options: [
        { value: "initial", label: tr("Première information") },
        { value: "update", label: tr("Mise à jour") },
        { value: "closure", label: tr("Clôture") },
      ],
    },
    { nom: "scope", label: tr("Périmètre"), type: "zone", requis: true },
    { nom: "impact", label: tr("Impact"), type: "zone", requis: true },
    { nom: "startedAt", label: tr("Début (UTC)"), type: "date", requis: true },
    { nom: "nextUpdateAt", label: tr("Prochaine mise à jour"), type: "date" },
    {
      nom: "tenants",
      label: tr("Clients (identifiants)"),
      aide: tr("Séparés par des virgules ; vide : clients touchés."),
    },
  ];
  return (
    <>
      <div className="flex flex-wrap items-center gap-space-sm">
        <Severite v={texte(i.severity)} />
        <Statut v={texte(i.status)} />
        <span className="tabular text-body-sm text-on-surface-variant">
          {ref(i)}
        </span>
        <span className="text-body-md font-semibold">{texte(i.title)}</span>
        {i.personalData === true && (
          <Badge tone="warning">{tr("Données personnelles")}</Badge>
        )}
      </div>
      {!clos && (
        <div className="flex flex-wrap gap-space-sm">
          <Op
            op="incident-roles"
            titre={tr("Nommer les responsables")}
            bouton={tr("Responsables")}
            icone="badge"
            action={action}
            caches={caches}
            champs={[
              {
                nom: "leadId",
                label: tr("Responsable de l’incident"),
                type: "choix",
                options: personnes,
                requis: true,
                defaut: texte(roles.leadId ?? i.leadId),
              },
              {
                nom: "commsId",
                label: tr("Responsable de la communication"),
                type: "choix",
                options: personnes,
                requis: true,
                defaut: texte(roles.commsId ?? i.commsId),
              },
            ]}
          />
          <Op
            op="incident-ligne"
            titre={tr("Ajouter une ligne au registre")}
            bouton={tr("Ajouter au registre")}
            icone="playlist_add"
            description={tr(
              "Registre en ajout seul : une correction est une nouvelle ligne.",
            )}
            action={action}
            caches={caches}
            champs={[
              {
                nom: "kind",
                label: tr("Type"),
                type: "choix",
                options: TYPES_LIGNE,
                requis: true,
              },
              { nom: "text", label: tr("Texte"), type: "zone", requis: true },
              {
                nom: "severity",
                label: tr("Nouvelle gravité (si changement)"),
                type: "choix",
                options: [{ value: "", label: "–" }, ...SEVERITES],
              },
            ]}
          />
          <Op
            op="incident-impact"
            titre={tr("Confirmer l’impact sur un client")}
            bouton={tr("Impact client")}
            icone="domain"
            action={action}
            caches={caches}
            champs={[
              {
                nom: "tenantId",
                label: tr("Client"),
                type: "choix",
                options: clients,
                requis: true,
              },
              {
                nom: "scope",
                label: tr("Étendue"),
                type: "zone",
                requis: true,
              },
              { nom: "from", label: tr("Du"), type: "date", requis: true },
              { nom: "to", label: tr("Au"), type: "date" },
              {
                nom: "personalData",
                label: tr("Données personnelles concernées"),
                type: "case",
              },
            ]}
          />
          <Op
            op="incident-communiquer"
            titre={tr("Informer les clients")}
            bouton={tr("Informer les clients")}
            icone="mail"
            action={action}
            caches={caches}
            champs={communication}
          />
          <Op
            op="incident-decision"
            titre={tr("Décision de notification")}
            bouton={tr("Décision de notifier")}
            icone="gavel"
            description={tr(
              "Décision signée ; l’outil n’envoie rien à une autorité.",
            )}
            action={action}
            caches={caches}
            champs={[
              {
                nom: "approve",
                label: tr("Décision"),
                type: "choix",
                options: [
                  { value: "true", label: tr("Notifier") },
                  { value: "false", label: tr("Ne pas notifier") },
                ],
              },
              { nom: "reason", label: tr("Motif"), type: "zone" },
              { nom: "instance", label: tr("Instance ou autorité visée") },
            ]}
          />
          <Op
            op="incident-resolu"
            titre={tr("Déclarer la remise en service")}
            bouton={tr("Remis en service")}
            icone="check_circle"
            action={action}
            caches={caches}
            champs={[
              { nom: "at", label: tr("Le (vide : maintenant)"), type: "date" },
            ]}
          />
          <Op
            op="incident-postmortem"
            titre={tr("Analyse post-incident")}
            bouton={tr("Post-mortem")}
            icone="summarize"
            action={action}
            caches={caches}
            champs={[
              {
                nom: "summary",
                label: tr("Synthèse"),
                type: "zone",
                requis: true,
              },
              {
                nom: "actions",
                label: tr("Actions correctives"),
                type: "zone",
                aide: tr("Une par ligne."),
              },
            ]}
          />
          <Op
            op="incident-manquement"
            titre={tr("Analyser un manquement de détection")}
            bouton={tr("Manquement de détection")}
            icone="visibility_off"
            description={tr(
              "Exigé à la clôture d’un incident signalé d’abord par un client.",
            )}
            action={action}
            caches={caches}
            champs={[
              { nom: "cause", label: tr("Cause"), type: "zone", requis: true },
              {
                nom: "missingIndicator",
                label: tr("Indicateur manquant"),
                requis: true,
              },
            ]}
          />
          <Op
            op="incident-clore"
            titre={tr("Clore l’incident")}
            bouton={tr("Clore")}
            icone="lock"
            description={tr(
              "Refusée sans responsable, sans post-mortem (S1, S2) ou sans décision de notification (données personnelles).",
            )}
            action={action}
            caches={caches}
            envoi={tr("Clore")}
          />
        </div>
      )}
      <Carte titre={tr("Registre")} sous={tr("Ajout seul, horodaté.")}>
        <TableauBrut
          vide={tr("Registre vide.")}
          lignes={registre}
          colonnes={[
            [tr("Le"), (e) => dateHeure(e.at ?? e.createdAt)],
            [
              tr("Type"),
              (e) =>
                TYPES_LIGNE.find((t) => t.value === texte(e.kind))?.label ??
                texte(e.kind),
            ],
            [
              tr("Texte"),
              (e) => (
                <span className="whitespace-pre-wrap">{texte(e.text)}</span>
              ),
            ],
            [tr("Par"), (e) => texte(premier(e, "byEmail", "by", "authorId"))],
          ]}
        />
      </Carte>
      <Carte
        titre={tr("Obligations de notification des pays concernés")}
        sous={tr("Rien n’est envoyé à une autorité.")}
      >
        {obligations ? (
          liste(obligations).length ? (
            <TableauBrut
              vide=""
              lignes={liste(obligations)}
              colonnes={[
                [tr("Pays"), (o) => texte(o.country)],
                [tr("Obligations"), (o) => texte(o.obligations)],
                [
                  tr("Échéances"),
                  (o) =>
                    Array.isArray(o.deadlines)
                      ? o.deadlines.map((d) => dateHeure(d)).join(", ")
                      : Array.isArray(o.deadlinesHours)
                        ? `${o.deadlinesHours.join(" h, ")} h`
                        : "–",
                ],
              ]}
            />
          ) : (
            <Fiche o={objet(obligations)} />
          )
        ) : (
          <Vide>{tr("Aucune obligation lue.")}</Vide>
        )}
      </Carte>
      <Carte titre={tr("Dossier")}>
        <Fiche o={i} masquer={["entries", "log", "timeline"]} />
      </Carte>
    </>
  );
}
