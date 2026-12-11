import type { Metadata } from "next";
import { PagePlateforme } from "@/features/commun/page-plateforme";
import { SousTraitantsApiVue } from "@/features/sous-traitants/vue-sous-traitants-api";
import { getSousTraitantsApi } from "@/lib/api/plateforme-reel";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Sous-traitants") };
}

export default async function Page() {
  const t = await getT();
  return (
    <PagePlateforme
      section="Exploitation & sécurité"
      titre={t("Sous-traitants")}
      sous={t("Registre versionné, validations, activation et revue annuelle.")}
      charger={getSousTraitantsApi}
      rendu={(d) => <SousTraitantsApiVue donnees={d} />}
    />
  );
}
