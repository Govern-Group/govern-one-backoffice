"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, ErreurApi, libelleErreur } from "@/lib/server/backend";

export type EtatCreation = {
  erreur?: string;
  cree?: { tenantId: string; nom: string; edition: string; statut: string; adminEmail: string; identiteExistante: boolean };
};

const champ = (form: FormData, nom: string) => String(form.get(nom) ?? "").trim();

/** Provisionne un client complet (base dédiée, rôles par défaut, entité racine, premier Admin organisation). */
export async function creerClient(_: EtatCreation, form: FormData): Promise<EtatCreation> {
  const companyName = champ(form, "companyName");
  const jurisdiction = champ(form, "jurisdiction").toUpperCase();
  const timezone = champ(form, "timezone");
  const currency = champ(form, "currency").toUpperCase();
  const name = champ(form, "adminName");
  const email = champ(form, "adminEmail");
  const password = String(form.get("adminPassword") ?? "");

  if (companyName.length < 2) return { erreur: "Nom de l’organisation : 2 caractères au moins." };
  if (!/^[A-Z]{2}$/.test(jurisdiction)) return { erreur: "Juridiction : code pays ISO à 2 lettres (ex. BJ)." };
  if (!timezone) return { erreur: "Choisissez le fuseau horaire de l’organisation." };
  if (currency && !/^[A-Z]{3}$/.test(currency)) return { erreur: "Devise : code ISO à 3 lettres (ex. XOF)." };
  if (name.length < 2 || !email.includes("@")) return { erreur: "Renseignez le nom et l’e-mail du premier administrateur." };
  if (password.length < 12) return { erreur: "Mot de passe initial : 12 caractères au moins." };

  try {
    const rep = await api("POST /tenants/create-company", {
      body: {
        companyName,
        edition: champ(form, "edition") || undefined,
        defaultLanguage: (champ(form, "defaultLanguage") || "fr") as "fr" | "en",
        location: { jurisdiction, timezone, ...(currency ? { currency } : {}) },
        user: { name, email, password },
      },
    });
    revalidatePath("/clients");
    return {
      cree: {
        tenantId: rep.tenant.tenantId,
        nom: rep.tenant.companyName,
        edition: rep.tenant.edition,
        statut: rep.tenant.status,
        adminEmail: rep.admin.email,
        identiteExistante: rep.existingIdentity,
      },
    };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e) };
  }
}

export type EtatStatut = { erreur?: string; ok?: string };

/** Suspend (coupe l'accès, révoque les jetons) ou réactive un client. */
export async function changerStatutClient(_: EtatStatut, form: FormData): Promise<EtatStatut> {
  const tenantId = champ(form, "tenantId");
  const status = champ(form, "status") === "suspended" ? "suspended" : "active";
  if (!tenantId) return { erreur: "Identifiant du client manquant." };
  try {
    await api("PATCH /tenants/{tenantId}/status", { params: { tenantId }, body: { status } });
    revalidatePath("/clients");
    return { ok: status === "suspended" ? `Client ${tenantId} suspendu.` : `Client ${tenantId} réactivé.` };
  } catch (e) {
    unstable_rethrow(e);
    return { erreur: libelleErreur(e) };
  }
}

/** Ligne d'impact lisible (module fermé, quota dépassé, rôle personnalisé…). */
export type SectionImpact = { cle: string; elements: string[] };

export type ApercuEdition = { avant?: string; apres?: string; sections: SectionImpact[]; notes: string[] };

export type EtatEdition = {
  erreur?: string;
  ok?: string;
  /** Aperçu d'impact (dryRun, ou renvoyé avec 422 MOTIF_REQUIS). */
  apercu?: ApercuEdition;
  motifRequis?: boolean;
  /** Paramètres de l'aperçu, pour ne pas appliquer autre chose que ce qui a été prévisualisé. */
  edition?: string;
};

