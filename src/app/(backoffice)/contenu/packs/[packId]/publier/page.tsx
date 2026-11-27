import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Publication d'une version de pack" };

export default function Page() {
  return <EcranAImplementer titre="Publication d'une version de pack" maquette="design/screens/contenu-publication-pack" />;
}
