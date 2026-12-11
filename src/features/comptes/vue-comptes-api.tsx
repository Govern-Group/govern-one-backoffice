"use client";

import { Badge } from "@/components/ui";
import { dateHeure, texte } from "@/lib/api/brut";
import type { ComptesApi } from "@/lib/api/plateforme-reel";
import { Carte, Statut, Indicateurs } from "@/features/commun/blocs-module";
import { type ChampOp, Op } from "@/features/commun/operation-champs";
import { TableauBrut } from "@/features/commun/tableau-brut";
import { operationComptes as action } from "./actions-comptes";
import { useT } from "@/i18n/client";

const ROLES_PLATEFORME: [string, string][] = [
  ["platform-admin", "Administration plateforme"],
  ["platform-security", "Sécurité (RSSI)"],
  ["platform-cto", "Direction technique (CTO)"],
  ["platform-content", "Contenu réglementaire"],
  ["platform-support", "Support"],
];
const libelleRole = (r: string) =>
  ROLES_PLATEFORME.find(([k]) => k === r)?.[1] ?? r;
const casesRoles = (actuels: string[] = []): ChampOp[] =>
  ROLES_PLATEFORME.map(([k, l]) => ({
    nom: `role-${k}`,
    label: l,
    type: "case",
    defaut: String(actuels.includes(k)),
  }));

export function ComptesApiVue({ donnees }: { donnees: ComptesApi }) {
  const t = useT();
  return (
    <>
      <Indicateurs
        items={[
          {
            libelle: t("Comptes"),
            valeur: donnees.comptes.length,
            icone: "badge",
          },
          {
            libelle: t("Rôles"),
            valeur: donnees.roles.length,
            icone: "admin_panel_settings",
          },
        ]}
      />
      <Carte
        titre={t("Comptes plateforme")}
        sous={t(
          "Comptes nominatifs de l’équipe Govern One ; l’invité active son compte et son MFA depuis le lien reçu.",
        )}
        actions={
          <Op
            op="compte-creer"
            titre="Créer un compte plateforme"
            bouton="Nouveau compte"
            icone="person_add"
            action={action}
            champs={[
              {
                nom: "email",
                label: "Adresse e-mail professionnelle",
                requis: true,
              },
              ...casesRoles(),
            ]}
          />
        }
      >
        <TableauBrut
          vide={t("Aucun compte plateforme.")}
          lignes={donnees.comptes}
          colonnes={[
            [
              t("Compte"),
              (c) => (
                <span className="font-semibold">
                  {texte(c.email) || texte(c.name)}
                </span>
              ),
            ],
            [
              t("Rôles"),
              (c) =>
                Array.isArray(c.roles) ? (
                  <div className="flex flex-wrap gap-space-xs">
                    {(c.roles as string[]).map((r) => (
                      <Badge key={r} tone="muted">
                        {libelleRole(r)}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  "–"
                ),
            ],
            [t("Statut"), (c) => <Statut v={texte(c.status)} />],
            [
              "MFA",
              (c) =>
                c.mfaEnabled === true || c.mfa === true ? t("Activé") : "–",
            ],
            [t("Dernière connexion"), (c) => dateHeure(c.lastLoginAt)],
            [
              "",
              (c) => {
                const id = texte(c.id ?? c._id);
                const actuels = Array.isArray(c.roles)
                  ? (c.roles as string[])
                  : [];
                const verrouille = texte(c.status) === "locked";
                return (
                  <div className="flex flex-wrap justify-end gap-space-xs">
                    <Op
                      op="compte-roles"
                      titre="Modifier les rôles"
                      bouton="Rôles"
                      petit
                      action={action}
                      caches={{ id }}
                      champs={casesRoles(actuels)}
                    />
                    <Op
                      op="compte-statut"
                      titre={
                        verrouille
                          ? "Réactiver le compte"
                          : "Verrouiller le compte"
                      }
                      bouton={verrouille ? "Réactiver" : "Verrouiller"}
                      petit
                      description={
                        verrouille
                          ? undefined
                          : "Ses sessions sont fermées aussitôt."
                      }
                      action={action}
                      caches={{ id, status: verrouille ? "active" : "locked" }}
                      envoi={verrouille ? "Réactiver" : "Verrouiller"}
                    />
                    {/pending|invited/.test(texte(c.status)) && (
                      <Op
                        op="compte-inviter"
                        titre="Renvoyer l’invitation"
                        bouton="Réinviter"
                        petit
                        action={action}
                        caches={{ id }}
                        envoi="Renvoyer"
                      />
                    )}
                  </div>
                );
              },
            ],
          ]}
        />
      </Carte>
    </>
  );
}
