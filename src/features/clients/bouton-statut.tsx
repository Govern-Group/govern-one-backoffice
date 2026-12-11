"use client";

import { useActionState } from "react";
import { Button, Field, Input } from "@/components/ui";
import { changerStatutClient, type EtatStatut } from "./actions";
import { useT } from "@/i18n/client";

/** Suspendre ou réactiver un client connu. */
export function BoutonStatut({ tenantId, suspendu }: { tenantId: string; suspendu: boolean }) {
  const t = useT();
  const [etat, agir, enCours] = useActionState<EtatStatut, FormData>(changerStatutClient, {});
  return (
    <form
      action={agir}
      onSubmit={(e) => {
        if (!suspendu && !confirm(`Suspendre ${tenantId} ? Toutes ses requêtes seront refusées et ses sessions révoquées.`)) e.preventDefault();
      }}
      className="flex flex-col items-end gap-1"
    >
      <input type="hidden" name="tenantId" value={tenantId} />
      <input type="hidden" name="status" value={suspendu ? "active" : "suspended"} />
      <Button type="submit" size="sm" variant={suspendu ? "secondary" : "ghost"} icon={suspendu ? "play_circle" : "pause_circle"} disabled={enCours}>
        {suspendu ? t("Réactiver") : t("Suspendre")}
      </Button>
      {etat.erreur && <span className="text-caption text-error">{etat.erreur}</span>}
    </form>
  );
}

/** Action directe par identifiant (clients absents du journal récent). */
export function StatutParIdentifiant() {
  const t = useT();
  const [etat, agir, enCours] = useActionState<EtatStatut, FormData>(changerStatutClient, {});
  return (
    <form action={agir} className="flex flex-wrap items-end gap-space-sm">
      <Field label={t("Identifiant client")} htmlFor="tenantIdManuel" className="min-w-56 flex-1">
        <Input id="tenantIdManuel" name="tenantId" required placeholder="k3m9x2p7q1za" className="w-full font-mono" />
      </Field>
      <Button type="submit" name="status" value="suspended" variant="secondary" icon="pause_circle" disabled={enCours}>
        {t("Suspendre")}
      </Button>
      <Button type="submit" name="status" value="active" variant="secondary" icon="play_circle" disabled={enCours}>
        {t("Réactiver")}
      </Button>
      {(etat.erreur || etat.ok) && (
        <p role="status" className={etat.erreur ? "w-full text-body-sm text-error" : "w-full text-body-sm text-secondary"}>
          {etat.erreur ?? etat.ok}
        </p>
      )}
    </form>
  );
}
