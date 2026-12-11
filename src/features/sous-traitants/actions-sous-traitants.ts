"use server";

import { api } from "@/lib/server/backend";
import { executerSpec, lecture, type SpecOperation } from "@/lib/server/operations";
import type { EtatOperation } from "@/features/commun/operation";

const v = (form: FormData, n: string) => String(form.get(n) ?? "").trim();

const FICHE = { name: "s", service: "s", dataCategories: "l", hostingCountry: "s", purpose: "s", reviewDate: "s", transferAnalysisRef: "s", reason: "s", effectiveDate: "s", emergency: "b" } as const;
/** Accord de traitement et sous-traitants ultérieurs (« nom : pays : service », un par ligne). */
const imbrique = (form: FormData) => ({
  dpa: {
    status: v(form, "dpaStatus") || "unsigned",
    ...(v(form, "dpaDate") ? { date: v(form, "dpaDate") } : {}),
    ...(v(form, "dpaVersion") ? { version: v(form, "dpaVersion") } : {}),
    ...(v(form, "dpaDocument") ? { document: v(form, "dpaDocument") } : {}),
  },
  subprocessors: v(form, "ulterieurs")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [name, country, service] = l.split(":").map((x) => x.trim());
      return { name: name ?? "", country: country ?? "", service: service ?? "" };
    }),
});
const REQUIS = ["name", "service", "dataCategories", "hostingCountry", "purpose", "reviewDate", "effectiveDate"];

const SPECS: Record<string, SpecOperation> = {
  "st-proposer": {
    route: "POST /platform/subprocessors",
    corps: { ...FICHE, key: "s" },
    calcul: imbrique,
    requis: ["key", ...REQUIS],
    motifs: ["reason"],
    ok: "Sous-traitant proposé : la version est à valider.",
    erreurs: { FICHE_INVALIDE: "Fiche incomplète : tous les champs sont exigés." },
  },
  "st-changer": {
    route: "POST /platform/subprocessors/{id}/changes",
    params: ["id"],
    corps: FICHE,
    calcul: imbrique,
    requis: REQUIS,
    motifs: ["reason"],
    ok: "Changement proposé (nouvelle version à valider).",
    erreurs: { CHANGEMENT_EN_COURS: "Une proposition est déjà en cours pour ce sous-traitant.", FICHE_INVALIDE: "Fiche incomplète : tous les champs sont exigés." },
  },
  "st-valider": {
    route: "POST /platform/subprocessors/{id}/versions/{v}/approve",
    params: ["id", "v"],
    ok: "Version validée ; préavis envoyé aux Admin organisation (hors urgence).",
    erreurs: {
      PREAVIS_INSUFFISANT: "Hors urgence, la date d’effet doit être au moins 30 jours après la validation.",
      SOD_VIOLATION: "Le CTO validant doit être distinct du demandeur (urgence : CTO et RSSI distincts).",
    },
  },
  "st-refuser": { route: "POST /platform/subprocessors/{id}/versions/{v}/reject", params: ["id", "v"], corps: { reason: "s" }, motifs: ["reason"], ok: "Version refusée." },
  "st-activer": {
    route: "POST /platform/subprocessors/{id}/activate",
    params: ["id"],
    ok: "Sous-traitant activé pour les données de clients réels.",
    erreurs: { ACTIVATION_REFUSEE: "Activation refusée : accord non signé, préavis en cours, analyse de transfert manquante ou urgence sans les deux approbations." },
  },
  "st-revue": { route: "POST /platform/subprocessors/{id}/review", params: ["id"], corps: { nextReviewDate: "s" }, ok: "Revue annuelle enregistrée." },
};

export async function operationSousTraitants(etat: EtatOperation, form: FormData): Promise<EtatOperation> {
  return executerSpec(SPECS[v(form, "op")], etat, form, "/sous-traitants");
}

export async function lireSousTraitant(id: string) {
  return lecture(async () => (await api("GET /platform/subprocessors/{id}", { params: { id } } as never)) as unknown);
}
export async function lireResumeTrust() {
  return lecture(async () => (await api("GET /platform/subprocessors/summary")) as unknown);
}
