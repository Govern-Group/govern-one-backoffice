import type { Metadata } from "next";
import { PagePlateforme } from "@/features/commun/page-plateforme";
import { IncidentsApiVue } from "@/features/incidents/vue-incidents-api";
import { getIncidentsApi } from "@/lib/api/plateforme-reel";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Incidents") };
}

export default async function Page() {
  const t = await getT();
  return (
    <PagePlateforme
      section="Exploitation & sécurité"
      titre={t("Incidents")}
      sous={t("Registre, page de statut, fiches pays de notification et indicateurs.")}
      charger={getIncidentsApi}
      rendu={(d) => <IncidentsApiVue donnees={d} />}
    />
  );
}
