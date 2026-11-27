import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Contenu réglementaire — file de travail" };

export default function Page() {
  return <EcranAImplementer titre="Contenu réglementaire — file de travail" maquette="design/screens/contenu-file-de-travail" />;
}
