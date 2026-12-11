import type { Metadata } from "next";
import { PagePlateforme } from "@/features/commun/page-plateforme";
import { FileContenuApi } from "@/features/contenu/vue-contenu-api";
import { getContenuApi } from "@/lib/api/contenu-reel";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Contenu réglementaire · file de travail") };
}

export default async function Page() {
  const t = await getT();
  return (
    <PagePlateforme
      section="Contenu réglementaire"
      titre={t("File de travail")}
      sous={t("Textes sources, obligations, revue experte et packs publiés aux clients.")}
      charger={getContenuApi}
      rendu={(d) => <FileContenuApi donnees={d} />}
    />
  );
}
