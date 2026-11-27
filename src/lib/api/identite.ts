import "server-only";
import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import { api, modeApi } from "@/lib/server/backend";

/** Compte plateforme connecté, tel que l'affiche la barre du haut. */
export type IdentitePlateforme = {
  nom: string;
  initiales: string;
  email: string;
  /** Libellés des rôles plateforme (ex. « Ingénieur réglementaire »). */
  roles: string[];
  mfa: boolean;
  /** `true` si l'identité vient de l'API réelle. */
  reelle: boolean;
};

type CompteBrut = {
  email?: string;
  name?: string;
  displayName?: string;
  firstName?: string;
  lastName?: string;
  roles?: (string | { key?: string; label?: string; name?: string })[];
  mfaEnabled?: boolean;
  mfa?: { enabled?: boolean } | boolean;
};

type RoleBrut = { key?: string; code?: string; label?: string; name?: string };

function initialesDe(texte: string) {
  const mots = texte.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
  return mots.slice(0, 2).map((m) => m[0]!.toUpperCase()).join("") || "?";
}

/** Lecture unique par requête (`GET /platform/me` + catalogue des rôles pour les libellés). */
export const getIdentitePlateforme = cache(async (): Promise<IdentitePlateforme> => {
  if (!modeApi()) {
    return { nom: "Compte de démonstration", initiales: "CD", email: "demo@govern-one.com", roles: ["Staff"], mfa: true, reelle: false };
  }
  let moi: CompteBrut;
  let catalogue: unknown;
  try {
    [moi, catalogue] = await Promise.all([api("GET /platform/me") as Promise<CompteBrut>, (api("GET /platform/roles") as Promise<unknown>).catch(() => [])]);
  } catch (e) {
    // Session expirée : la redirection vers la connexion doit passer ; API indisponible : cadre dégradé.
    unstable_rethrow(e);
    return { nom: "Compte", initiales: "?", email: "", roles: ["Service momentanément indisponible"], mfa: false, reelle: true };
  }
  const listeRoles: RoleBrut[] = Array.isArray(catalogue) ? catalogue : ((catalogue as { roles?: RoleBrut[] })?.roles ?? []);
  const libelle = (r: CompteBrut["roles"] extends (infer T)[] | undefined ? T : never) => {
    if (typeof r !== "string") return r.label ?? r.name ?? r.key ?? "";
    const trouve = listeRoles.find((x) => x.key === r || x.code === r);
    return trouve?.label ?? trouve?.name ?? r;
  };
  const email = moi.email ?? "";
  const nom = moi.displayName ?? moi.name ?? ([moi.firstName, moi.lastName].filter(Boolean).join(" ") || email);
  return {
    nom,
    initiales: initialesDe(nom),
    email,
    roles: (moi.roles ?? []).map(libelle).filter(Boolean),
    mfa: Boolean(moi.mfaEnabled ?? (typeof moi.mfa === "object" ? moi.mfa?.enabled : moi.mfa)),
    reelle: true,
  };
});
