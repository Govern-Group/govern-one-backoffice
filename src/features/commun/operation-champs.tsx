"use client";

import type { ReactNode } from "react";
import { Field, Input, Select, Textarea } from "@/components/ui";
import {
  BOUTON_OPERATION,
  type EtatOperation,
  Operation,
  PETIT_BOUTON_OPERATION,
} from "@/features/commun/operation";
import { useT } from "@/i18n/client";

export type Option = { value: string; label: string };

/** Champ décrit une fois : rendu dans la fenêtre de l’opération. */
export type ChampOp = {
  nom: string;
  label: string;
  type?: "texte" | "zone" | "nombre" | "date" | "choix" | "case" | "fichier";
  options?: Option[];
  requis?: boolean;
  defaut?: string;
  aide?: string;
  /** 20 caractères au moins. */
  motif?: boolean;
};

export function ChampsOperation({
  champs,
  prefixe,
}: {
  champs: ChampOp[];
  prefixe: string;
}) {
  const t = useT();
  return (
    <>
      {champs.map((c) => {
        const id = `${prefixe}-${c.nom}`;
        if (c.type === "case")
          return (
            <label
              key={c.nom}
              className="flex items-center gap-space-sm text-body-sm text-on-surface"
            >
              <input
                type="checkbox"
                name={c.nom}
                defaultChecked={c.defaut === "true"}
              />{" "}
              {t(c.label)}
            </label>
          );
        const aide =
          c.aide ?? (c.motif ? "20 caractères au moins." : undefined);
        return (
          <Field
            key={c.nom}
            label={t(c.label)}
            htmlFor={id}
            required={c.requis}
            hint={t(aide)}
          >
            {c.type === "zone" ? (
              <Textarea
                id={id}
                name={c.nom}
                required={c.requis}
                minLength={c.motif ? 20 : undefined}
                defaultValue={c.defaut}
              />
            ) : c.type === "choix" ? (
              <Select
                id={id}
                name={c.nom}
                required={c.requis}
                defaultValue={c.defaut}
                options={(c.options ?? []).map((o) => ({
                  ...o,
                  label: t(o.label),
                }))}
              />
            ) : c.type === "fichier" ? (
              <input
                id={id}
                type="file"
                name={c.nom}
                className="text-body-sm"
              />
            ) : (
              <Input
                id={id}
                name={c.nom}
                type={
                  c.type === "nombre"
                    ? "number"
                    : c.type === "date"
                      ? "date"
                      : "text"
                }
                required={c.requis}
                defaultValue={c.defaut}
              />
            )}
          </Field>
        );
      })}
    </>
  );
}

/** Opération décrite : bouton, fenêtre et champs ; l’action serveur du module aiguille sur le champ caché `op`. */
export function Op({
  op,
  titre,
  bouton,
  icone,
  petit,
  description,
  action,
  caches = {},
  champs = [],
  envoi = "Enregistrer",
  toast,
  desactive,
  children,
}: {
  op: string;
  titre: string;
  bouton?: string;
  icone?: string;
  petit?: boolean;
  description?: string;
  action: (e: EtatOperation, f: FormData) => Promise<EtatOperation>;
  caches?: Record<string, string>;
  champs?: ChampOp[];
  envoi?: string;
  toast?: string;
  desactive?: boolean;
  children?: ReactNode;
}) {
  const t = useT();
  return (
    <Operation
      titre={titre}
      description={description}
      action={action}
      caches={{ op, ...caches }}
      envoi={envoi}
      iconeEnvoi={icone ?? "check"}
      toast={toast ?? titre}
      declencheur={(ouvrir) => (
        <button
          type="button"
          onClick={ouvrir}
          disabled={desactive}
          className={petit ? PETIT_BOUTON_OPERATION : BOUTON_OPERATION}
        >
          {icone && !petit && (
            <span className="material-symbols-outlined text-[18px]">
              {icone}
            </span>
          )}
          {t(bouton ?? titre)}
        </button>
      )}
    >
      <ChampsOperation
        champs={champs}
        prefixe={`${op}-${Object.values(caches).join("-")}`}
      />
      {children}
    </Operation>
  );
}

/** Personnes proposées dans un champ de choix. */
export const optionsPersonnes = (
  personnes: { id: string; nom: string }[],
  vide = "Choisir",
): Option[] => [
  { value: "", label: vide },
  ...personnes.map((p) => ({ value: p.id, label: p.nom })),
];
