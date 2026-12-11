"use client";

import { startTransition, useActionState, useState } from "react";
import { Button, Drawer, Field, Input, Select, Textarea } from "@/components/ui";
import type { Edition } from "@/lib/api/clients";
import { changerEditionClient, type ApercuEdition, type EtatEdition } from "./actions";
import { useT } from "@/i18n/client";

/** Libellés des rubriques d'impact connues ; une clé inconnue s'affiche telle quelle. */
const RUBRIQUES: Record<string, { libelle: string; icone: string }> = {
  modulesClosed: { libelle: "Modules fermés", icone: "block" },
  closedModules: { libelle: "Modules fermés", icone: "block" },
  modulesFermes: { libelle: "Modules fermés", icone: "block" },
  modulesOpened: { libelle: "Modules ouverts", icone: "add_circle" },
  openedModules: { libelle: "Modules ouverts", icone: "add_circle" },
  modulesOuverts: { libelle: "Modules ouverts", icone: "add_circle" },
  quotasExceeded: { libelle: "Quotas dépassés", icone: "warning" },
  exceededQuotas: { libelle: "Quotas dépassés", icone: "warning" },
  quotasDepasses: { libelle: "Quotas dépassés", icone: "warning" },
  customRoles: { libelle: "Rôles personnalisés", icone: "badge" },
  rolesPersonnalises: { libelle: "Rôles personnalisés", icone: "badge" },
};

