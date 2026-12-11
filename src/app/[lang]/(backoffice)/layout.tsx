import { ToastProvider } from "@/components/ui";
import { BackofficeShell } from "@/components/layout/backoffice-shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <BackofficeShell>{children}</BackofficeShell>
    </ToastProvider>
  );
}
