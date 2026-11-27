import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Éditeur d'obligation" };

export default function Page() {
  return <EcranAImplementer titre="Éditeur d'obligation" maquette="design/screens/contenu-editeur-obligation" />;
}
