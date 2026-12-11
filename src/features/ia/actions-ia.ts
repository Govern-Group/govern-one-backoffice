"use server";

import { executerSpec, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/commun/operation";

const SPECS: Record<string, SpecOperation> = {
  "ia-politique": { route: "POST /platform/ai/policy", corps: { text: "s" }, requis: ["text"], ok: "Nouvelle version de la politique d’usage des données par l’IA publiée." },
  "ia-coupe-circuit": {
    route: "POST /platform/ai/killswitch",
    corps: { active: "b", tenantId: "s" },
    ok: (r) => ((r as Record<string, unknown> | null)?.active === false ? "Coupe-circuit levé." : "Coupe-circuit actif : plus aucune requête IA au-delà de 60 secondes."),
  },
  "ia-entrainement": {
    route: "POST /platform/ai/tenants/{tenantId}/training",
    params: ["tenantId"],
    corps: { reference: "s", version: "s" },
    requis: ["tenantId", "reference", "version"],
    ok: "Engagement de levée de l’interdiction d’entraînement approuvé côté Govern One.",
  },
};

export async function operationIa(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executerSpec(SPECS[String(form.get("op") ?? "")], etat, form, "/ia");
}
