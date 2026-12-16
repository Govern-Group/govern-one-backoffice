/** Barre latérale du back-office : uniquement les écrans livrés, en quatre groupes métier. */
export type LienNavigation = { label: string; icone: string; href: string };
export type SectionNavigation = { titre: string; liens: LienNavigation[] };

export const NAVIGATION: SectionNavigation[] = [
  {
    titre: "Catalogue",
    liens: [
      { label: "File de travail", icone: "assignment_late", href: "/contenu" },
      { label: "Éditions & droits", icone: "tune", href: "/editions" },
      { label: "Pays", icone: "public", href: "/pays" },
    ],
  },
  {
    titre: "Clients & support",
    liens: [
      { label: "Tenants & Déploiements", icone: "apartment", href: "/clients" },
      { label: "Support & Tickets", icone: "support_agent", href: "/support" },
      { label: "Supervision IA", icone: "smart_toy", href: "/ia" },
    ],
  },
  {
    titre: "Exploitation",
    liens: [
      { label: "Incidents", icone: "emergency", href: "/incidents" },
      { label: "Exploitation", icone: "monitor_heart", href: "/exploitation" },
      { label: "Sous-traitants", icone: "hub", href: "/sous-traitants" },
      { label: "Trust Center", icone: "verified_user", href: "/trust-center" },
    ],
  },
  {
    titre: "Sécurité",
    liens: [
      { label: "Comptes plateforme", icone: "badge", href: "/comptes" },
      { label: "Journal d’audit", icone: "manage_search", href: "/audit" },
    ],
  },
];

/** Écrans hors barre latérale, trouvables par la recherche (Ctrl K). */
export const AUTRES_ECRANS: SectionNavigation[] = [
  { titre: "Mon compte", liens: [{ label: "Mon profil", icone: "account_circle", href: "/profil" }] },
];

export type Environnement = "PROD" | "TEST" | "MOCK";

/** Clé localStorage qui mémorise la barre repliée d’une visite à l’autre. */
export const CLE_BARRE = "g1-barre";

/** Posé en tête de page : applique le repli mémorisé avant le premier affichage. */
export const SCRIPT_BARRE = `try{if(localStorage.getItem("${CLE_BARRE}")==="repliee")document.documentElement.setAttribute("data-repliee","")}catch(e){}`;
