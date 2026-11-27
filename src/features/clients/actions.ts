"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { api, libelleErreur } from "@/lib/server/backend";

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
