import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Abonnements" };

export default function Page() {
  return <EcranAImplementer titre="Abonnements" maquette="design/screens/abonnements" />;
}
