"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button, Icon, Modal } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useLangue, useT } from "@/i18n/client";
import { LANGUES, NOMS_LANGUES, type Langue } from "@/i18n/langues";

/** Drapeau de chaque langue (l’anglais suit le drapeau des États-Unis, cadré sur le canton étoilé). */
const DRAPEAUX: Record<Langue, { src: string; cadrage: string }> = {
  fr: { src: "/images/drapeaux/fr.svg", cadrage: "object-center" },
  en: { src: "/images/drapeaux/us.svg", cadrage: "object-left" },
};

/** Drapeau rond d’une langue. */
function DrapeauRond({ langue }: { langue: Langue }) {
  const d = DRAPEAUX[langue];
  return (
    <Image
      src={d.src}
      alt=""
      width={20}
      height={20}
      unoptimized
      className={cn(
        "h-5 w-5 shrink-0 rounded-[50%] object-cover ring-1 ring-line",
        d.cadrage,
      )}
    />
  );
}

const ENTREE_LANGUE =
  "flex w-full items-center gap-space-sm rounded-lg px-space-sm py-1.5 text-body-sm text-ink transition-colors hover:bg-surface-container-low";

/** Choix de langue « FR ▾ » : un menu liste les langues, drapeau rond devant chacune ; la route /langue mémorise le choix puis recharge la page. */
export function SelecteurLangue() {
  const t = useT();
  const actuelle = useLangue();
  const menuId = useId();
  const conteneur = useRef<HTMLDivElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const [ouvert, setOuvert] = useState(false);

  // Fermeture au clic extérieur et sur Échap (le focus revient au bouton).
  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: PointerEvent) => {
      if (!conteneur.current?.contains(e.target as Node)) setOuvert(false);
    };
    const echap = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOuvert(false);
      bouton.current?.focus();
    };
    document.addEventListener("pointerdown", dehors);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("pointerdown", dehors);
      document.removeEventListener("keydown", echap);
    };
  }, [ouvert]);

  return (
    <div ref={conteneur} className="relative">
      <button
        ref={bouton}
        type="button"
        aria-haspopup="menu"
        aria-expanded={ouvert}
        aria-controls={ouvert ? menuId : undefined}
        aria-label={t("Langue de l’interface")}
        title={NOMS_LANGUES[actuelle]}
        onClick={() => setOuvert((o) => !o)}
        className="flex h-9 items-center gap-1.5 rounded-lg px-2 text-label-sm font-semibold text-ink transition-colors hover:bg-surface-container-low"
      >
        <Icon name="translate" size="sm" />
        <DrapeauRond langue={actuelle} />
        <Icon
          name="expand_more"
          size="sm"
          className={cn("transition-transform", ouvert && "rotate-180")}
        />
      </button>
      {ouvert && (
        <ul
          id={menuId}
          role="menu"
          aria-label={t("Langue de l’interface")}
          className="absolute end-0 top-full z-50 mt-1 min-w-40 rounded-xl border border-line bg-surface-container-lowest p-1 shadow-popover"
        >
          {LANGUES.map((l) => (
            <li key={l} role="none">
              {l === actuelle ? (
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked
                  lang={l}
                  onClick={() => setOuvert(false)}
                  className={ENTREE_LANGUE}
                >
                  <DrapeauRond langue={l} />
                  <span className="flex-1 text-start">{NOMS_LANGUES[l]}</span>
                  <Icon
                    name="check"
                    size="sm"
                    className="text-primary-container"
                  />
                </button>
              ) : (
                // Route de changement de langue (cookie puis retour à la page) : navigation complète voulue.
                <a
                  href={`/langue?l=${l}`}
                  hrefLang={l}
                  lang={l}
                  role="menuitemradio"
                  aria-checked={false}
                  className={ENTREE_LANGUE}
                >
                  <DrapeauRond langue={l} />
                  <span className="flex-1 text-start">{NOMS_LANGUES[l]}</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export type CompteAffiche = {
  nom: string;
  initiales: string;
  email: string;
  roles: string[];
  mfa: boolean;
  /** Session réelle de l’API : la déconnexion est possible. */
  reelle: boolean;
};

const ENTREE =
  "flex w-full items-center gap-space-md rounded-lg px-space-md py-space-sm text-left text-body-sm text-on-surface transition-colors hover:bg-surface-container-low focus-visible:bg-surface-container-low focus-visible:outline-none";

/** Bloc utilisateur de la barre du haut : un clic ouvre le menu du compte. */
export function MenuUtilisateur({
  compte,
  docApi,
}: {
  compte: CompteAffiche;
  docApi?: string;
}) {
  const t = useT();
  const menuId = useId();
  const conteneur = useRef<HTMLDivElement>(null);
  const formulaire = useRef<HTMLFormElement>(null);
  const [ouvert, setOuvert] = useState(false);
  const [confirmation, setConfirmation] = useState(false);
  const [enCours, setEnCours] = useState(false);
  const role = compte.roles.join(" · ") || t("Aucun rôle");

  // Fermeture au clic extérieur et sur Échap (le focus revient au bouton).
  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: MouseEvent) => {
      if (!conteneur.current?.contains(e.target as Node)) setOuvert(false);
    };
    const echap = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOuvert(false);
      conteneur.current?.querySelector("button")?.focus();
    };
    document.addEventListener("mousedown", dehors);
    document.addEventListener("keydown", echap);
    return () => {
      document.removeEventListener("mousedown", dehors);
      document.removeEventListener("keydown", echap);
    };
  }, [ouvert]);

  return (
    <div ref={conteneur} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={ouvert}
        aria-controls={menuId}
        aria-label={t("Compte de {nom}", { nom: compte.nom })}
        onClick={() => setOuvert((o) => !o)}
        className={cn(
          "flex items-center gap-space-sm rounded-xl py-1 pr-space-xs pl-1 transition-colors hover:bg-surface-container-low",
          ouvert && "bg-surface-container-low",
        )}
      >
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-label-sm font-semibold text-secondary-fixed">
          {compte.initiales}
        </span>
        <span className="hidden max-w-48 flex-col text-left leading-tight lg:flex">
          <span className="truncate text-label-sm font-semibold text-on-surface">
            {compte.nom}
          </span>
          <span className="truncate text-mini text-secondary">{role}</span>
        </span>
        <span
          className={cn(
            "material-symbols-outlined text-icon-md text-outline transition-transform",
            ouvert && "rotate-180",
          )}
        >
          expand_more
        </span>
      </button>

      {ouvert && (
        <div
          id={menuId}
          role="menu"
          aria-label={t("Menu du compte")}
          className="absolute top-full right-0 z-50 mt-space-sm w-80 rounded-xl border border-line bg-surface-container-lowest shadow-popover"
        >
          <div className="flex items-center gap-space-md border-b border-line px-space-lg py-space-md">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-container text-label-md font-semibold text-secondary-fixed">
              {compte.initiales}
            </span>
            <div className="min-w-0">
              <p className="truncate text-label-md font-semibold text-on-surface">
                {compte.nom}
              </p>
              {compte.email && compte.email !== compte.nom && (
                <p className="truncate text-body-sm text-on-surface-variant">
                  {compte.email}
                </p>
              )}
              <div className="mt-1 flex flex-wrap items-center gap-1">
                {compte.roles.map((r) => (
                  <span
                    key={r}
                    className="rounded bg-primary-container px-1.5 py-0.5 text-tiny font-semibold text-on-primary"
                  >
                    {r}
                  </span>
                ))}
                <span
                  className={cn(
                    "rounded px-1.5 py-0.5 text-tiny font-semibold",
                    compte.mfa
                      ? "bg-success-tint text-success"
                      : "bg-warning-tint text-warning",
                  )}
                >
                  {compte.mfa ? t("MFA active") : t("MFA inactive")}
                </span>
              </div>
            </div>
          </div>

          <div className="border-b border-line p-space-xs">
            <Link
              href="/profil"
              role="menuitem"
              className={ENTREE}
              onClick={() => setOuvert(false)}
            >
              <span className="material-symbols-outlined text-icon-lg text-on-surface-variant">
                account_circle
              </span>
              <span className="min-w-0">
                <span className="block font-medium">{t("Mon profil")}</span>
                <span className="block truncate text-mini text-on-surface-variant">
                  {t("Identité, rôles et sécurité")}
                </span>
              </span>
            </Link>
            <Link
              href="/audit"
              role="menuitem"
              className={ENTREE}
              onClick={() => setOuvert(false)}
            >
              <span className="material-symbols-outlined text-icon-lg text-on-surface-variant">
                manage_search
              </span>
              <span className="min-w-0">
                <span className="block font-medium">
                  {t("Journal d’audit")}
                </span>
                <span className="block truncate text-mini text-on-surface-variant">
                  {t("Actions tracées sur la plateforme")}
                </span>
              </span>
            </Link>
            {docApi && (
              <a
                href={docApi}
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                className={ENTREE}
                onClick={() => setOuvert(false)}
              >
                <span className="material-symbols-outlined text-icon-lg text-on-surface-variant">
                  api
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">
                    {t("Documentation de l’API")}
                  </span>
                  <span className="block truncate text-mini text-on-surface-variant">
                    {t("Swagger, dans un nouvel onglet")}
                  </span>
                </span>
                <span className="material-symbols-outlined text-icon-sm text-outline">
                  open_in_new
                </span>
              </a>
            )}
          </div>

          <div className="p-space-xs">
            {compte.reelle ? (
              <button
                type="button"
                role="menuitem"
                className={cn(
                  ENTREE,
                  "text-danger hover:bg-danger-tint focus-visible:bg-danger-tint",
                )}
                onClick={() => {
                  setOuvert(false);
                  setConfirmation(true);
                }}
              >
                <span className="material-symbols-outlined text-icon-lg">
                  logout
                </span>
                <span className="font-medium">{t("Se déconnecter")}</span>
              </button>
            ) : (
              <p className="px-space-md py-space-sm text-mini text-on-surface-variant">
                {t("Compte de démonstration : aucune session à fermer.")}
              </p>
            )}
          </div>
        </div>
      )}

      {/* La déconnexion passe par un POST (ferme la session côté API, puis efface le cookie). */}
      <form ref={formulaire} action="/deconnexion" method="post" hidden />
      {/* Portail : la barre du haut (fixe, z-40) enfermerait la fenêtre sous la barre latérale. */}
      {confirmation &&
        createPortal(
          <Modal
            open={confirmation}
            onClose={() => !enCours && setConfirmation(false)}
            title={t("Se déconnecter ?")}
            className="max-w-md"
            footer={
              <>
                <Button
                  variant="secondary"
                  type="button"
                  disabled={enCours}
                  onClick={() => setConfirmation(false)}
                >
                  {t("Annuler")}
                </Button>
                <Button
                  variant="danger"
                  type="button"
                  icon="logout"
                  disabled={enCours}
                  onClick={() => {
                    setEnCours(true);
                    formulaire.current?.requestSubmit();
                  }}
                >
                  {enCours ? t("Déconnexion…") : t("Se déconnecter")}
                </Button>
              </>
            }
          >
            <div className="flex items-start gap-space-md">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-danger-tint text-danger">
                <span className="material-symbols-outlined text-icon-lg">
                  logout
                </span>
              </span>
              <div className="flex min-w-0 flex-col gap-space-xs">
                <p className="text-body-md text-on-surface">
                  {t("Vous allez fermer votre session du back-office.")}
                </p>
                <p className="text-body-sm text-on-surface-variant">
                  {t(
                    "Pour revenir, il faudra vous reconnecter avec votre double authentification.",
                  )}
                </p>
              </div>
            </div>
          </Modal>,
          document.body,
        )}
    </div>
  );
}
