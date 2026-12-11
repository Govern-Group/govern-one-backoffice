import Link from "next/link";
import { getT } from "@/i18n/serveur";

/** Module absent de l’Édition, fonction désactivée ou droit manquant : état explicite à la place de l’écran. */
export async function ModuleIndisponible({
  module,
  horsEdition,
  message,
}: {
  module: string;
  horsEdition: boolean;
  message: string;
}) {
  const t = await getT();
  return (
    <section className="flex flex-col items-center gap-space-md rounded-full border border-line bg-surface-container-lowest px-space-2xl py-space-3xl text-center shadow-hairline">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-forest-tint text-secondary">
        <span className="material-symbols-outlined text-[28px]">
          {horsEdition ? "workspace_premium" : "lock"}
        </span>
      </span>
      <h2 className="text-headline-sm font-bold tracking-tight text-primary">
        {horsEdition
          ? t("Module non inclus dans votre Édition")
          : t("Module non accessible")}
      </h2>
      <p className="rounded-full border border-line bg-canvas px-space-md py-1 font-label-md text-label-md text-on-surface">
        {t(module)}
      </p>
      <p className="max-w-xl text-body-md text-on-surface-variant">
        {t(message)}
      </p>
      {horsEdition && (
        <Link
          href="/editions"
          className="rounded-xl bg-primary-container px-space-lg py-space-sm font-label-md text-label-md font-semibold text-on-primary shadow-popover transition-colors hover:bg-primary"
        >
          {t("Voir les Éditions")}
        </Link>
      )}
    </section>
  );
}
