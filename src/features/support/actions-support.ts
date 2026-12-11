"use server";

import { api } from "@/lib/server/backend";
import { executerSpec, lecture, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/commun/operation";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();

const SPECS: Record<string, SpecOperation> = {
  "acces-demander": {
    route: "POST /platform/tenants/{tenantId}/access-requests",
    params: ["tenantId"],
    corps: { ticket: "s", reason: "s", modules: "l", entityIds: "l", mode: "s", writeJustification: "s", durationMinutes: "n" },
    calcul: (form) => (v(form, "mode") === "write" && v(form, "writeJustification").length < 20 ? "L’accès en écriture exige une justification de 20 caractères au moins." : {}),
    requis: ["tenantId", "ticket", "modules"],
    motifs: ["reason"],
    ok: "Demande envoyée : les Admins du client sont prévenus par courriel (close sans réponse sous 24 h).",
    erreurs: { NOMINATIVE_SESSION_REQUIRED: "Une session nominative est exigée pour demander un accès." },
  },
  "acces-session": {
    route: "POST /platform/tenants/{tenantId}/access-requests/{id}/session",
    params: ["tenantId", "id"],
    ok: (r) => {
      const o = (r ?? {}) as Record<string, unknown>;
      const fin = typeof o.expiresAt === "string" ? ` jusqu’au ${new Date(o.expiresAt).toLocaleString("fr-FR")}` : "";
      return `Session d’accès exceptionnel ouverte${fin} : chaque requête est journalisée chez le client.`;
    },
    erreurs: { ACCESS_GRANT_NOT_ACTIVE: "Accès non approuvé par le client ou déjà terminé." },
  },
  "cle-rotation": { route: "POST /platform/tenants/{tenantId}/data-keys/rotate", params: ["tenantId"], ok: "Nouvelle clé de données active ; l’ancienne reste lisible jusqu’au re-chiffrement." },
  "sortie-ouvrir": {
    route: "POST /platform/exits",
    corps: { tenantId: "s", reason: "s" },
    requis: ["tenantId", "reason"],
    ok: "Sortie ouverte : période de grâce de 60 jours, l’Admin organisation est informé de la date de fin.",
  },
  "sortie-approuver": {
    route: "POST /platform/exits/{id}/approve",
    params: ["id"],
    ok: "Approbation de la destruction enregistrée.",
    erreurs: { SOD_VIOLATION: "Les deux approbations (RSSI puis CTO) reviennent à deux personnes distinctes." },
  },
  "sortie-detruire": {
    route: "POST /platform/exits/{id}/destroy",
    params: ["id"],
    calcul: (form) => (v(form, "confirmation") === "DÉTRUIRE" ? {} : "Saisissez DÉTRUIRE pour confirmer par écrit."),
    ok: "Destruction exécutée : le certificat est à signer par le CTO.",
    erreurs: { DESTRUCTION_SUSPENDUE: "Destruction suspendue : pas d’accusé d’export ni de renonciation, ou gel en cours." },
  },
  "sortie-certificat": { route: "POST /platform/exits/{id}/certificate/sign", params: ["id"], ok: "Certificat de destruction signé." },
};

export async function operationSupport(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executerSpec(SPECS[v(form, "op")], etat, form, "/support");
}

export async function lireSortie(id: string) {
  return lecture(async () => (await api("GET /platform/exits/{id}", { params: { id } } as never)) as unknown);
}
