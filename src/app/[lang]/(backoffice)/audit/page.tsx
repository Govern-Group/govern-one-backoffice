import type { Metadata } from "next";
import { PagePlateforme } from "@/features/commun/page-plateforme";
import { JournalApiVue } from "@/features/journal/vue-journal-api";
import { getJournalApi } from "@/lib/api/plateforme-reel";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Plateforme & journal d’audit") };
}

export default async function Page() {
  const t = await getT();
  return (
    <PagePlateforme
      section="Opérations & support"
      titre={t("Journal plateforme")}
      sous={t("Journal en ajout seul et vérification de son intégrité.")}
      charger={getJournalApi}
      rendu={(d) => <JournalApiVue donnees={d} />}
    />
  );
}
