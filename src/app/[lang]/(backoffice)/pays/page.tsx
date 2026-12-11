import type { Metadata } from "next";
import { PagePlateforme } from "@/features/commun/page-plateforme";
import { PaysApiVue } from "@/features/pays/vue-pays-api";
import { getPaysApi } from "@/lib/api/plateforme-reel";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Pays") };
}

export default async function Page() {
  const t = await getT();
  return (
    <PagePlateforme
      section="Exploitation & sécurité"
      titre={t("Pays")}
      sous={t("Avis des conseils locaux, conditions et activation des pays.")}
      charger={getPaysApi}
      rendu={(d) => <PaysApiVue donnees={d} />}
    />
  );
}
