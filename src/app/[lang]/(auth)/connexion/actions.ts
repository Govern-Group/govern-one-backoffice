"use server";

import { headers } from "next/headers";
import { redirect, unstable_rethrow } from "next/navigation";
import { api, libelleErreur } from "@/lib/server/backend";
import { ecrireEtape, fermerSession, lireEtape, ouvrirSession } from "@/lib/server/session";

export type EtatConnexion = {
  etape: "identifiants" | "invitation" | "mfa" | "mot-de-passe" | "enrolement" | "codes-secours";
  erreur?: string;
  email?: string;
  enrolement?: { secret: string; otpauthUri: string };
  codesSecours?: string[];
  suite?: string;
};

/** Destination après connexion : chemin interne uniquement (pas de redirection ouverte). */
function destination(suite: FormDataEntryValue | null | undefined) {
  const s = typeof suite === "string" ? suite : "";
  return s.startsWith("/") && !s.startsWith("//") && !s.startsWith("/connexion") ? s : "/contenu";
}

async function agentUtilisateur() {
  return { "User-Agent": (await headers()).get("user-agent") ?? "Govern One Back-office" };
}

type ReponseConnexion = {
  accessToken?: string;
  flowToken?: string;
  mfaRequired?: boolean;
  passwordChangeRequired?: boolean;
  mfaEnrollmentRequired?: boolean;
  recoveryCodes?: string[];
};

/** Traite une réponse du parcours : jeton final, ou étape suivante. */
async function suivre(rep: ReponseConnexion, email: string, suite: string): Promise<EtatConnexion> {
  if (rep.accessToken) {
    await ouvrirSession({ token: rep.accessToken });
    if (rep.recoveryCodes?.length) return { etape: "codes-secours", codesSecours: rep.recoveryCodes, suite };
    redirect(suite);
  }
  const flowToken = String(rep.flowToken ?? "");
  if (rep.passwordChangeRequired) {
    await ecrireEtape({ type: "mot-de-passe", flowToken, email });
    return { etape: "mot-de-passe", email, suite };
  }
  if (rep.mfaRequired) {
    await ecrireEtape({ type: "mfa", flowToken, email });
    return { etape: "mfa", email, suite };
  }
  if (rep.mfaEnrollmentRequired) {
    await ecrireEtape({ type: "enrolement", flowToken, email });
    const e = await api("POST /platform/auth/mfa/enroll", { authentifie: false, body: { flowToken } });
    return { etape: "enrolement", email, suite, enrolement: { secret: e.secret, otpauthUri: e.otpauthUri } };
  }
  return { etape: "identifiants", email, suite, erreur: "Réponse de connexion inattendue." };
}

const EXPIREE = "Votre étape de connexion a expiré. Reconnectez-vous.";

async function seConnecter(form: FormData, suite: string): Promise<EtatConnexion> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { etape: "identifiants", email, suite, erreur: "Saisissez votre adresse e-mail et votre mot de passe." };
  try {
    const rep = (await api("POST /platform/auth/login", {
      authentifie: false,
      body: { email, password },
      headers: await agentUtilisateur(),
    })) as ReponseConnexion;
    return await suivre(rep, email, suite);
  } catch (e) {
    unstable_rethrow(e);
    const statut = (e as { statut?: number }).statut;
    return { etape: "identifiants", email, suite, erreur: statut === 401 ? "Adresse e-mail ou mot de passe incorrect." : libelleErreur(e) };
  }
}

async function verifierMfa(form: FormData, suite: string): Promise<EtatConnexion> {
  const etape = await lireEtape();
  if (!etape) return { etape: "identifiants", suite, erreur: EXPIREE };
  const saisie = String(form.get("code") ?? "").replace(/\s/g, "");
  const secours = saisie.includes("-") || saisie.length > 6;
  try {
    const rep = (await api("POST /platform/auth/mfa/verify", {
      authentifie: false,
      body: secours ? { flowToken: etape.flowToken, recoveryCode: saisie.toUpperCase() } : { flowToken: etape.flowToken, code: saisie },
      headers: await agentUtilisateur(),
    })) as ReponseConnexion;
    return await suivre(rep, etape.email, suite);
  } catch (e) {
    unstable_rethrow(e);
    const code = (e as { code?: string }).code;
    return {
      etape: "mfa",
      email: etape.email,
      suite,
      erreur: code === "MFA_LOCKED" ? "Trop de codes erronés : réessayez dans 15 minutes." : code === "FLOW_TOKEN_INVALID" ? EXPIREE : "Code incorrect ou déjà utilisé.",
    };
  }
}

