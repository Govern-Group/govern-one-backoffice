/** Barre latérale du back-office (maquette contenu-file-de-travail). `href` absent = écran pas encore livré. */
export type LienNavigation = { label: string; icone: string; href?: string };
export type SectionNavigation = { titre: string; liens: LienNavigation[] };

export const NAVIGATION: SectionNavigation[] = [
  {
    titre: "Contenu réglementaire",
    liens: [
      { label: "File de travail", icone: "assignment_late", href: "/contenu" },
      { label: "Textes sources", icone: "menu_book" },
      { label: "Obligations", icone: "fact_check" },
      { label: "Packs", icone: "inventory_2" },
      { label: "Publications", icone: "publish" },
      { label: "Revues & SLA", icone: "history_toggle_off" },
      { label: "KPI & Vélocité", icone: "speed" },
    ],
  },
  {
    titre: "Clients & offres",
    liens: [
      { label: "Tenants & Déploiements", icone: "apartment", href: "/clients" },
      { label: "Éditions & droits", icone: "tune" },
      { label: "Souscriptions & Plans", icone: "verified", href: "/abonnements" },
      { label: "Offres", icone: "sell", href: "/offres" },
    ],
  },
  {
    titre: "Écosystème",
    liens: [
      { label: "Partenaires", icone: "handshake", href: "/partenaires" },
      { label: "Commissions", icone: "payments", href: "/commissions" },
    ],
  },
  {
    titre: "Opérations & support",
    liens: [
      { label: "Support & Tickets", icone: "support_agent", href: "/support" },
      { label: "Customer Success", icone: "sentiment_satisfied", href: "/customer-success" },
      { label: "Supervision IA", icone: "smart_toy" },
      { label: "Comptes plateforme", icone: "badge" },
      { label: "Plateforme & Audit logs", icone: "security_update_good" },
    ],
  },
];
