import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
import { SCRIPT_BARRE } from "@/components/layout/navigation";
// Polices et icônes auto-hébergées (aucun appel à Google Fonts)
import "@fontsource-variable/inter";
import "material-symbols/outlined.css";
import "../globals.css";
import { FournisseurLangue } from "@/i18n/client";
import { estLangue, LANGUES } from "@/i18n/langues";
import { getLangue, getT } from "@/i18n/serveur";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: { default: "Govern One · Back-office", template: "%s · Govern One · Back-office" },
    description: t("Back-office interne Govern One"),
    robots: { index: false, follow: false },
  };
}

/** Une version par langue ; le proxy choisit, sans changer l’adresse, celle de l’utilisateur. */
export async function generateStaticParams() {
  return LANGUES.map((lang) => ({ lang }));
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  if (!estLangue((await params).lang)) notFound();
  const langue = await getLangue();
  return (
    // data-repliee (barre latérale repliée) est posé avant hydratation par SCRIPT_BARRE.
    <html lang={langue} className="h-full" suppressHydrationWarning>
      <head>
        <Script id="barre-laterale" strategy="beforeInteractive">
          {SCRIPT_BARRE}
        </Script>
      </head>
      <body className="min-h-full bg-background font-sans text-body-md text-on-surface">
        <FournisseurLangue langue={langue}>{children}</FournisseurLangue>
      </body>
    </html>
  );
}
