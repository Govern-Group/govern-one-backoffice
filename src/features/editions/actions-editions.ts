"use server";

import { api } from "@/lib/server/backend";
import { executerSpec, lecture, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/commun/operation";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();
const json = (form: FormData, n: string): Record<string, unknown> | string => {
  try {
    const o = JSON.parse(v(form, n) || "{}") as unknown;
    return o && typeof o === "object" && !Array.isArray(o) ? { [n]: o } : "Les valeurs doivent être un objet JSON.";
  } catch {
    return "Valeurs JSON illisibles.";
  }
};

const SPECS: Record<string, SpecOperation> = {
  "edition-enregistrer": {
    route: "PUT /platform/editions/{key}",
    params: ["key"],
    corps: { name: "s", modules: "l" },
    calcul: (form) => {
      const n = (x: string) => (v(form, x) ? Number(v(form, x)) : undefined);
      return { quotas: { users: n("users"), entities: n("entities") }, features: { customRoles: v(form, "customRoles") === "true" || v(form, "customRoles") === "on" } };
    },
    requis: ["key", "name", "modules"],
    ok: "Édition enregistrée : effet immédiat pour tous ses clients.",
    erreurs: { VALIDATION_FAILED: "Module inconnu ou en feuille de route." },
  },
  "param-rediger": {
    route: "POST /platform/parameter-sets/{key}/versions",
    params: ["key"],
    corps: { effectiveFrom: "s", reason: "s" },
    calcul: (form) => json(form, "values"),
    ok: "Version rédigée en brouillon.",
    erreurs: { DRAFT_EXISTS: "Un brouillon existe déjà pour ce jeu : modifiez-le.", PARAMSET_INVALID: "Valeurs refusées par le contrôle du jeu de paramètres." },
  },
  "param-modifier": {
    route: "PATCH /platform/parameter-sets/{key}/versions/{version}",
    params: ["key", "version"],
    corps: { effectiveFrom: "s", reason: "s" },
    calcul: (form) => json(form, "values"),
    ok: "Brouillon modifié : les approbations recueillies sont annulées.",
  },
  "param-approuver": {
    route: "POST /platform/parameter-sets/{key}/versions/{version}/approve",
    params: ["key", "version"],
    corps: { expectedHash: "s" },
    ok: "Approbation enregistrée.",
    erreurs: { SOD_VIOLATION: "Le rédacteur ou un modificateur ne peut pas approuver.", ALREADY_APPROVED: "Vous avez déjà approuvé cette version." },
  },
  "param-refuser": {
    route: "POST /platform/parameter-sets/{key}/versions/{version}/reject",
    params: ["key", "version"],
    corps: { reason: "s" },
    motifs: ["reason"],
    ok: "Version refusée.",
  },
};

export async function operationEditions(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executerSpec(SPECS[v(form, "op")], etat, form, "/editions");
}

/** Versions d’un jeu de paramètres et version en vigueur. */
export async function lireJeuParametres(key: string) {
  return lecture(async () => {
    const [versions, active] = await Promise.all([
      api("GET /platform/parameter-sets/{key}/versions", { params: { key } } as never) as Promise<unknown>,
      (api("GET /platform/parameter-sets/{key}/active", { params: { key } } as never) as Promise<unknown>).catch(() => null),
    ]);
    return { versions, active };
  });
}

/** Détail d’une version précise (valeurs, empreinte, auteur, approbations). */
export async function lireVersionParametres(key: string, version: number) {
  return lecture(() => api("GET /platform/parameter-sets/{key}/versions/{version}", { params: { key, version } }));
}
