import "server-only";
import { api } from "@/lib/server/backend";
import { type Brut, liste, objet } from "@/lib/api/brut";
import { type LectureModule, lireModule } from "@/lib/api/module";
import { getClientsConnus } from "@/lib/api/clients";

type Route = Parameters<typeof api>[0];
/** Lecture d’une liste qui, si elle échoue, n’empêche pas l’affichage du reste de l’écran. */
export const lireListe = (route: Route, opts: object = {}) => (api(route, opts as never) as Promise<unknown>).then(liste).catch(() => [] as Brut[]);
export const lireObjet = (route: Route, opts: object = {}) => (api(route, opts as never) as Promise<unknown>).then(objet).catch(() => null);
/** Première lecture : son erreur (droits, Édition) décide de l’état de l’écran. */
const principale = async (route: Route, opts: object = {}) => liste(await api(route, opts as never));
const principalObjet = async (route: Route, opts: object = {}) => objet(await api(route, opts as never));

export type Option = { value: string; label: string };
export const optionsClients = async (): Promise<Option[]> =>
  (await getClientsConnus().catch(() => [])).map((c) => ({ value: c.tenantId, label: c.nom === c.tenantId ? c.tenantId : `${c.nom} (${c.tenantId})` }));

/* Éditions & droits */
export type EditionsApi = { editions: Brut[]; capacites: Brut[]; jeux: Brut[] };
export const getEditionsApi = (): Promise<LectureModule<EditionsApi>> =>
  lireModule(async () => {
    const editions = await principale("GET /platform/editions");
    const [capacites, jeux] = await Promise.all([lireListe("GET /platform/capabilities"), lireListe("GET /platform/parameter-sets")]);
    return { editions, capacites, jeux };
  });

/* Comptes plateforme */
export type ComptesApi = { comptes: Brut[]; roles: Brut[] };
export const getComptesApi = (): Promise<LectureModule<ComptesApi>> => lireModule(async () => ({ comptes: await principale("GET /platform/accounts"), roles: await lireListe("GET /platform/roles") }));

/* Journal plateforme */
export type JournalApi = { entrees: Brut[] };
export const getJournalApi = (): Promise<LectureModule<JournalApi>> => lireModule(async () => ({ entrees: await principale("GET /platform/audit-logs", { query: { limit: 100 } }) }));

/* Support : accès exceptionnels et clés d’un client, sorties de clients */
export type SupportApi = { tenant: string; clients: Option[]; acces: Brut[]; cles: Brut[]; sorties: Brut[] };
export const getSupportApi = (tenant: string): Promise<LectureModule<SupportApi>> =>
  lireModule(async () => {
    const sorties = await principale("GET /platform/exits");
    const [clients, acces, cles] = await Promise.all([
      optionsClients(),
      tenant ? lireListe("GET /platform/tenants/{tenantId}/access-requests", { params: { tenantId: tenant } }) : Promise.resolve([]),
      tenant ? lireListe("GET /platform/tenants/{tenantId}/data-keys", { params: { tenantId: tenant } }) : Promise.resolve([]),
    ]);
    return { tenant, clients, acces, cles, sorties };
  });

/* Supervision IA (écritures seules côté API) */
export type IaApi = { clients: Option[] };
export const getIaApi = (): Promise<LectureModule<IaApi>> => lireModule(async () => ({ clients: await optionsClients() }));

/* Incidents */
export type IncidentsApi = { incidents: Brut[]; gels: Brut[]; fiches: Brut[]; clients: Option[] };
export const getIncidentsApi = (): Promise<LectureModule<IncidentsApi>> =>
  lireModule(async () => {
    const incidents = await principale("GET /platform/incidents");
    const [gels, fiches, clients] = await Promise.all([lireListe("GET /platform/incidents/frozen-logs"), lireListe("GET /platform/incidents/country-sheets"), optionsClients()]);
    return { incidents, gels, fiches, clients };
  });
export type IncidentApi = { id: string; incident: Brut; obligations: unknown; clients: Option[]; comptes: Brut[] };
export const getIncidentApi = (id: string): Promise<LectureModule<IncidentApi>> =>
  lireModule(async () => {
    const incident = await principalObjet("GET /platform/incidents/{id}", { params: { id } });
    const [obligations, clients, comptes] = await Promise.all([
      (api("GET /platform/incidents/{id}/obligations", { params: { id } } as never) as Promise<unknown>).catch(() => null),
      optionsClients(),
      lireListe("GET /platform/accounts"),
    ]);
    return { id, incident, obligations, clients, comptes };
  });

/* Exploitation */
export type ExploitationApi = { couverture: Brut | null; astreinte: Brut[]; alertes: Brut[]; comptes: Brut[] };
export const getExploitationApi = (): Promise<LectureModule<ExploitationApi>> =>
  lireModule(async () => {
    const alertes = await principale("GET /platform/operations/alerts");
    const [couverture, astreinte, comptes] = await Promise.all([lireObjet("GET /platform/operations/coverage"), lireListe("GET /platform/operations/oncall"), lireListe("GET /platform/accounts")]);
    return { couverture, astreinte, alertes, comptes };
  });

/* Sous-traitants */
export type SousTraitantsApi = { registre: Brut[]; controle: Brut | null };
export const getSousTraitantsApi = (): Promise<LectureModule<SousTraitantsApi>> =>
  lireModule(async () => ({ registre: await principale("GET /platform/subprocessors"), controle: await lireObjet("GET /platform/subprocessors/deploy-check") }));

/* Trust Center */
export type TrustApi = { affirmations: Brut[]; demandes: Brut[] };
export const getTrustApi = (): Promise<LectureModule<TrustApi>> =>
  lireModule(async () => ({ affirmations: await principale("GET /platform/trust/claims"), demandes: await lireListe("GET /platform/trust/requests") }));

/* Pays */
export type PaysApi = { pays: Brut[] };
export const getPaysApi = (): Promise<LectureModule<PaysApi>> => lireModule(async () => ({ pays: await principale("GET /platform/countries") }));
