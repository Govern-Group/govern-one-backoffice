import type { ChampOp, Option } from "@/features/commun/operation-champs";
import { type Brut, premier, texte } from "@/lib/api/brut";

export const JURIDICTIONS: Option[] = ["CI", "SN", "CM", "BJ", "TG", "BF", "ML", "NE", "GA", "OHADA", "UEMOA", "CEMAC", "CIMA", "INTL", "UNIVERSAL"].map((c) => ({ value: c, label: c }));
export const ORDRES: Option[] = [
  { value: "national", label: "National" },
  { value: "regional", label: "Régional" },
  { value: "international", label: "International" },
  { value: "universal", label: "Universel" },
];
export const NIVEAUX_TEXTE: Option[] = [
  ["constitution", "Constitution"],
  ["treaty", "Traité"],
  ["law", "Loi"],
  ["ordinance", "Ordonnance"],
  ["decree", "Décret"],
  ["order", "Arrêté"],
  ["regulation", "Règlement"],
  ["circular", "Circulaire"],
  ["instruction", "Instruction"],
  ["standard", "Norme"],
  ["guidance", "Lignes directrices"],
].map(([value, label]) => ({ value, label }));
export const LANGUES: Option[] = [
  { value: "fr", label: "Français" },
  { value: "en", label: "Anglais" },
  { value: "pt", label: "Portugais" },
  { value: "es", label: "Espagnol" },
  { value: "ar", label: "Arabe" },
];
export const FREQUENCES: Option[] = [
  ["continuous", "Permanente"],
  ["event", "À l’événement"],
  ["once", "Unique"],
  ["monthly", "Mensuelle"],
  ["quarterly", "Trimestrielle"],
  ["semiannual", "Semestrielle"],
  ["annual", "Annuelle"],
].map(([value, label]) => ({ value, label }));
export const CRITICITES: Option[] = [
  { value: "low", label: "Faible" },
  { value: "medium", label: "Moyenne" },
  { value: "high", label: "Élevée" },
  { value: "critical", label: "Critique" },
];
export const TYPES_OBLIGATION: Option[] = [
  ["do", "Faire"],
  ["dont", "Ne pas faire"],
  ["declare", "Déclarer"],
  ["keep", "Conserver"],
  ["publish", "Publier"],
  ["designate", "Désigner"],
  ["train", "Former"],
  ["assess", "Évaluer"],
].map(([value, label]) => ({ value, label }));
export const lib = (o: Option[], v: string) => o.find((x) => x.value === v)?.label ?? v;

const joindre = (v: unknown) => (Array.isArray(v) ? v.map((x) => (typeof x === "string" ? x : texte(premier(x as Brut, "key", "title")))).join(", ") : "");

/** Champs du contenu d’une obligation (création, brouillon, nouvelle version), préremplis depuis une version. */
export function champsObligation(o: Brut): ChampOp[] {
  return [
    { nom: "title", label: "Intitulé", requis: true, defaut: texte(o.title) },
    { nom: "statement", label: "Énoncé", type: "zone", requis: true, defaut: texte(o.statement) },
    { nom: "article", label: "Article", defaut: texte(o.article) },
    { nom: "actor", label: "Acteur visé", defaut: texte(o.actor) },
    { nom: "type", label: "Type", type: "choix", options: TYPES_OBLIGATION, defaut: texte(o.type) },
    { nom: "frequency", label: "Fréquence", type: "choix", options: FREQUENCES, defaut: texte(o.frequency) },
    { nom: "criticality", label: "Criticité", type: "choix", options: CRITICITES, defaut: texte(o.criticality) || "medium" },
    {
      nom: "controls",
      label: "Contrôles attendus",
      type: "zone",
      aide: "Un par ligne : « clé : intitulé ».",
      defaut: Array.isArray(o.controls) ? (o.controls as Brut[]).map((c) => `${texte(c.key)} : ${texte(c.title)}`).join("\n") : "",
    },
    { nom: "evidence", label: "Preuves attendues", aide: "Séparées par des virgules.", defaut: joindre(o.evidence) },
    { nom: "risks", label: "Risques liés", aide: "Séparés par des virgules.", defaut: joindre(o.risks) },
    { nom: "indicators", label: "Indicateurs", aide: "Séparés par des virgules.", defaut: joindre(o.indicators) },
    { nom: "expectsPolicy", label: "Une politique interne est attendue", type: "case", defaut: String(o.expectsPolicy === true) },
  ];
}
