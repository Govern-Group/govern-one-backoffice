import type { Metadata } from "next";
import { type ReactNode, Suspense } from "react";
import { Badge } from "@/components/ui";
import { SelecteurLangue } from "@/components/layout/barre-du-haut";
import { Carte, EnTeteModule } from "@/features/commun/blocs-module";
import { CorpsModule } from "@/features/commun/module-api";
import { getIdentitePlateforme } from "@/lib/api/identite";
import { getLangue, getT } from "@/i18n/serveur";
import { NOMS_LANGUES } from "@/i18n/langues";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Mon profil") };
}

function Ligne({ libelle, children }: { libelle: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-space-md border-b border-line py-space-sm last:border-b-0">
      <dt className="text-body-sm text-on-surface-variant">{libelle}</dt>
      <dd className="text-label-md text-on-surface">{children}</dd>
    </div>
  );
}

/**
 * Profil du compte plateforme connecté, en lecture seule : l’API n’expose que `GET /platform/me`
 * (ni modification du profil, ni changement de mot de passe à l’initiative de l’utilisateur).
 */
export default async function Page() {
  const t = await getT();
  return (
    <div className="flex flex-col">
      <EnTeteModule
        section={t("Mon compte")}
        titre={t("Mon profil")}
        sous={t("Votre identité, vos rôles et la sécurité de votre compte plateforme.")}
      />
      <CorpsModule>
        {/* Le compte est lu dans l’API : derrière Suspense, le bandeau s’affiche aussitôt. */}
        <Suspense fallback={<ProfilAttente />}>
          <Profil />
        </Suspense>
      </CorpsModule>
    </div>
  );
}

function ProfilAttente() {
  return (
    <div aria-hidden className="grid gap-space-xl lg:grid-cols-2">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="h-56 animate-pulse rounded-full bg-surface-container-low" />
      ))}
    </div>
  );
}

async function Profil() {
  const [moi, t, langue] = await Promise.all([getIdentitePlateforme(), getT(), getLangue()]);
  return (
    <div className="grid gap-space-xl lg:grid-cols-2">
      <Carte titre={t("Identité")} sous={t("Compte nominatif de l’équipe Govern One.")}>
        <div className="flex items-center gap-space-md">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-container text-headline-sm text-secondary-fixed">
            {moi.initiales}
          </span>
          <div className="min-w-0">
            <p className="truncate text-headline-sm text-primary">{moi.nom}</p>
            {moi.email && moi.email !== moi.nom && (
              <p className="truncate text-body-sm text-on-surface-variant">{moi.email}</p>
            )}
          </div>
        </div>
        <dl>
          <Ligne libelle={t("Nom affiché")}>{moi.nom}</Ligne>
          <Ligne libelle={t("Adresse e-mail")}>{moi.email || "—"}</Ligne>
          <Ligne libelle={t("Type de compte")}>
            {moi.reelle ? t("Compte plateforme") : t("Compte de démonstration")}
          </Ligne>
        </dl>
      </Carte>

      <Carte titre={t("Rôles")} sous={t("Les rôles plateforme déterminent les écrans et actions accessibles.")}>
        {moi.roles.length ? (
          <div className="flex flex-wrap gap-space-sm">
            {moi.roles.map((r) => (
              <Badge key={r} tone="primary" size="md" icon="badge">
                {r}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-body-sm text-on-surface-variant">{t("Aucun rôle")}</p>
        )}
        <p className="text-body-sm text-on-surface-variant">
          {t("Les rôles sont attribués par un administrateur depuis l’écran Comptes plateforme.")}
        </p>
      </Carte>

      <Carte titre={t("Sécurité")} sous={t("Protection de l’accès à la console interne.")}>
        <dl>
          <Ligne libelle={t("Double authentification")}>
            {moi.mfa ? (
              <Badge tone="success" size="md" icon="verified_user">
                {t("Active")}
              </Badge>
            ) : (
              <Badge tone="warning" size="md" icon="gpp_maybe">
                {t("Inactive")}
              </Badge>
            )}
          </Ligne>
          <Ligne libelle={t("Journalisation")}>{t("Chaque action est journalisée")}</Ligne>
        </dl>
        <p className="flex items-start gap-space-sm rounded-xl bg-info-tint px-space-md py-space-sm text-body-sm text-info">
          <span className="material-symbols-outlined text-icon-md">info</span>
          {t(
            "Pour changer votre mot de passe ou réinitialiser votre double authentification, adressez-vous à un administrateur de la plateforme.",
          )}
        </p>
      </Carte>

      <Carte titre={t("Préférences")} sous={t("Réglages de l’interface, mémorisés sur ce navigateur.")}>
        <dl>
          <Ligne libelle={t("Langue de l’interface")}>
            <span className="flex items-center gap-space-md">
              <span className="text-on-surface-variant">{NOMS_LANGUES[langue]}</span>
              <SelecteurLangue />
            </span>
          </Ligne>
        </dl>
      </Carte>
    </div>
  );
}
