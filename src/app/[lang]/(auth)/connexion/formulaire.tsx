"use client";

import { useActionState, type ReactNode } from "react";
import { Button, Field, Icon, Input } from "@/components/ui";
import { agir, annulerConnexion, type EtatConnexion } from "./actions";
import { useT } from "@/i18n/client";
import { ChampIcone } from "@/features/auth/champ-icone";
import { QrEnrolement } from "@/features/auth/qr-enrolement";
import { CodesSecours } from "@/features/auth/codes-secours";

function Erreur({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="rounded-lg border border-danger/30 bg-danger-tint px-space-md py-space-sm text-body-sm text-danger"
    >
      {message}
    </p>
  );
}

function Titre({ titre, sousTitre }: { titre: string; sousTitre?: string }) {
  return (
    <div className="mb-space-2xl space-y-space-sm [@media(max-height:800px)]:mb-space-lg">
      <h1 className="text-[2.75rem] leading-[1.05] font-bold tracking-[-0.035em] text-forest-darker [@media(max-height:800px)]:text-headline-xl">
        {titre}
      </h1>
      {sousTitre && (
        <p className="text-body-lg text-on-surface-variant">{sousTitre}</p>
      )}
    </div>
  );
}

function Annuler() {
  const t = useT();
  return (
    <form action={annulerConnexion}>
      <Button type="submit" variant="link">
        {t("Retour à la page de connexion")}
      </Button>
    </form>
  );
}

/** Parcours de connexion au back-office : identifiants, mot de passe imposé, MFA, enrôlement MFA. */
export function FormulaireConnexion({
  suite,
  avis,
  invitation,
}: {
  suite: string;
  avis?: string;
  invitation?: string;
}) {
  const t = useT();
  const [etat, action, enCours] = useActionState(agir, {
    etape: invitation === undefined ? "identifiants" : "invitation",
    suite,
  } satisfies EtatConnexion);

  const formulaire = (
    etape: EtatConnexion["etape"],
    libelle: string,
    contenu: ReactNode,
    pied?: ReactNode,
  ) => (
    <>
      <form action={action} className="space-y-space-md">
        <input type="hidden" name="etape" value={etape} />
        <input type="hidden" name="suite" value={suite} />
        {contenu}
        <Erreur message={t(etat.erreur)} />
        <Button
          type="submit"
          size="lg"
          className="mt-space-xs h-13! w-full gap-2.5 rounded-full! bg-forest-darker! hover:bg-primary-container!"
          disabled={enCours}
        >
          {enCours ? t("Veuillez patienter…") : t(libelle)}
          {!enCours && <Icon name="arrow_forward" size="md" />}
        </Button>
      </form>
      {pied === undefined ? <Annuler /> : pied}
    </>
  );

  switch (etat.etape) {
    case "invitation":
      return formulaire(
        "invitation",
        "Activer mon compte",
        <>
          <Titre
            titre={t("Activer votre compte")}
            sousTitre={t(
              "Choisissez votre mot de passe (12 caractères au moins) ; la vérification en deux étapes suit.",
            )}
          />
          <input type="hidden" name="token" value={invitation ?? ""} />
          <Field label={t("Mot de passe")} htmlFor="nouveau" required>
            <Input
              className="h-12! rounded-full! text-body-md!"
              id="nouveau"
              name="nouveau"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
            />
          </Field>
          <Field label={t("Confirmation")} htmlFor="confirmation" required>
            <Input
              className="h-12! rounded-full! text-body-md!"
              id="confirmation"
              name="confirmation"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
            />
          </Field>
        </>,
        null,
      );

    case "mfa":
      return formulaire(
        "mfa",
        "Valider",
        <>
          <Titre
            titre={t("Vérification en deux étapes")}
            sousTitre={t(
              "Saisissez le code à 6 chiffres de votre application d’authentification, ou un code de secours.",
            )}
          />
          <Field label={t("Code")} htmlFor="code" required>
            <Input
              id="code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              required
              className="h-14! rounded-full! text-center text-headline-sm! tabular tracking-[0.4em]"
            />
          </Field>
        </>,
      );

    case "mot-de-passe":
      return formulaire(
        "mot-de-passe",
        "Enregistrer et continuer",
        <>
          <Titre
            titre={t("Choisir votre mot de passe")}
            sousTitre={t(
              "Le mot de passe actuel a été fixé par un administrateur : choisissez le vôtre (12 caractères au moins).",
            )}
          />
          <Field label={t("Nouveau mot de passe")} htmlFor="nouveau" required>
            <Input
              className="h-12! rounded-full! text-body-md!"
              id="nouveau"
              name="nouveau"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
            />
          </Field>
          <Field label={t("Confirmation")} htmlFor="confirmation" required>
            <Input
              className="h-12! rounded-full! text-body-md!"
              id="confirmation"
              name="confirmation"
              type="password"
              autoComplete="new-password"
              minLength={12}
              required
            />
          </Field>
        </>,
      );

    case "enrolement":
      return formulaire(
        "enrolement",
        "Activer",
        <>
          <Titre
            titre={t("Activer la vérification en deux étapes")}
            sousTitre={t(
              "Elle est obligatoire pour votre organisation. Scannez le QR code avec votre application d’authentification, puis saisissez le code affiché.",
            )}
          />
          {etat.enrolement && (
            <QrEnrolement uri={etat.enrolement.otpauthUri} secret={etat.enrolement.secret} />
          )}
          <Field label={t("Code")} htmlFor="code" required>
            <Input
              id="code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              className="h-14! rounded-full! text-center text-headline-sm! tabular tracking-[0.4em]"
            />
          </Field>
        </>,
      );

    case "codes-secours":
      return (
        <div className="space-y-space-md">
          <Titre
            titre={t("Codes de secours")}
            sousTitre={t(
              "Ils ne seront affichés qu’une fois. Conservez-les hors de votre téléphone : chacun permet une connexion si vous perdez l’accès à l’application.",
            )}
          />
          <CodesSecours codes={etat.codesSecours ?? []} />
          <Button href={suite} size="lg" className="h-13! w-full rounded-full! bg-forest-darker! hover:bg-primary-container!">
            {t("J’ai conservé mes codes")}
          </Button>
        </div>
      );

    default:
      return formulaire(
        "identifiants",
        "Se connecter",
        <>
          <Titre
            titre={t("Connexion")}
            sousTitre={t(
              "Réservée aux comptes nominatifs de l’équipe Govern One.",
            )}
          />
          {avis && (
            <p className="rounded-lg bg-info-tint px-space-md py-space-sm text-body-sm text-on-surface">
              {avis}
            </p>
          )}
          <ChampIcone
            id="email"
            name="email"
            type="email"
            icone="mail"
            label={t("Adresse e-mail")}
            placeholder="prenom.nom@govern-one.com"
            autoComplete="username"
            defaultValue={etat.email}
            required
          />
          <ChampIcone
            id="password"
            name="password"
            type="password"
            icone="lock"
            label={t("Mot de passe")}
            autoComplete="current-password"
            required
          />
        </>,
        null,
      );
  }
}
