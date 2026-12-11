import { type ReactNode, Suspense } from "react";
import type { LectureModule } from "@/lib/api/module";
import { EnTeteModule } from "./blocs-module";
import { ModuleIndisponible } from "./module-indisponible";

type Props<T> = {
  /** Nom du module, pour l’état « non inclus dans votre Édition » (ex. : « L’Audit interne »). */
  module: string;
  section?: string;
  titre: string;
  sous: string;
  onglets?: { href: string; libelle: string }[];
  actif?: string;
  charger: () => Promise<LectureModule<T>>;
  rendu: (donnees: T) => ReactNode;
};

async function Contenu<T>({
  module,
  charger,
  rendu,
}: Pick<Props<T>, "module" | "charger" | "rendu">) {
  const lecture = await charger();
  if (!lecture.ok)
    return (
      <ModuleIndisponible
        module={module}
        horsEdition={lecture.horsEdition}
        message={lecture.message}
      />
    );
  return <>{rendu(lecture.donnees)}</>;
}

/** Corps d’un écran : colonne de cartes espacées. */
export function CorpsModule({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-space-xl px-space-2xl py-space-xl">
      {children}
    </div>
  );
}

/** Écran réel d’un module : bandeau et onglets, puis données lues derrière Suspense (ou état hors Édition). */
export function ModuleApi<T>({
  module,
  section,
  titre,
  sous,
  onglets = [],
  actif = "",
  charger,
  rendu,
}: Props<T>) {
  return (
    <>
      <EnTeteModule
        section={section}
        titre={titre}
        sous={sous}
        onglets={onglets}
        actif={actif}
      />
      <CorpsModule>
        <Suspense
          fallback={
            <div aria-busy="true" className="flex flex-col gap-space-xl">
              <div className="h-40 animate-pulse rounded-full bg-surface-container" />
              <div className="h-72 animate-pulse rounded-full bg-surface-container" />
            </div>
          }
        >
          <Contenu module={module} charger={charger} rendu={rendu} />
        </Suspense>
      </CorpsModule>
    </>
  );
}
