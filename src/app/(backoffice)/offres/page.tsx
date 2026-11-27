import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Catalogue d'offres" };

export default function Page() {
  return <EcranAImplementer titre="Catalogue d'offres" maquette="design/screens/offres-catalogue" />;
}
