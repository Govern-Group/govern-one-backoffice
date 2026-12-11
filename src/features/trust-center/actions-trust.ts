"use server";

import { executerSpec, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/commun/operation";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();
/** Preuve d’une affirmation : référence, date, nature. */
const preuve = (form: FormData) =>
  v(form, "evidenceRef") ? { evidence: { ref: v(form, "evidenceRef"), date: v(form, "evidenceDate"), ...(v(form, "evidenceKind") ? { kind: v(form, "evidenceKind") } : {}) } } : {};

const SPECS: Record<string, SpecOperation> = {
  "affirmation-creer": {
    route: "POST /platform/trust/claims",
    corps: { section: "s", text: "s", owner: "s", reviewDate: "s", status: "s", inProduction: "b" },
    calcul: preuve,
    requis: ["section", "text", "status"],
    ok: "Affirmation créée.",
    erreurs: { STATUT_REFUSE: "« Disponible » exige une capacité en production et une preuve de moins d’un trimestre." },
  },
  "affirmation-modifier": {
    route: "PATCH /platform/trust/claims/{id}",
    params: ["id"],
    corps: { text: "s", owner: "s", reviewDate: "s", status: "s", inProduction: "b", note: "s" },
    calcul: preuve,
    ok: "Affirmation modifiée.",
    erreurs: { STATUT_REFUSE: "« Disponible » exige une capacité en production et une preuve de moins d’un trimestre." },
  },
  "affirmation-retirer": { route: "POST /platform/trust/claims/{id}/withdraw", params: ["id"], corps: { reason: "s" }, motifs: ["reason"], ok: "Affirmation retirée." },
  "version-preparer": {
    route: "POST /platform/trust/versions",
    corps: { title: "s", reason: "s" },
    requis: ["reason"],
    ok: (r) => `Version ${String((r as Record<string, unknown> | null)?.version ?? "")} préparée : à valider par le RSSI.`,
    erreurs: { AFFIRMATIONS_EN_DEFAUT: "Une affirmation n’a pas de propriétaire, de date de revue ou de preuve." },
  },
  "version-valider": {
    route: "POST /platform/trust/versions/{v}/validate",
    params: ["v"],
    ok: "Version validée.",
    erreurs: { SOD_VIOLATION: "Le RSSI validant doit être distinct de l’auteur et des propriétaires." },
  },
  "version-publier": { route: "POST /platform/trust/versions/{v}/publish", params: ["v"], ok: "Version publiée (immuable)." },
  "document-ajouter": { route: "POST /platform/trust/documents", corps: { title: "s", body: "s", shareable: "b" }, requis: ["title", "body"], ok: "Document ajouté." },
  "nda-publier": {
    route: "POST /platform/trust/nda",
    corps: { text: "s", counselValidatedBy: "s" },
    requis: ["text", "counselValidatedBy"],
    ok: "Nouvelle version de l’accord de confidentialité publiée.",
  },
  "demande-decider": {
    route: "POST /platform/trust/requests/{id}/decide",
    params: ["id"],
    corps: { decision: "s", reason: "s" },
    requis: ["decision"],
    ok: (r) => ((r as Record<string, unknown> | null)?.decision === "refused" ? "Demande refusée." : "Demande acceptée : accès nominatif de 30 jours envoyé à l’évaluateur."),
  },
  "demande-revoquer": { route: "POST /platform/trust/requests/{id}/revoke", params: ["id"], ok: "Accès révoqué : tous les liens sont désactivés." },
};

export async function operationTrust(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executerSpec(SPECS[v(form, "op")], etat, form, "/trust-center");
}
