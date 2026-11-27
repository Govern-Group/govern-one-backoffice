"use client";

import { useActionState, type ReactNode } from "react";
import { Button, Field, Input } from "@/components/ui";
import { agir, annulerConnexion, type EtatConnexion } from "./actions";

function Erreur({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg border border-danger/30 bg-danger-tint px-space-md py-space-sm text-body-sm text-danger">
      {message}
    </p>
  );
}

function Titre({ titre, sousTitre }: { titre: string; sousTitre?: string }) {
  return (
    <div className="mb-space-lg space-y-space-xs">
      <h1 className="text-headline-sm font-semibold text-primary">{titre}</h1>
      {sousTitre && <p className="text-body-sm text-on-surface-variant">{sousTitre}</p>}
    </div>
  );
}

function Annuler() {
  return (
    <form action={annulerConnexion}>
      <Button type="submit" variant="link">
        Retour à la page de connexion
      </Button>
    </form>
  );
}

/** Parcours de connexion au back-office : identifiants, mot de passe imposé, MFA, enrôlement MFA. */
export function FormulaireConnexion({ suite, avis }: { suite: string; avis?: string }) {
  const [etat, action, enCours] = useActionState(agir, { etape: "identifiants", suite } satisfies EtatConnexion);

  const formulaire = (etape: EtatConnexion["etape"], libelle: string, contenu: ReactNode, pied?: ReactNode) => (
    <>
      <form action={action} className="space-y-space-md">
        <input type="hidden" name="etape" value={etape} />
        <input type="hidden" name="suite" value={suite} />
        {contenu}
        <Erreur message={etat.erreur} />
        <Button type="submit" size="lg" className="w-full" disabled={enCours}>
          {enCours ? "Veuillez patienter…" : libelle}
        </Button>
      </form>
      {pied === undefined ? <Annuler /> : pied}
    </>
  );

  switch (etat.etape) {
    case "mfa":
      return formulaire(
        "mfa",
        "Valider",
        <>
          <Titre titre="Vérification en deux étapes" sousTitre="Saisissez le code à 6 chiffres de votre application d’authentification, ou un code de secours." />
          <Field label="Code" htmlFor="code" required>
            <Input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" autoFocus required className="tabular tracking-widest" />
          </Field>
        </>,
      );

    case "mot-de-passe":
      return formulaire(
        "mot-de-passe",
        "Enregistrer et continuer",
        <>
          <Titre titre="Choisir votre mot de passe" sousTitre="Le mot de passe actuel a été fixé par un administrateur : choisissez le vôtre (12 caractères au moins)." />
          <Field label="Nouveau mot de passe" htmlFor="nouveau" required>
            <Input id="nouveau" name="nouveau" type="password" autoComplete="new-password" minLength={12} required />
          </Field>
          <Field label="Confirmation" htmlFor="confirmation" required>
            <Input id="confirmation" name="confirmation" type="password" autoComplete="new-password" minLength={12} required />
          </Field>
        </>,
      );

    case "enrolement":
      return formulaire(
        "enrolement",
        "Activer",
        <>
          <Titre
            titre="Activer la vérification en deux étapes"
            sousTitre="Elle est obligatoire pour votre organisation. Ajoutez le compte dans votre application d’authentification, puis saisissez le code affiché."
          />
          {etat.enrolement && (
            <div className="space-y-space-xs rounded-lg bg-surface-container-low p-space-md text-body-sm">
              <p className="text-on-surface-variant">Clé à saisir dans l’application :</p>
              <p className="tabular font-semibold break-all text-primary">{etat.enrolement.secret}</p>
              <a href={etat.enrolement.otpauthUri} className="text-secondary underline">
                Ouvrir dans l’application d’authentification
              </a>
            </div>
          )}
          <Field label="Code" htmlFor="code" required>
            <Input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" required className="tabular tracking-widest" />
          </Field>
        </>,
      );

    case "codes-secours":
      return (
        <div className="space-y-space-md">
          <Titre
            titre="Codes de secours"
            sousTitre="Ils ne seront affichés qu’une fois. Conservez-les hors de votre téléphone : chacun permet une connexion si vous perdez l’accès à l’application."
          />
          <ul className="grid grid-cols-2 gap-space-xs rounded-lg bg-surface-container-low p-space-md">
            {etat.codesSecours?.map((c) => (
              <li key={c} className="tabular text-body-sm font-semibold text-primary">
                {c}
              </li>
            ))}
          </ul>
          <Button href={suite} size="lg" className="w-full">
            J’ai conservé mes codes
          </Button>
        </div>
      );

    default:
      return formulaire(
        "identifiants",
        "Se connecter",
        <>
          <Titre titre="Console interne" sousTitre="Réservée aux comptes nominatifs de l’équipe Govern One." />
          {avis && <p className="rounded-lg bg-info-tint px-space-md py-space-sm text-body-sm text-on-surface">{avis}</p>}
          <Field label="Adresse e-mail" htmlFor="email" required>
            <Input id="email" name="email" type="email" icon="mail" autoComplete="username" defaultValue={etat.email} required />
          </Field>
          <Field label="Mot de passe" htmlFor="password" required>
            <Input id="password" name="password" type="password" icon="lock" autoComplete="current-password" required />
          </Field>
        </>,
        null,
      );
  }
}