const estObjet = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Libellé d'un élément d'impact, quelle que soit sa forme (chaîne ou objet). */
function libelleElement(v: unknown): string {
  if (typeof v === "string" || typeof v === "number") return String(v);
  if (!estObjet(v)) return "";
  const nom = [v.name, v.label, v.libelle, v.key, v.module, v.role, v.quota, v.code].find((x) => typeof x === "string" || typeof x === "number");
  const chiffres = Object.entries(v)
    .filter(([k, x]) => typeof x === "number" && x !== nom && k !== "seq")
    .map(([k, x]) => `${k} ${x}`);
  return [nom ?? JSON.stringify(v), chiffres.length ? `(${chiffres.join(", ")})` : ""].filter(Boolean).join(" ");
}

function libelleEdition(v: unknown): string | undefined {
  if (typeof v === "string") return v;
  if (estObjet(v)) return [v.name, v.key].find((x): x is string => typeof x === "string");
  return undefined;
}

/** L’aperçu signale-t-il une Édition inférieure (motif obligatoire) ? */
function exigeMotif(brut: unknown): boolean {
  const r = estObjet(brut) && estObjet(brut.preview) ? brut.preview : brut;
  if (!estObjet(r)) return false;
  return [r.reasonRequired, r.motifRequis, r.downgrade, r.isDowngrade, estObjet(r.impact) ? r.impact.downgrade : undefined].some((v) => v === true);
}

/** La réponse 200 n'est pas typée par l'API : lecture défensive. */
function lireApercu(brut: unknown): ApercuEdition | undefined {
  const r = estObjet(brut) && estObjet(brut.preview) ? brut.preview : estObjet(brut) && estObjet(brut.details) ? brut.details : brut;
  if (!estObjet(r)) return undefined;
  const avant = libelleEdition(r.from ?? r.before ?? r.previous ?? r.current ?? r.editionAvant);
  const apres = libelleEdition(r.to ?? r.after ?? r.next ?? r.target ?? r.editionApres);
  const impact = estObjet(r.impact) ? r.impact : r;
  const sections = Object.entries(impact)
    .filter(([k, v]) => Array.isArray(v) && k !== "notes")
    .map(([cle, v]) => ({ cle, elements: (v as unknown[]).map(libelleElement).filter(Boolean) }));
  const notesBrutes = Array.isArray(r.notes) ? r.notes : Array.isArray(impact.notes) ? impact.notes : [];
  const notes = notesBrutes.map(libelleElement).filter(Boolean);
  return { avant, apres, sections, notes };
}

/**
 * Change l'Édition d'un client. `intention=apercu` : dryRun (rien n'est modifié) ;
 * `intention=appliquer` : effet immédiat, motif de 20 caractères pour une Édition inférieure.
 */
export async function changerEditionClient(_: EtatEdition, form: FormData): Promise<EtatEdition> {
  const tenantId = champ(form, "tenantId");
  const edition = champ(form, "edition");
  const reason = champ(form, "reason");
  const dryRun = champ(form, "intention") !== "appliquer";
  if (!tenantId) return { erreur: "Identifiant du client manquant." };
  if (!edition) return { erreur: "Choisissez l’Édition cible." };
  if (reason && reason.length < 20) return { erreur: "Motif : 20 caractères au moins.", edition, motifRequis: true };
  try {
    const rep = await api("PUT /tenants/{tenantId}/edition", { params: { tenantId }, body: { edition, dryRun, ...(reason ? { reason } : {}) } });
    if (dryRun) return { apercu: lireApercu(rep), edition, motifRequis: exigeMotif(rep) };
    revalidatePath("/clients");
    return { ok: `Édition de ${tenantId} changée : ${edition}.`, apercu: lireApercu(rep) };
  } catch (e) {
    unstable_rethrow(e);
    if (e instanceof ErreurApi) {
      if (e.code === "MOTIF_REQUIS")
        return { motifRequis: true, edition, apercu: lireApercu(e.details), erreur: dryRun ? undefined : "Édition inférieure : indiquez un motif de 20 caractères au moins." };
      if (e.code === "AUCUN_CHANGEMENT") return { erreur: "Ce client est déjà dans cette Édition." };
      if (e.code === "EDITION_INCONNUE") return { erreur: "Édition inconnue de la plateforme." };
      if (e.statut === 404) return { erreur: "Client introuvable, ou en cours de provisionnement / en échec." };
    }
    return { erreur: libelleErreur(e) };
  }
}
