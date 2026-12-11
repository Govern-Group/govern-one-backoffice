import type { ReactNode } from "react";
import { modeApi } from "@/lib/server/backend";
import type { LectureModule } from "@/lib/api/module";
import { CorpsModule, ModuleApi } from "./module-api";
import { EnTeteModule, Vide } from "./blocs-module";
import { getT } from "@/i18n/serveur";

/** Page Plateforme : bandeau (section, titre, onglets), puis le module lu dans l’API. */
export async function PagePlateforme<T>({
  section,
  titre,
  sous,
  onglets,
  actif,
  charger,
  rendu,
}: {
  section: string;
  titre: string;
  sous: string;
  onglets?: { href: string; libelle: string }[];
  actif?: string;
  charger: () => Promise<LectureModule<T>>;
  rendu: (d: T) => ReactNode;
}) {
  const t = await getT();
  return (
    <div className="flex flex-col">
      {modeApi() ? (
        <ModuleApi
          module={titre}
          section={section}
          titre={titre}
          sous={sous}
          onglets={onglets}
          actif={actif}
          charger={charger}
          rendu={rendu}
        />
      ) : (
        <>
          <EnTeteModule section={section} titre={titre} sous={sous} />
          <CorpsModule>
            <Vide>
              {t(
                "Cet écran est disponible une fois le back-office relié à l’API Govern One (variable API_URL).",
              )}
            </Vide>
          </CorpsModule>
        </>
      )}
    </div>
  );
}
