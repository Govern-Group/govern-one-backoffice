"use client";

import { useState, useTransition } from "react";
import { Button, Modal } from "@/components/ui";
import { type Brut, dateHeure, liste, objet, texte } from "@/lib/api/brut";
import { Statut } from "@/features/commun/blocs-module";
import { Fiche } from "@/features/commun/tableau-brut";
import { lireVersionParametres } from "./actions-editions";
import { useT } from "@/i18n/client";

/** Bouton « Détail » d'une version de jeu de paramètres : charge la version (GET …/versions/{version}) dans une fenêtre. */
export function DetailVersion({ cle, version }: { cle: string; version: number }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  const [etat, setEtat] = useState<{ donnees?: Brut; erreur?: string }>({});
  const [enCours, demarrer] = useTransition();

  const ouvrir = () => {
    setOuvert(true);
    setEtat({});
    demarrer(async () => {
      const r = await lireVersionParametres(cle, version);
      setEtat({ donnees: r.donnees ? objet(r.donnees) : undefined, erreur: r.erreur });
    });
  };

  const v = etat.donnees;
  const approbations = v ? liste(v.approvals) : [];
  return (
    <>
      <Button size="sm" variant="ghost" icon="visibility" onClick={ouvrir}>
        {t("Détail")}
      </Button>
      <Modal open={ouvert} onClose={() => setOuvert(false)} title={t("Version {v1}", { v1: version })} description={cle}>
        {enCours && <div aria-busy="true" className="h-40 animate-pulse rounded-xl bg-surface-container" />}
        {etat.erreur && <p className="text-body-sm text-error">{etat.erreur}</p>}
        {v && !enCours && (
          <div className="flex flex-col gap-space-lg">
            <div className="flex flex-wrap items-center gap-space-sm">
              <Statut v={texte(v.status)} />
              <span className="text-caption text-on-surface-variant tabular">{t("Approbations {a} / {r}", { a: approbations.length, r: texte(v.requiredApprovals) })}</span>
            </div>
            <section className="flex flex-col gap-space-sm">
              <p className="text-caption font-semibold tracking-wider text-on-surface-variant uppercase">{t("Valeurs")}</p>
              <Fiche o={objet(v.values)} />
            </section>
            <section className="flex flex-col gap-space-sm">
              <p className="text-caption font-semibold tracking-wider text-on-surface-variant uppercase">{t("Traçabilité")}</p>
              <Fiche
                o={{
                  [t("Rédigée par")]: v.authorId,
                  [t("Modifiée par")]: v.editors,
                  [t("Créée le")]: v.createdAt,
                  [t("Mise à jour le")]: v.updatedAt,
                  [t("En vigueur à partir du")]: v.effectiveFrom,
                  [t("Approuvée le")]: v.approvedAt,
                  [t("Motif")]: v.reason,
                  ...(texte(v.rejectedBy) ? { [t("Refusée par")]: v.rejectedBy, [t("Motif du refus")]: v.rejectionReason } : {}),
                  [t("Empreinte SHA-256")]: v.valuesHash,
                }}
              />
            </section>
            {approbations.length > 0 && (
              <section className="flex flex-col gap-space-sm">
                <p className="text-caption font-semibold tracking-wider text-on-surface-variant uppercase">{t("Approbations")}</p>
                <ul className="flex flex-col gap-1 text-body-sm text-on-surface">
                  {approbations.map((a, i) => (
                    <li key={i} className="flex flex-wrap gap-x-space-sm">
                      <span className="font-semibold">{texte(a.by) || "—"}</span>
                      <span className="text-on-surface-variant tabular">{dateHeure(a.at)}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </Modal>
    </>
  );
}
