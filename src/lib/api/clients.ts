import "server-only";
import { api, modeApi } from "@/lib/server/backend";

export type StatutClient = "provisioning" | "active" | "suspended" | "failed";

/** Client (tenant) tel que le back-office peut le reconstituer. */
export type ClientConnu = {
  tenantId: string;
  nom: string;
  edition: string | null;
  statut: StatutClient | null;
  creeLe: string | null;
  majLe: string | null;
};

export type Edition = { key: string; name: string; modules: string[]; hypothesis: boolean; active: boolean; utilisateurs: number | null; entites: number | null };

type EntreeJournal = {
  seq: number;
  at: string;
  action: string;
  target?: { type?: string; id?: string; tenantId?: string } | null;
  before?: Record<string, unknown> | null;
  after?: Record<string, unknown> | null;
};

const texte = (v: unknown) => (typeof v === "string" && v ? v : null);

/**
 * L'API n'expose pas encore de liste des clients : on la reconstitue depuis le journal d'audit
 * plateforme (créations `organization.provision`, changements de statut). Lecture des 500 dernières entrées.
 */
export async function getClientsConnus(): Promise<ClientConnu[]> {
  if (!modeApi()) return [];
  const entrees: EntreeJournal[] = [];
  let avant: number | undefined;
  for (let page = 0; page < 5; page++) {
    const lot = (await api("GET /platform/audit-logs", { query: { limit: 100, beforeSeq: avant } })) as EntreeJournal[];
    entrees.push(...lot);
    if (lot.length < 100) break;
    avant = lot[lot.length - 1]!.seq;
  }

  const clients = new Map<string, ClientConnu>();
  for (const e of [...entrees].sort((a, b) => a.seq - b.seq)) {
    const a = e.after ?? {};
    const concerneClient = /tenant|organization|company/i.test(e.action) || e.target?.type === "tenant";
    if (!concerneClient) continue;
    // `organization.provision` : `target = { type: "organization", tenantId }`.
    const tenantId = texte(e.target?.tenantId) ?? texte(a.tenantId) ?? (e.target?.type === "tenant" ? texte(e.target?.id) : null);
    if (!tenantId) continue;
    const c = clients.get(tenantId) ?? { tenantId, nom: tenantId, edition: null, statut: null, creeLe: null, majLe: null };
    c.nom = texte(a.companyName) ?? texte(a.name) ?? c.nom;
    c.edition = texte(a.edition) ?? c.edition;
    c.statut = (texte(a.status) as StatutClient | null) ?? (/provision/i.test(e.action) ? "active" : c.statut);
    if (/provision|create/i.test(e.action)) c.creeLe ??= e.at;
    c.majLe = e.at;
    clients.set(tenantId, c);
  }
  return [...clients.values()].sort((x, y) => (y.majLe ?? "").localeCompare(x.majLe ?? ""));
}

export async function getEditions(): Promise<Edition[]> {
  if (!modeApi()) return [];
  const liste = await api("GET /platform/editions");
  return liste.map((e) => ({
    key: e.key,
    name: e.name,
    modules: e.modules,
    hypothesis: e.hypothesis,
    active: e.active,
    utilisateurs: e.quotas.users,
    entites: e.quotas.entities,
  }));
}
