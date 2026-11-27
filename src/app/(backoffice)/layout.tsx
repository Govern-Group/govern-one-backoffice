import { BackofficeShell } from "@/components/layout/backoffice-shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <BackofficeShell>{children}</BackofficeShell>;
}
