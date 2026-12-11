"use client";

import { useActionState } from "react";
import { Button, Card, CardHeader, Field, Input, Select } from "@/components/ui";
import type { Edition } from "@/lib/api/clients";
import { creerClient, type EtatCreation } from "./actions";
import { useT } from "@/i18n/client";

const FUSEAUX = [
  "Africa/Porto-Novo",
  "Africa/Abidjan",
  "Africa/Dakar",
  "Africa/Lome",
  "Africa/Ouagadougou",
  "Africa/Bamako",
  "Africa/Niamey",
  "Africa/Douala",
  "Africa/Libreville",
  "Africa/Kinshasa",
  "Africa/Casablanca",
  "Europe/Paris",
];

/** Création d'un client : organisation, localisation de l'entité racine, premier Admin organisation. */
export function FormulaireCreation({ editions }: { editions: Edition[] }) {
  const t = useT();
  const [etat, agir, enCours] = useActionState<EtatCreation, FormData>(creerClient, {});

  if (etat.cree) {
    const c = etat.cree;
    return (
      <Card>
        <CardHeader title={t("Client créé")} icon="check_circle" subtitle={t("Base dédiée, rôles par défaut et entité racine provisionnés.")} />
        <dl className="mt-space-lg grid grid-cols-[auto_1fr] gap-x-space-lg gap-y-space-sm text-body-sm">
          <dt className="text-on-surface-variant">{t("Organisation")}</dt>
          <dd className="font-semibold text-on-surface">{c.nom}</dd>
          <dt className="text-on-surface-variant">{t("Identifiant client")}</dt>
          <dd className="tabular font-mono text-on-surface">{c.tenantId}</dd>
          <dt className="text-on-surface-variant">{t("Édition")}</dt>
          <dd>{c.edition}</dd>
          <dt className="text-on-surface-variant">{t("Statut")}</dt>
          <dd>{c.statut}</dd>
          <dt className="text-on-surface-variant">{t("Premier administrateur")}</dt>
          <dd>{c.adminEmail}</dd>
        </dl>
        {c.identiteExistante && (
          <p className="mt-space-md rounded-lg bg-warning-tint p-space-sm text-body-sm text-warning">{t("Cet e-mail avait déjà une identité Govern One : son mot de passe actuel est conservé.")}</p>
        )}
        <p className="mt-space-md text-body-sm text-on-surface-variant">
          {t("L’administrateur se connecte à l’application cliente avec cet e-mail ; l’identifiant client sert à choisir l’organisation s’il en a plusieurs.")}
        </p>
        <Button className="mt-space-lg" variant="secondary" icon="add" onClick={() => window.location.reload()}>
          {t("Créer un autre client")}
        </Button>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader title={t("Nouveau client")} icon="domain_add" subtitle={t("Provisionnement complet ; tout est annulé en cas d’échec.")} />
      <form action={agir} className="mt-space-lg flex flex-col gap-space-md">
        <Field label={t("Nom de l’organisation")} required htmlFor="companyName">
          <Input id="companyName" name="companyName" required minLength={2} maxLength={200} placeholder={t("Alpha Bank")} />
        </Field>
        <div className="grid grid-cols-2 gap-space-md">
          <Field label={t("Édition")} htmlFor="edition" hint={editions.length ? undefined : t("Défaut : essential")}>
            <Select
              id="edition"
              name="edition"
              defaultValue={editions.find((e) => e.key === "essential")?.key ?? editions[0]?.key ?? ""}
              options={
                editions.length
                  ? editions.filter((e) => e.active).map((e) => ({ value: e.key, label: e.hypothesis ? t("{name} (hypothèse)", { name: e.name }) : e.name }))
                  : [{ value: "", label: t("Essential (défaut)") }]
              }
            />
          </Field>
          <Field label={t("Langue par défaut")} htmlFor="defaultLanguage">
            <Select
              id="defaultLanguage"
              name="defaultLanguage"
              defaultValue="fr"
              options={[
                { value: "fr", label: t("Français") },
                { value: "en", label: t("Anglais") },
              ]}
            />
          </Field>
        </div>
        <div className="grid grid-cols-3 gap-space-md">
          <Field label={t("Pays (ISO)")} required htmlFor="jurisdiction">
            <Input id="jurisdiction" name="jurisdiction" required pattern="[A-Za-z]{2}" maxLength={2} placeholder="BJ" className="w-full uppercase" />
          </Field>
          <Field label={t("Devise")} htmlFor="currency">
            <Input id="currency" name="currency" pattern="[A-Za-z]{3}" maxLength={3} placeholder="XOF" className="w-full uppercase" />
          </Field>
          <Field label={t("Fuseau")} required htmlFor="timezone">
            <Select id="timezone" name="timezone" defaultValue="Africa/Porto-Novo" options={FUSEAUX} />
          </Field>
        </div>
        <fieldset className="mt-space-sm flex flex-col gap-space-md border-t border-surface-variant pt-space-md">
          <legend className="pr-space-sm text-label-md font-semibold text-on-surface">{t("Premier administrateur")}</legend>
          <Field label={t("Nom complet")} required htmlFor="adminName">
            <Input id="adminName" name="adminName" required minLength={2} autoComplete="off" />
          </Field>
          <Field label={t("E-mail")} required htmlFor="adminEmail">
            <Input id="adminEmail" name="adminEmail" type="email" required autoComplete="off" />
          </Field>
          <Field label={t("Mot de passe initial")} required htmlFor="adminPassword" hint={t("12 caractères au moins. Conservé si l’e-mail a déjà un compte Govern One.")}>
            <Input id="adminPassword" name="adminPassword" type="password" required minLength={12} autoComplete="new-password" />
          </Field>
        </fieldset>
        {etat.erreur && (
          <p role="alert" className="rounded-lg bg-error-container p-space-sm text-body-sm text-on-error-container">
            {etat.erreur}
          </p>
        )}
        <Button type="submit" icon="rocket_launch" disabled={enCours}>
          {enCours ? t("Provisionnement…") : t("Créer le client")}
        </Button>
      </form>
    </Card>
  );
}
