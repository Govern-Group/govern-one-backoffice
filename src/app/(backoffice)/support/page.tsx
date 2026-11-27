import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Console de support" };

export default function Page() {
  return <EcranAImplementer titre="Console de support" maquette="design/screens/support" />;
}
