import type { Metadata } from "next";
import { EcranAImplementer } from "@/components/layout/ecran-a-implementer";

export const metadata: Metadata = { title: "Customer Success" };

export default function Page() {
  return <EcranAImplementer titre="Customer Success" maquette="design/screens/customer-success" />;
}