async function changerMotDePasse(form: FormData, suite: string): Promise<EtatConnexion> {
  const etape = await lireEtape();
  if (!etape) return { etape: "identifiants", suite, erreur: EXPIREE };
  const nouveau = String(form.get("nouveau") ?? "");
  if (nouveau !== String(form.get("confirmation") ?? "")) return { etape: "mot-de-passe", email: etape.email, suite, erreur: "Les deux mots de passe ne sont pas identiques." };
  if (nouveau.length < 12) return { etape: "mot-de-passe", email: etape.email, suite, erreur: "12 caractères au moins." };
  try {
    const rep = (await api("POST /platform/auth/password/change", {
      authentifie: false,
      body: { flowToken: etape.flowToken, newPassword: nouveau },
      headers: await agentUtilisateur(),
    })) as ReponseConnexion;
    return await suivre(rep, etape.email, suite);
  } catch (e) {
    unstable_rethrow(e);
    const code = (e as { code?: string }).code;
    return { etape: "mot-de-passe", email: etape.email, suite, erreur: code === "PASSWORD_REUSED" ? "Choisissez un mot de passe différent de l’actuel." : libelleErreur(e) };
  }
}

async function activerMfa(etat: EtatConnexion, form: FormData, suite: string): Promise<EtatConnexion> {
  const etape = await lireEtape();
  if (!etape) return { etape: "identifiants", suite, erreur: EXPIREE };
  try {
    const rep = (await api("POST /platform/auth/mfa/activate", {
      authentifie: false,
      body: { flowToken: etape.flowToken, code: String(form.get("code") ?? "").replace(/\s/g, "") },
      headers: await agentUtilisateur(),
    })) as ReponseConnexion;
    return await suivre(rep, etape.email, suite);
  } catch (e) {
    unstable_rethrow(e);
    return { ...etat, etape: "enrolement", suite, erreur: (e as { code?: string }).code === "MFA_CODE_INVALID" ? "Code incorrect." : libelleErreur(e) };
  }
}

/** Activation d’un compte plateforme invité : jeton du lien (72 heures) et mot de passe choisi. */
async function accepterInvitation(form: FormData, suite: string): Promise<EtatConnexion> {
  const token = String(form.get("token") ?? "");
  const password = String(form.get("nouveau") ?? "");
  const reprise = { etape: "invitation" as const, suite };
  if (!token) return { ...reprise, erreur: "Lien d’invitation incomplet : ouvrez le lien reçu par courriel." };
  if (password !== String(form.get("confirmation") ?? "")) return { ...reprise, erreur: "Les deux mots de passe ne sont pas identiques." };
  if (password.length < 12) return { ...reprise, erreur: "12 caractères au moins." };
  try {
    const rep = (await api("POST /platform/auth/invitation/accept", { authentifie: false, body: { token, password }, headers: await agentUtilisateur() })) as ReponseConnexion;
    return await suivre(rep, "", suite);
  } catch (e) {
    unstable_rethrow(e);
    const statut = (e as { statut?: number }).statut;
    return {
      ...reprise,
      erreur: statut === 401 || statut === 404 || statut === 410 ? "Lien d’invitation invalide ou expiré : demandez-en un nouveau à un administrateur plateforme." : libelleErreur(e),
    };
  }
}

/** Point d'entrée unique du formulaire : l'étape affichée choisit l'action. */
export async function agir(etat: EtatConnexion, form: FormData): Promise<EtatConnexion> {
  const suite = destination(form.get("suite"));
  switch (form.get("etape")) {
    case "invitation":
      return accepterInvitation(form, suite);
    case "mfa":
      return verifierMfa(form, suite);
    case "mot-de-passe":
      return changerMotDePasse(form, suite);
    case "enrolement":
      return activerMfa(etat, form, suite);
    default:
      return seConnecter(form, suite);
  }
}

export async function annulerConnexion() {
  await fermerSession();
  redirect("/connexion");
}
