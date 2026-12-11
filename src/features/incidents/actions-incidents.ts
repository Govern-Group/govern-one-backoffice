"use server";

import { api } from "@/lib/server/backend";
import { executerSpec, lecture, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/commun/operation";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();
const lignes = (s: string) =>
  s
    .split(/\n/)
    .map((x) => x.trim())
    .filter(Boolean);

const SPECS: Record<string, SpecOperation> = {
  "incident-ouvrir": {
    route: "POST /platform/incidents",
    corps: { title: "s", severity: "s", category: "s", source: "s", services: "l", personalData: "b", tenants: "l" },
    requis: ["title", "severity", "category", "source"],
    ok: (r) => `Incident ${String((r as Record<string, unknown> | null)?.reference ?? (r as Record<string, unknown> | null)?.id ?? "")} ouvert : délai de nomination armé.`,
  },
  "fiche-pays": {
    route: "POST /platform/incidents/country-sheets",
    corps: { country: "s", obligations: "s", validatedBy: "s", validatedAt: "s" },
    calcul: (form) => {
      const d = v(form, "deadlinesHours")
        .split(/[,;\s]+/)
        .filter(Boolean)
        .map(Number);
      return d.some((x) => !Number.isFinite(x)) ? "Délais en heures : des nombres séparés par des virgules." : d.length ? { deadlinesHours: d } : {};
    },
    requis: ["country", "obligations", "validatedBy", "validatedAt"],
    ok: "Fiche pays de notification enregistrée.",
  },
  "statut-maj": {
    route: "POST /platform/incidents/status",
    corps: { message: "s", incidentId: "s" },
    calcul: (form) => {
      const services = lignes(v(form, "services")).map((l) => {
        const [name, state] = l.split(":").map((x) => x.trim());
        return { name: name!, state: state || "operational" };
      });
      return services.length ? { services } : "Indiquez au moins un service (« nom : état »).";
    },
    ok: "Page de statut mise à jour (en S1, à valider par un second lecteur).",
    erreurs: { CONTENU_INTERDIT: "Adresse, nom ou identifiant de client interdits sur la page de statut." },
  },
  "statut-publier": { route: "POST /platform/incidents/status/{id}/publish", params: ["id"], ok: "Page de statut validée par un second lecteur." },
  "incident-roles": { route: "POST /platform/incidents/{id}/roles", params: ["id"], corps: { leadId: "s", commsId: "s" }, requis: ["leadId", "commsId"], ok: "Responsables nommés." },
  "incident-ligne": {
    route: "POST /platform/incidents/{id}/entries",
    params: ["id"],
    corps: { kind: "s", text: "s", severity: "s" },
    requis: ["kind", "text"],
    ok: "Ligne ajoutée au registre.",
  },
  "incident-impact": {
    route: "POST /platform/incidents/{id}/client-impact",
    params: ["id"],
    corps: { tenantId: "s", scope: "s", from: "s", to: "s", personalData: "b" },
    requis: ["tenantId", "scope", "from"],
    ok: "Impact confirmé : inscrit au journal du client, sans contenu.",
  },
  "incident-decision": {
    route: "POST /platform/incidents/{id}/notification-decision",
    params: ["id"],
    corps: { approve: "b", reason: "s", instance: "s" },
    ok: "Décision de notification signée. Rien n’est envoyé à une autorité par l’outil.",
  },
  "incident-resolu": { route: "POST /platform/incidents/{id}/resolved", params: ["id"], corps: { at: "s" }, ok: "Remise en service déclarée : analyse post-incident due sous 10 jours ouvrés." },
  "incident-postmortem": {
    route: "POST /platform/incidents/{id}/postmortem",
    params: ["id"],
    corps: { summary: "s" },
    calcul: (form) => ({ actions: lignes(v(form, "actions")) }),
    requis: ["summary"],
    ok: "Analyse post-incident enregistrée.",
  },
  "incident-manquement": {
    route: "POST /platform/incidents/{id}/detection-miss",
    params: ["id"],
    corps: { cause: "s", missingIndicator: "s" },
    requis: ["cause", "missingIndicator"],
    ok: "Manquement de détection analysé.",
  },
  "incident-clore": { route: "POST /platform/incidents/{id}/close", params: ["id"], ok: "Incident clos." },
  "incident-communiquer": {
    route: "POST /platform/incidents/{id}/communications",
    params: ["id"],
    corps: { kind: "s", scope: "s", impact: "s", startedAt: "s", nextUpdateAt: "s", tenants: "l" },
    requis: ["scope", "impact", "startedAt"],
    ok: "Clients informés (heures en UTC et dans leur fuseau).",
  },
};

export async function operationIncidents(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  const id = v(form, "id");
  return executerSpec(SPECS[v(form, "op")], etat, form, id && v(form, "op").startsWith("incident-") ? `/incidents/${id}` : "/incidents");
}

export async function lireSyntheseAnnuelle(annee: string) {
  return lecture(async () => (await api("GET /platform/incidents/annual-summary", { query: { year: Number(annee) || new Date().getFullYear() } } as never)) as unknown);
}
export async function lireManquements(mois: string) {
  return lecture(async () => (await api("GET /platform/incidents/detection-misses", { query: mois ? { month: mois } : {} } as never)) as unknown);
}
export async function controlerPays(pays: string) {
  return lecture(async () => (await api("GET /platform/incidents/country-gate", { query: { countries: pays.replace(/\s/g, "") } } as never)) as unknown);
}
