import type { Metadata } from "next";
import { PagePlateforme } from "@/features/commun/page-plateforme";
import { EditeurObligationApi } from "@/features/contenu/vue-contenu-api";
import { getObligationApi } from "@/lib/api/contenu-reel";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Éditeur d'obligation") };
}

export default async function Page({ params }: PageProps<"/[lang]/contenu/obligations/[obligationId]">) {
  const t = await getT();
  return (
    <PagePlateforme
      section="Contenu réglementaire"
      titre={t("Obligation")}
      sous={t("Brouillon, revue experte, approbation et versions.")}
      onglets={[{ href: "/contenu", libelle: "← File de travail" }]}
      charger={async () => getObligationApi(decodeURIComponent((await params).obligationId))}
      rendu={(d) => <EditeurObligationApi donnees={d} />}
    />
  );
}