function Apercu({ apercu }: { apercu: ApercuEdition }) {
  const t = useT();
  const sections = apercu.sections.filter((s) => s.elements.length > 0);
  return (
    <div className="flex flex-col gap-space-md rounded-xl border border-line bg-canvas p-space-md">
      {(apercu.avant || apercu.apres) && (
        <p className="flex items-center gap-space-sm text-label-md font-semibold text-on-surface">
          <span>{apercu.avant ?? "—"}</span>
          <span className="material-symbols-outlined text-icon-md text-on-surface-variant">arrow_forward</span>
          <span>{apercu.apres ?? "—"}</span>
        </p>
      )}
      {sections.length === 0 && <p className="text-body-sm text-on-surface-variant">{t("Aucun impact sur les modules, quotas ou rôles.")}</p>}
      {sections.map((s) => {
        const r = RUBRIQUES[s.cle];
        return (
          <div key={s.cle}>
            <p className="flex items-center gap-1.5 text-caption font-semibold tracking-wider text-on-surface-variant uppercase">
              {r && <span className="material-symbols-outlined text-icon-sm">{r.icone}</span>}
              {r ? t(r.libelle) : s.cle}
              <span className="tabular">· {s.elements.length}</span>
            </p>
            <ul className="mt-1 flex flex-wrap gap-1.5">
              {s.elements.map((e) => (
                <li key={e} className="rounded-full border border-line bg-surface-container-lowest px-2 py-0.5 text-caption text-on-surface">
                  {e}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      {apercu.notes.length > 0 && (
        <ul className="flex flex-col gap-1 border-t border-line pt-space-sm text-caption text-on-surface-variant">
          {apercu.notes.map((n) => (
            <li key={n} className="flex gap-1.5">
              <span className="material-symbols-outlined text-icon-xs">info</span>
              {n}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Changement d'Édition en deux temps : aperçu d'impact (dryRun, rien n'est modifié), puis application.
 * Sans `tenantId`, l'identifiant du client se saisit.
 */
export function FormulaireEdition({ tenantId, editionActuelle, editions }: { tenantId?: string; editionActuelle?: string | null; editions: Edition[] }) {
  const t = useT();
  const [etat, agir, enCours] = useActionState<EtatEdition, FormData>(changerEditionClient, {});
  const options = editions.filter((e) => e.active);
  const [choix, setChoix] = useState(() => options.find((e) => e.key !== editionActuelle)?.key ?? "");
  const [identifiant, setIdentifiant] = useState(tenantId ?? "");
  const [motif, setMotif] = useState("");
  // L'application n'est possible que pour l'Édition prévisualisée, sur le même client.
  const [cible, setCible] = useState("");
  const apercuValide = !!etat.apercu && etat.edition === choix && cible === `${identifiant}|${choix}`;
  const motifRequis = apercuValide && !!etat.motifRequis;
  const idChamp = tenantId ? `edition-${tenantId}` : "edition-manuelle";

  if (!options.length) return <p className="text-body-sm text-on-surface-variant">{t("Catalogue des Éditions indisponible.")}</p>;

  return (
    <form
      // Soumission manuelle : avec `action`, React réinitialise le formulaire après l'appel
      // et la liste afficherait une autre Édition que celle prévisualisée.
      onSubmit={(e) => {
        e.preventDefault();
        const bouton = (e.nativeEvent as SubmitEvent).submitter;
        const donnees = new FormData(e.currentTarget, bouton);
        if (bouton?.getAttribute("value") === "apercu") setCible(`${identifiant}|${choix}`);
        else if (!confirm(`Changer l’Édition de ${identifiant} vers « ${options.find((o) => o.key === choix)?.name ?? choix} » ? L’effet est immédiat.`)) return;
        startTransition(() => agir(donnees));
      }}
      className="flex flex-col gap-space-md"
    >
      {tenantId ? (
        <input type="hidden" name="tenantId" value={tenantId} />
      ) : (
        <Field label={t("Identifiant client")} htmlFor={`${idChamp}-tenant`}>
          <Input
            id={`${idChamp}-tenant`}
            name="tenantId"
            required
            value={identifiant}
            onChange={(e) => setIdentifiant(e.target.value.trim())}
            placeholder="k3m9x2p7q1za"
            className="w-full font-mono"
          />
        </Field>
      )}
      <Field label={t("Édition cible")} htmlFor={idChamp}>
        <Select
          id={idChamp}
          name="edition"
          value={choix}
          onChange={(e) => setChoix(e.target.value)}
          className="w-full"
          options={options.map((e) => ({ value: e.key, label: e.key === editionActuelle ? `${e.name} (actuelle)` : e.name }))}
        />
      </Field>
      {motifRequis && (
        <Field label={t("Motif du passage à une Édition inférieure")} htmlFor={`${idChamp}-motif`}>
          <Textarea
            id={`${idChamp}-motif`}
            name="reason"
            required
            minLength={20}
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            placeholder={t("20 caractères au moins, conservés au journal d’audit.")}
            className="w-full"
          />
          <span className="text-caption text-on-surface-variant tabular">{t("{n} / 20 caractères", { n: motif.trim().length })}</span>
        </Field>
      )}
      {apercuValide && etat.apercu && <Apercu apercu={etat.apercu} />}
      {motifRequis && (
        <p className="flex items-start gap-1.5 text-caption text-on-surface-variant">
          <span className="material-symbols-outlined text-icon-sm">info</span>
          {t("Aucune donnée n’est supprimée : un module fermé est conservé, un quota dépassé bloque seulement les ajouts.")}
        </p>
      )}
      <div className="flex flex-wrap gap-space-sm">
        <Button type="submit" name="intention" value="apercu" variant="secondary" icon="preview" disabled={enCours || !choix || !identifiant}>
          {t("Aperçu de l’impact")}
        </Button>
        <Button type="submit" name="intention" value="appliquer" icon="published_with_changes" disabled={enCours || !apercuValide || (motifRequis && motif.trim().length < 20)}>
          {t("Appliquer")}
        </Button>
      </div>
      {(etat.erreur || etat.ok) && (
        <p role="status" className={etat.erreur ? "text-body-sm text-error" : "text-body-sm text-secondary"}>
          {etat.erreur ?? etat.ok}
        </p>
      )}
    </form>
  );
}

/** Bouton par client connu : ouvre le panneau de changement d'Édition. */
export function BoutonEdition({ tenantId, nom, editionActuelle, editions }: { tenantId: string; nom: string; editionActuelle: string | null; editions: Edition[] }) {
  const t = useT();
  const [ouvert, setOuvert] = useState(false);
  return (
    <>
      <Button size="sm" variant="ghost" icon="workspace_premium" onClick={() => setOuvert(true)}>
        {t("Édition")}
      </Button>
      <Drawer open={ouvert} onClose={() => setOuvert(false)} width="max-w-md" title={t("Changer l’Édition")} description={`${nom} · ${tenantId}`}>
        {ouvert && <FormulaireEdition tenantId={tenantId} editionActuelle={editionActuelle} editions={editions} />}
      </Drawer>
    </>
  );
}
