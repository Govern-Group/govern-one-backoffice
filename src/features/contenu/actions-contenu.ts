"use server";

import { api } from "@/lib/server/backend";
import { executerSpec, lecture, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/commun/operation";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();
const lignes = (s: string) =>
  s
    .split(/\n|;/)
    .map((x) => x.trim())
    .filter(Boolean);

/** Contenu d’une obligation : champs simples, contrôles attendus « clé : intitulé » (un par ligne). */
const CHAMPS_OBLIGATION = {
  title: "s",
  statement: "s",
  article: "s",
  actor: "s",
  frequency: "s",
  criticality: "s",
  type: "s",
  evidence: "l",
  risks: "l",
  indicators: "l",
  expectsPolicy: "b",
} as const;
const controles = (form: FormData) => {
  const l = lignes(v(form, "controls")).map((x) => {
    const [key, ...reste] = x.split(":");
    return { key: key!.trim(), title: reste.join(":").trim() || key!.trim() };
  });
  return l.length ? { controls: l } : {};
};

const SPECS: Record<string, SpecOperation> = {
  "expert-habiliter": {
    route: "POST /platform/regulatory/experts",
    corps: { sub: "s", name: "s" },
    calcul: (form) => {
      const codes = v(form, "jurisdictions")
        .split(",")
        .map((x) => x.trim().toUpperCase())
        .filter(Boolean);
      if (!codes.length) return "Choisissez au moins une juridiction.";
      return { jurisdictions: codes.map((code) => ({ code, from: v(form, "from"), ...(v(form, "until") ? { until: v(form, "until") } : {}) })) };
    },
    requis: ["sub", "name", "from"],
    ok: "Expert habilité.",
  },
  "expert-conflit": {
    route: "POST /platform/regulatory/experts/me/conflicts",
    corps: { scope: "s", note: "s" },
    requis: ["scope", "note"],
    ok: "Conflit déclaré : vous ne validerez plus ce périmètre.",
  },
  "source-creer": {
    route: "POST /platform/regulatory/sources",
    corps: { key: "s", title: "s", jurisdiction: "s", legalOrder: "s", level: "s", language: "s", officialReference: "s", adoptedAt: "s", effectiveAt: "s" },
    requis: ["key", "title", "officialReference"],
    ok: "Texte source enregistré.",
  },
  "source-capturer": {
    route: "POST /platform/regulatory/sources/{key}/captures",
    params: ["key"],
    corps: { url: "s", consultedAt: "s", text: "s" },
    requis: ["url", "consultedAt", "text"],
    ok: (r) =>
      (r as Record<string, unknown> | null)?.changed === true ? "Capture enregistrée : le texte a changé, les obligations liées sont à réexaminer." : "Capture de la source officielle enregistrée.",
  },
  "source-droits": {
    route: "POST /platform/regulatory/sources/{key}/rights",
    params: ["key"],
    corps: { reuse: "s", attribution: "s", restitution: "s" },
    requis: ["attribution"],
    ok: "Droits de réutilisation qualifiés.",
  },
  "source-cycle": {
    route: "POST /platform/regulatory/sources/{key}/lifecycle",
    params: ["key"],
    corps: { status: "s", at: "s", reason: "s", replacedBy: "s" },
    requis: ["at"],
    motifs: ["reason"],
    ok: "Cycle de vie du texte mis à jour : les obligations liées sont signalées.",
  },
  "obligation-creer": {
    route: "POST /platform/regulatory/obligations",
    corps: { ...CHAMPS_OBLIGATION, sourceKey: "s", key: "s" },
    calcul: controles,
    requis: ["sourceKey", "title", "statement"],
    ok: "Obligation créée en brouillon.",
  },
  "obligations-importer": {
    route: "POST /platform/regulatory/obligations/import",
    corps: { dryRun: "b", batch: "s" },
    calcul: (form) => {
      try {
        const items = JSON.parse(v(form, "items") || "[]") as unknown;
        return Array.isArray(items) ? { items } : "Le lot doit être une liste JSON.";
      } catch {
        return "Lot JSON illisible.";
      }
    },
    requis: ["batch"],
    ok: (r) => {
      const o = (r ?? {}) as Record<string, unknown>;
      const ok = Array.isArray(o.valid) ? o.valid.length : o.valid;
      const ko = Array.isArray(o.errors) ? o.errors.length : o.errors;
      return `Lot analysé${ok !== undefined ? ` : ${String(ok)} ligne(s) valide(s)` : ""}${ko !== undefined ? `, ${String(ko)} en erreur` : ""}.`;
    },
  },
  "obligation-modifier": { route: "POST /platform/regulatory/obligations/{key}/edit", params: ["key"], corps: { ...CHAMPS_OBLIGATION }, calcul: controles, ok: "Brouillon modifié." },
  "obligation-version": {
    route: "POST /platform/regulatory/obligations/{key}/versions",
    params: ["key"],
    corps: { ...CHAMPS_OBLIGATION, reason: "s" },
    calcul: controles,
    motifs: ["reason"],
    ok: "Nouvelle version ouverte en brouillon.",
  },
  "obligation-soumettre": { route: "POST /platform/regulatory/obligations/{key}/submit", params: ["key"], ok: "Obligation soumise à la revue experte." },
  "obligation-revue": {
    route: "POST /platform/regulatory/obligations/{key}/review",
    params: ["key"],
    corps: { approve: "b", comment: "s" },
    ok: "Revue experte enregistrée.",
    erreurs: { SOD_VIOLATION: "Vous êtes l’auteur : la revue revient à un expert distinct." },
  },
  "obligation-approuver": {
    route: "POST /platform/regulatory/obligations/{key}/approve",
    params: ["key"],
    ok: "Obligation approuvée.",
    erreurs: { SOD_VIOLATION: "L’approbation revient à une personne distincte de l’auteur et des valideurs." },
  },
  "pack-creer": { route: "POST /platform/regulatory/packs", corps: { key: "s", title: "s", jurisdiction: "s", scope: "s" }, requis: ["key", "title", "scope"], ok: "Pack créé." },
  "pack-composer": {
    route: "POST /platform/regulatory/packs/{key}/compose",
    params: ["key"],
    corps: { obligations: "l", maturity: "s" },
    requis: ["obligations"],
    ok: "Composition du pack enregistrée.",
  },
  "pack-publier": {
    route: "POST /platform/regulatory/packs/{key}/publish",
    params: ["key"],
    corps: { effectiveDate: "s", notes: "s" },
    requis: ["effectiveDate"],
    ok: "Version publiée : elle bascule pour tous les clients à sa date d’effet.",
    erreurs: { QA_FAILED: "Les contrôles QA bloquants ne sont pas tous réussis." },
  },
};

/** Point d’entrée unique des opérations de contenu réglementaire (champ caché `op`). */
export async function operationContenu(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executerSpec(SPECS[v(form, "op")], etat, form, "/contenu");
}

export async function lireObligation(key: string) {
  return lecture(async () => (await api("GET /platform/regulatory/obligations/{key}", { params: { key } } as never)) as Record<string, unknown>);
}

export async function lireQaPack(key: string) {
  return lecture(async () => (await api("GET /platform/regulatory/packs/{key}/qa", { params: { key } } as never)) as unknown);
}

export async function verifierVersionPack(key: string, version: string) {
  return lecture(async () => (await api("GET /platform/regulatory/packs/{key}/versions/{v}/verify", { params: { key, v: version } } as never)) as unknown);
}
