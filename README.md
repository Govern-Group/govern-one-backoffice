# govern-one-backoffice

Back-office interne Govern One — Govern One.

## Démarrer
```bash
npm install
npm run dev
```
Puis ouvrir http://localhost:3000.

## Statut
Initialisation : arborescence, routes et design tokens en place. Chaque page affiche
un écran provisoire qui pointe vers sa maquette Stitch. Aucune logique métier.

## Écrans
| Route | Écran | Maquette |
| --- | --- | --- |
| `/contenu` | Contenu réglementaire — file de travail | `design/screens/contenu-file-de-travail` |
| `/contenu/obligations/[obligationId]` | Éditeur d'obligation | `design/screens/contenu-editeur-obligation` |
| `/contenu/packs/[packId]/publier` | Publication d'une version de pack | `design/screens/contenu-publication-pack` |
| `/offres` | Catalogue d'offres | `design/screens/offres-catalogue` |
| `/abonnements` | Abonnements | `design/screens/abonnements` |
| `/partenaires` | Partenaires | `design/screens/partenaires` |
| `/commissions` | Commissions | `design/screens/commissions` |
| `/support` | Console de support | `design/screens/support` |
| `/customer-success` | Customer Success | `design/screens/customer-success` |

Les règles de développement sont dans `CLAUDE.md`.
