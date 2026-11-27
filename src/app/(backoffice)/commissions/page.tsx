import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Commissions" };

export default function Page() {
  return <EcranAImplementer titre="Commissions" maquette="design/screens/commissions" />;
}
