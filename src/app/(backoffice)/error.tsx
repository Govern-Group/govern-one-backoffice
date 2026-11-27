"use client";

import { Button, EmptyState } from "@/components/ui";

/** Erreur d'un écran du back-office (API indisponible, rôle plateforme manquant…). */
export default function Erreur({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className="p-space-xl">
      <EmptyState
        icon="cloud_off"
        title="Cet écran n’a pas pu être chargé"
        description={
          process.env.NODE_ENV === "development" ? error.message : "Le service est momentanément indisponible, ou votre rôle plateforme ne donne pas accès à ces données."
        }
        action={
          <Button icon="refresh" onClick={() => retry()}>
            Réessayer
          </Button>
        }
      />
    </div>
  );
}
