import type { Metadata } from "next";
import { PagePlateforme } from "@/features/commun/page-plateforme";
import { EditionsApiVue } from "@/features/editions/vue-editions-api";
import { getEditionsApi } from "@/lib/api/plateforme-reel";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Éditions & droits") };
}

export default async function Page() {
  const t = await getT();
  return (
    <PagePlateforme
      section="Clients & offres"
      titre={t("Éditions & droits")}
      sous={t("Éditions, catalogue des capacités et jeux de paramètres plateforme.")}
      charger={getEditionsApi}
      rendu={(d) => <EditionsApiVue donnees={d} />}
    />
  );
}
