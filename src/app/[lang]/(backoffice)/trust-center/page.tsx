import type { Metadata } from "next";
import { PagePlateforme } from "@/features/commun/page-plateforme";
import { TrustApiVue } from "@/features/trust-center/vue-trust-api";
import { getTrustApi } from "@/lib/api/plateforme-reel";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Trust Center") };
}

export default async function Page() {
  const t = await getT();
  return (
    <PagePlateforme
      section="Exploitation & sécurité"
      titre={t("Trust Center")}
      sous={t("Affirmations, versions publiées, documents et demandes d’accès.")}
      charger={getTrustApi}
      rendu={(d) => <TrustApiVue donnees={d} />}
    />
  );
}
