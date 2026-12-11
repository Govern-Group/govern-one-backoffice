/** Barre latérale du back-office : uniquement les écrans livrés. */
export type LienNavigation = { label: string; icone: string; href: string };
export type SectionNavigation = { titre: string; liens: LienNavigation[] };

export const NAVIGATION: SectionNavigation[] = [
  {
    titre: "Contenu réglementaire",
    liens: [
      { label: "File de travail", icone: "assignment_late", href: "/contenu" },
    ],
  },
  {
    titre: "Clients & offres",
    liens: [
      { label: "Tenants & Déploiements", icone: "apartment", href: "/clients" },
      { label: "Éditions & droits", icone: "tune", href: "/editions" },
    ],
  },
  {
    titre: "Opérations & support",
    liens: [
      { label: "Support & Tickets", icone: "support_agent", href: "/support" },
      { label: "Supervision IA", icone: "smart_toy", href: "/ia" },
      { label: "Comptes plateforme", icone: "badge", href: "/comptes" },
      {
        label: "Plateforme & Audit logs",
        icone: "security_update_good",
        href: "/audit",
      },
    ],
  },
  {
    titre: "Exploitation & sécurité",
    liens: [
      { label: "Incidents", icone: "emergency", href: "/incidents" },
      { label: "Exploitation", icone: "monitor_heart", href: "/exploitation" },
      { label: "Sous-traitants", icone: "hub", href: "/sous-traitants" },
      { label: "Trust Center", icone: "verified_user", href: "/trust-center" },
      { label: "Pays", icone: "public", href: "/pays" },
    ],
  },
];
