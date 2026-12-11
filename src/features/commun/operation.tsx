"use client";

import {
  type FormEvent,
  type ReactNode,
  startTransition,
  useActionState,
  useState,
} from "react";
import { Button, Field, Modal, Textarea, useToast } from "@/components/ui";
import { useT } from "@/i18n/client";

/** Bouton secondaire des opérations. */
export const BOUTON_OPERATION =
  "flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface-container-lowest px-3.5 font-label-md text-label-md font-semibold text-primary shadow-hairline transition-colors hover:border-secondary/40 hover:bg-forest-tint disabled:opacity-50";
/** Petit bouton des opérations en ligne. */
export const PETIT_BOUTON_OPERATION =
  "flex h-8 items-center gap-1.5 rounded-xl bg-forest-tint px-3 font-label-sm text-label-sm font-semibold text-primary-container transition-colors hover:bg-secondary-container/60 disabled:opacity-50";

/** État commun des opérations (erreur, message de réussite, compteur d’envois). */
export type EtatOperation = { erreur?: string; ok?: string; envoi?: number };
type Action = (e: EtatOperation, f: FormData) => Promise<EtatOperation>;

/**
 * Bouton + fenêtre + formulaire d’une opération (écrans Plateforme).
 * Le formulaire n’est pas réinitialisé en cas d’erreur (envoi par `startTransition`).
 */
export function Operation({
  declencheur,
  titre,
  description,
  action,
  caches,
  envoi,
  iconeEnvoi,
  toast: titreToast,
  children,
}: {
  declencheur: (ouvrir: () => void) => ReactNode;
  titre: string;
  description?: string;
  action: Action;
  caches: Record<string, string>;
  envoi: string;
  iconeEnvoi: string;
  toast: string;
  children?: ReactNode;
}) {
  const t = useT();
  const toast = useToast();
  const [ouvert, setOuvert] = useState(false);
  const [etat, agir, enCours] = useActionState<EtatOperation, FormData>(
    async (precedent, form) => {
      const suivant = await action(precedent, form);
      if (suivant.ok) {
        setOuvert(false);
        toast({
          title: t(titreToast),
          description: t(suivant.ok),
          tone: "success",
        });
      }
      return suivant;
    },
    {},
  );
  const id = `op-${titre.replace(/\W+/g, "-")}-${Object.values(caches).join("-")}`;
  const soumettre = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    startTransition(() => agir(form));
  };
  return (
    <>
      {declencheur(() => setOuvert(true))}
      <Modal
        open={ouvert}
        onClose={() => setOuvert(false)}
        title={t(titre)}
        description={t(description)}
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOuvert(false)}
            >
              {t("Retour")}
            </Button>
            <Button
              type="submit"
              form={id}
              icon={iconeEnvoi}
              disabled={enCours}
            >
              {enCours ? t("Envoi…") : t(envoi)}
            </Button>
          </>
        }
      >
        <form
          id={id}
          key={etat.envoi ?? 0}
          onSubmit={soumettre}
          className="flex flex-col gap-space-md"
        >
          {Object.entries(caches).map(([nom, valeur]) => (
            <input key={nom} type="hidden" name={nom} value={valeur} />
          ))}
          {children}
          {etat.erreur && (
            <p
              role="alert"
              className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container"
            >
              {t(etat.erreur)}
            </p>
          )}
        </form>
      </Modal>
    </>
  );
}

export function Motif({
  id,
  label = "Motif",
  requis = true,
  aide,
}: {
  id: string;
  label?: string;
  requis?: boolean;
  aide?: string;
}) {
  const t = useT();
  return (
    <Field
      label={t(label)}
      required={requis}
      htmlFor={id}
      hint={aide ?? (requis ? t("20 caractères au moins.") : t("Facultatif."))}
    >
      <Textarea
        id={id}
        name="reason"
        required={requis}
        minLength={requis ? 20 : undefined}
      />
    </Field>
  );
}
