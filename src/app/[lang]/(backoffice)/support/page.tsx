import type { Metadata } from "next";
import { PagePlateforme } from "@/features/commun/page-plateforme";
import { SupportApiVue } from "@/features/support/vue-support-api";
import { getSupportApi } from "@/lib/api/plateforme-reel";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Console de support") };
}

export default async function Page({ searchParams }: PageProps<"/[lang]/support">) {
  const tr = await getT();
  return (
    <PagePlateforme
      section="Opérations & support"
      titre={tr("Console de support")}
      sous={tr("Accès exceptionnels approuvés par le client, clés de données et sorties de clients.")}
      charger={async () => {
        const t = (await searchParams).tenant;
        return getSupportApi(typeof t === "string" ? t : "");
      }}
      rendu={(d) => <SupportApiVue donnees={d} />}
    />
  );
}
