import "server-only";
import { api } from "@/lib/server/backend";
import { type Brut, liste, objet } from "@/lib/api/brut";
import { type LectureModule, lireModule } from "@/lib/api/module";

const lireListe = (route: Parameters<typeof api>[0], opts: object = {}) => (api(route, opts as never) as Promise<unknown>).then(liste).catch(() => [] as Brut[]);

export type ContenuApi = { obligations: Brut[]; aReexaminer: Brut[]; sources: Brut[]; packs: Brut[]; experts: Brut[] };

/** File de travail du contenu réglementaire : obligations (dont celles à réexaminer), textes, packs, experts. */
export async function getContenuApi(): Promise<LectureModule<ContenuApi>> {
  return lireModule(async () => {
    const obligations = liste(await api("GET /platform/regulatory/obligations", {} as never));
    const [aReexaminer, sources, packs, experts] = await Promise.all([
      lireListe("GET /platform/regulatory/obligations", { query: { flagged: true } }),
      lireListe("GET /platform/regulatory/sources"),
      lireListe("GET /platform/regulatory/packs"),
      lireListe("GET /platform/regulatory/experts"),
    ]);
    // Signalées par l’API (`reviewFlag`) ou par le filtre `flagged`, sans doublon.
    const signalees = [...aReexaminer, ...obligations.filter((o) => o.reviewFlag)].filter((o, i, l) => l.findIndex((x) => x.key === o.key) === i);
    return { obligations, aReexaminer: signalees, sources, packs, experts };
  });
}

export type ObligationApi = { cle: string; obligation: Brut; sources: Brut[] };
export async function getObligationApi(key: string): Promise<LectureModule<ObligationApi>> {
  return lireModule(async () => {
    const obligation = objet(await api("GET /platform/regulatory/obligations/{key}", { params: { key } } as never));
    return { cle: key, obligation, sources: await lireListe("GET /platform/regulatory/sources") };
  });
}

export type PackApi = { cle: string; pack: Brut; qa: unknown; obligations: Brut[] };
export async function getPackApi(key: string): Promise<LectureModule<PackApi>> {
  return lireModule(async () => {
    const pack = objet(await api("GET /platform/regulatory/packs/{key}", { params: { key } } as never));
    const [qa, obligations] = await Promise.all([
      (api("GET /platform/regulatory/packs/{key}/qa", { params: { key } } as never) as Promise<unknown>).catch(() => null),
      lireListe("GET /platform/regulatory/obligations"),
    ]);
    return { cle: key, pack, qa, obligations };
  });
}
