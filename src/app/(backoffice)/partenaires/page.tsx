import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Partenaires" };

export default function Page() {
  return <EcranAImplementer titre="Partenaires" maquette="design/screens/partenaires" />;
}
