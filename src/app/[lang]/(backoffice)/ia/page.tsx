import type { Metadata } from "next";
import { PagePlateforme } from "@/features/commun/page-plateforme";
import { IaApiVue } from "@/features/ia/vue-ia-api";
import { getIaApi } from "@/lib/api/plateforme-reel";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Supervision IA") };
}

export default async function Page() {
  const t = await getT();
  return (
    <PagePlateforme
      section="Opérations & support"
      titre={t("Supervision IA")}
      sous={t("Coupe-circuit, politique d’usage des données et entraînement.")}
      charger={getIaApi}
      rendu={(d) => <IaApiVue donnees={d} />}
    />
  );
}
