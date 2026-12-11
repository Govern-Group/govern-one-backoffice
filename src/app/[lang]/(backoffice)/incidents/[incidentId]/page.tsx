import type { Metadata } from "next";
import { PagePlateforme } from "@/features/commun/page-plateforme";
import { IncidentApiVue } from "@/features/incidents/vue-incidents-api";
import { getIncidentApi } from "@/lib/api/plateforme-reel";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Incident") };
}

export default async function Page({ params }: PageProps<"/[lang]/incidents/[incidentId]">) {
  const t = await getT();
  return (
    <PagePlateforme
      section="Exploitation & sécurité"
      titre={t("Incident")}
      sous={t("Responsables, registre, impact client, notification, post-mortem et clôture.")}
      onglets={[{ href: "/incidents", libelle: "← Registre des incidents" }]}
      charger={async () => getIncidentApi(decodeURIComponent((await params).incidentId))}
      rendu={(d) => <IncidentApiVue donnees={d} />}
    />
  );
}
