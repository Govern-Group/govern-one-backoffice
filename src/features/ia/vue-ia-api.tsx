"use client";

import type { IaApi } from "@/lib/api/plateforme-reel";
import { Carte } from "@/features/commun/blocs-module";
import { Op } from "@/features/commun/operation-champs";
import { operationIa as action } from "./actions-ia";
import { useT } from "@/i18n/client";

export function IaApiVue({ donnees }: { donnees: IaApi }) {
  const t = useT();
  const perimetres = [
    { value: "", label: t("Tous les clients (global)") },
    ...donnees.clients,
  ];
  return (
    <>
      <Carte
        titre={t("Coupe-circuit")}
        sous={t(
          "Global ou par client : aucune requête IA n’aboutit au-delà de 60 secondes après l’activation.",
        )}
      >
        <div className="flex flex-wrap gap-space-sm">
          <Op
            op="ia-coupe-circuit"
            titre={t("Activer le coupe-circuit")}
            bouton={t("Couper l’IA")}
            icone="power_settings_new"
            action={action}
            caches={{ active: "true" }}
            champs={[
              {
                nom: "tenantId",
                label: t("Périmètre"),
                type: "choix",
                options: perimetres,
              },
            ]}
            envoi={t("Couper")}
          />
          <Op
            op="ia-coupe-circuit"
            titre={t("Lever le coupe-circuit")}
            bouton={t("Rétablir l’IA")}
            icone="restart_alt"
            action={action}
            caches={{ active: "false" }}
            champs={[
              {
                nom: "tenantId",
                label: t("Périmètre"),
                type: "choix",
                options: perimetres,
              },
            ]}
            envoi={t("Rétablir")}
          />
        </div>
      </Carte>
      <Carte
        titre={t("Politique d’usage des données par l’IA")}
        sous={t("Chaque publication crée une nouvelle version.")}
      >
        <div>
          <Op
            op="ia-politique"
            titre={t("Publier une version de la politique")}
            bouton={t("Publier une version")}
            icone="policy"
            action={action}
            champs={[
              {
                nom: "text",
                label: t("Texte de la politique"),
                type: "zone",
                requis: true,
              },
            ]}
            envoi={t("Publier")}
          />
        </div>
      </Carte>
      <Carte
        titre={t("Entraînement sur les données d’un client")}
        sous={t(
          "Interdit par défaut ; levée seulement sur engagement signé du client, approuvé ici.",
        )}
      >
        <div>
          <Op
            op="ia-entrainement"
            titre={t("Approuver un engagement de levée")}
            bouton={t("Approuver un engagement")}
            icone="handshake"
            action={action}
            champs={[
              {
                nom: "tenantId",
                label: t("Client"),
                type: "choix",
                options: donnees.clients,
                requis: true,
              },
              {
                nom: "reference",
                label: t("Référence de l’engagement"),
                requis: true,
              },
              { nom: "version", label: t("Version"), requis: true },
            ]}
          />
        </div>
      </Carte>
    </>
  );
}
