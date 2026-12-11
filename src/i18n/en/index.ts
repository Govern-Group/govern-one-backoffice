import type { Dictionnaire } from "../langues";
import { COMMUN } from "./commun";
import { TEXTES } from "./textes";

/** Dictionnaire anglais du backoffice (texte français → traduction). */
export const EN: Dictionnaire = { ...TEXTES, ...COMMUN };
