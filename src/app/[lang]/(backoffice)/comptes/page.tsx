import type { Metadata } from "next";
import { PagePlateforme } from "@/features/commun/page-plateforme";
import { ComptesApiVue } from "@/features/comptes/vue-comptes-api";
import { getComptesApi } from "@/lib/api/plateforme-reel";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Comptes plateforme") };
}

export default async function Page() {
  const t = await getT();
  return (
    <PagePlateforme
      section="Opérations & support"
      titre={t("Comptes plateforme")}
      sous={t("Comptes nominatifs, rôles, verrouillage et invitations.")}
      charger={getComptesApi}
      rendu={(d) => <ComptesApiVue donnees={d} />}
    />
  );
}
