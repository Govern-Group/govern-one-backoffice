"use server";

import { api } from "@/lib/server/backend";
import { executerSpec, lecture, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/commun/operation";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();

const SPECS: Record<string, SpecOperation> = {
  "pays-avis": {
    route: "PUT /platform/countries/{code}/clearance",
    params: ["code"],
    corps: { reference: "s", counsel: "s", opinionDate: "s", conclusion: "s", conditions: "l", reviewDue: "s", decisionOwner: "s" },
    calcul: (form) => {
      const sha = v(form, "documentSha256").toLowerCase();
      if (!/^[0-9a-f]{64}$/.test(sha)) return "Empreinte SHA-256 du document : 64 caractères hexadécimaux.";
      return { document: { name: v(form, "documentName"), sha256: sha } };
    },
    requis: ["code", "reference", "counsel", "opinionDate", "conclusion", "documentName"],
    ok: (r) =>
      (r as Record<string, unknown> | null)?.status === "blocked" || (r as Record<string, unknown> | null)?.conclusion === "local-hosting-required"
        ? "Avis enregistré : hébergement local exigé, pays bloqué et décision de direction demandée."
        : "Avis du conseil local enregistré (nouvelle version de la fiche).",
  },
  "pays-condition": {
    route: "POST /platform/countries/{code}/conditions/{index}/fulfil",
    params: ["code", "index"],
    ok: "Condition marquée remplie.",
    erreurs: { SOD_VIOLATION: "Le rédacteur de l’avis ne peut pas marquer ses conditions remplies." },
  },
  "pays-activer": {
    route: "POST /platform/countries/{code}/activate",
    params: ["code"],
    ok: "Pays activé.",
    erreurs: {
      COUNTRY_NOT_CLEARED: "Activation refusée : avis absent ou échu, hébergement local exigé ou condition non remplie.",
      PERMISSION_DENIED: "Le rédacteur de l’avis ne peut pas activer le pays.",
    },
  },
};

export async function operationPays(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executerSpec(SPECS[v(form, "op")], etat, form, "/pays");
}

export async function lirePays(code: string) {
  return lecture(async () => (await api("GET /platform/countries/{code}", { params: { code } } as never)) as unknown);
}
