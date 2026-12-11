"use server";

import { executerSpec, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/commun/operation";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();
/** Rôles cochés : une case par rôle, nommée `role-<clé>`. */
const roles = (form: FormData) => [...form.keys()].filter((k) => k.startsWith("role-") && v(form, k) && v(form, k) !== "false").map((k) => k.slice(5));
const avecRoles = (form: FormData) => (roles(form).length ? { roles: roles(form) } : "Choisissez au moins un rôle.");

const SPECS: Record<string, SpecOperation> = {
  "compte-creer": {
    route: "POST /platform/accounts",
    corps: { email: "s" },
    calcul: avecRoles,
    requis: ["email"],
    ok: "Compte créé : invitation envoyée par courriel (valable 72 heures).",
    erreurs: { DOMAIN_CONFLICT: "Cette adresse est déjà utilisée par un compte client ou plateforme." },
  },
  "compte-roles": {
    route: "PATCH /platform/accounts/{id}",
    params: ["id"],
    calcul: avecRoles,
    ok: "Rôles modifiés.",
    erreurs: { LAST_PLATFORM_ADMIN: "Il doit toujours rester un administrateur plateforme actif." },
  },
  "compte-statut": {
    route: "PATCH /platform/accounts/{id}",
    params: ["id"],
    corps: { status: "s" },
    ok: (r) => ((r as Record<string, unknown> | null)?.status === "locked" ? "Compte verrouillé : ses sessions sont fermées." : "Compte réactivé."),
    erreurs: { LAST_PLATFORM_ADMIN: "Il doit toujours rester un administrateur plateforme actif." },
  },
  "compte-inviter": { route: "POST /platform/accounts/{id}/invitation", params: ["id"], ok: "Invitation renvoyée (valable 72 heures)." },
};

export async function operationComptes(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executerSpec(SPECS[v(form, "op")], etat, form, "/comptes");
}
