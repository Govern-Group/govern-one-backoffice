# Maquettes Stitch — govern-one-backoffice

Chaque dossier `screens/<slug>/` contient `screen.png` (rendu) et `code.html` (export Stitch HTML + Tailwind).
Le système de design commun est décrit dans `DESIGN.md`.

| Maquette | Écran | Route | Fichier |
| --- | --- | --- | --- |
| `contenu-file-de-travail` | Contenu réglementaire — file de travail | `/contenu` | `src/app/(backoffice)/contenu/page.tsx` |
| `contenu-editeur-obligation` | Éditeur d'obligation | `/contenu/obligations/[obligationId]` | `src/app/(backoffice)/contenu/obligations/[obligationId]/page.tsx` |
| `contenu-publication-pack` | Publication d'une version de pack | `/contenu/packs/[packId]/publier` | `src/app/(backoffice)/contenu/packs/[packId]/publier/page.tsx` |
| `offres-catalogue` | Catalogue d'offres | `/offres` | `src/app/(backoffice)/offres/page.tsx` |
| `abonnements` | Abonnements | `/abonnements` | `src/app/(backoffice)/abonnements/page.tsx` |
| `partenaires` | Partenaires | `/partenaires` | `src/app/(backoffice)/partenaires/page.tsx` |
| `commissions` | Commissions | `/commissions` | `src/app/(backoffice)/commissions/page.tsx` |
| `support` | Console de support | `/support` | `src/app/(backoffice)/support/page.tsx` |
| `customer-success` | Customer Success | `/customer-success` | `src/app/(backoffice)/customer-success/page.tsx` |
