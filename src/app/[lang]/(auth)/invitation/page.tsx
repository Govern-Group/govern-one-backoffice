import type { Metadata } from "next";
import { Suspense } from "react";
import { FormulaireConnexion } from "../connexion/formulaire";
import { getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("Activer votre compte") };
}

/** Lien d’invitation plateforme (72 heures) : `/invitation?token=…`. */
export default function Page({ searchParams }: PageProps<"/[lang]/invitation">) {
  return (
    <Suspense>
      <Contenu searchParams={searchParams} />
    </Suspense>
  );
}

async function Contenu({ searchParams }: { searchParams: PageProps<"/[lang]/invitation">["searchParams"] }) {
  const t = (await searchParams).token;
  return <FormulaireConnexion suite="/contenu" invitation={typeof t === "string" ? t : ""} />;
}
