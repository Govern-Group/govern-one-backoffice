"use client";

import { Badge } from "@/components/ui";
import { type Brut, dateHeure, objet, texte } from "@/lib/api/brut";
import type { JournalApi } from "@/lib/api/plateforme-reel";
import { Calcul } from "@/features/commun/calcul";
import { Carte } from "@/features/commun/blocs-module";
import { Fiche, TableauBrut } from "@/features/commun/tableau-brut";
import { verifierJournal } from "./actions-journal";
import { useT } from "@/i18n/client";

const RAISONS: Record<string, string> = {
  chain: "chaînage des empreintes rompu",
  checkpoint: "point de contrôle incohérent",
  checkpoint_signature: "signature d’un point de contrôle invalide",
};

function Verification({ d }: { d: unknown }) {
  const tr = useT();
  const o = objet(d);
  if (o.valid === true)
    return (
      <p className="flex items-center gap-space-sm text-body-sm">
        <Badge tone="success">{tr("Intègre")}</Badge>{" "}
        {tr("{texte} entrée(s) vérifiée(s).", { texte: texte(o.count) })}
      </p>
    );
  return (
    <div className="flex flex-col gap-space-sm">
      <p className="flex items-center gap-space-sm text-body-sm">
        <Badge tone="danger">{tr("Rompu")}</Badge>{" "}
        {tr("à l’entrée n° {texte} :", { texte: texte(o.brokenAtSeq) })}{" "}
        {RAISONS[texte(o.reason)] ?? texte(o.reason)}.
      </p>
      {o.checkpoint ? <Fiche o={objet(o.checkpoint)} /> : null}
    </div>
  );
}

const TYPES_ACTEUR: Record<string, string> = {
  platform: "Plateforme",
  system: "Système",
  tenant: "Client",
};
const auteur = (o: Brut) => {
  const a = objet(o.actor);
  const qui = texte(a.email) || texte(a.sub) || texte(a.id) || texte(o.actorId);
  return [TYPES_ACTEUR[texte(a.type)] ?? texte(a.type), qui]
    .filter(Boolean)
    .join(" · ");
};

const cible = (o: Brut) => {
  const t = objet(o.target);
  return [texte(t.type), texte(t.id), texte(t.tenantId)]
    .filter(Boolean)
    .join(" · ");
};

export function JournalApiVue({
  donnees,
}: {
  donnees: { entrees: Brut[] } | JournalApi;
}) {
  const tr = useT();
  return (
    <>
      <Carte
        titre={tr("Intégrité du journal")}
        sous={tr(
          "Recalcule le chaînage des empreintes et contrôle les points de contrôle signés.",
        )}
      >
        <Calcul
          libelle={tr("Vérifier le journal plateforme")}
          lancer={() => verifierJournal()}
          rendu={(d) => <Verification d={d} />}
        />
      </Carte>
      <Carte
        titre={tr("Journal plateforme")}
        sous={tr("100 dernières entrées, en ajout seul.")}
      >
        <TableauBrut
          vide={tr("Journal vide.")}
          lignes={donnees.entrees}
          colonnes={[
            ["N°", (e) => <span className="tabular">{texte(e.seq)}</span>],
            [tr("Date"), (e) => dateHeure(e.at)],
            [
              tr("Action"),
              (e) => <code className="text-caption">{texte(e.action)}</code>,
            ],
            [tr("Auteur"), (e) => auteur(e)],
            [tr("Cible"), cible],
          ]}
        />
      </Carte>
    </>
  );
}
