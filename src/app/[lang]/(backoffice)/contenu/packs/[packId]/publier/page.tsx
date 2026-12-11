import type { Metadata } from "next";
import { PagePlateforme } from "@/features/commun/page-plateforme";
import { PublicationPackApi } from "@/features/contenu/vue-contenu-api";
import { getPackApi } from "@/lib/api/contenu-reel";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Publication d'une version de pack") };
}

export default async function Page({ params }: PageProps<"/[lang]/contenu/packs/[packId]/publier">) {
  const t = await getT();
  return (
    <PagePlateforme
      section="Contenu réglementaire"
      titre={t("Pack")}
      sous={t("Composition, contrôles QA, publication et vérification d’intégrité.")}
      onglets={[{ href: "/contenu", libelle: "← File de travail" }]}
      charger={async () => getPackApi(decodeURIComponent((await params).packId))}
      rendu={(d) => <PublicationPackApi donnees={d} />}
    />
  );
}
