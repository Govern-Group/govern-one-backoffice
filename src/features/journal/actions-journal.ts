"use server";

import { api } from "@/lib/server/backend";
import { lecture } from "@/lib/server/operations";

/** Vérification de la chaîne du journal plateforme (empreintes et points de contrôle signés). */
export async function verifierJournal() {
  return lecture(async () => (await api("GET /platform/audit-logs/verify")) as unknown);
}
