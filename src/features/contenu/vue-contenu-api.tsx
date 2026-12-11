"use client";

import Link from "next/link";
import { Badge } from "@/components/ui";
import { type Brut, jour, liste, objet, premier, texte } from "@/lib/api/brut";
import type {
  ContenuApi,
  ObligationApi,
  PackApi,
} from "@/lib/api/contenu-reel";
import {
  Carte,
  Statut,
  Tableau,
  Vide,
  Indicateurs,
} from "@/features/commun/blocs-module";
import { Calcul } from "@/features/commun/calcul";
import { Op } from "@/features/commun/operation-champs";
import {
  operationContenu as action,
  verifierVersionPack,
} from "./actions-contenu";
import {
  champsObligation,
  CRITICITES,
  FREQUENCES,
  JURIDICTIONS,
  LANGUES,
  lib,
  NIVEAUX_TEXTE,
  ORDRES,
} from "./options";
import { useT } from "@/i18n/client";

const cleDe = (o: Brut) => texte(premier(o, "key", "id", "_id"));
/** L’API range le contenu d’une obligation sous `content` : on le remonte au premier niveau. */
const aplatir = (o: Brut): Brut => ({ ...o, ...objet(o.content) });
const LIEN = "font-semibold text-primary underline-offset-2 hover:underline";

/* ---------------------------------------------------------------- File de travail */

export function FileContenuApi({ donnees }: { donnees: ContenuApi }) {
  const t = useT();
  const { obligations, aReexaminer, sources, packs, experts } = donnees;
  const optSources = sources.map((s) => ({
    value: cleDe(s),
    label: `${texte(s.jurisdiction)} · ${texte(s.title)}`,
  }));
  const enRevue = obligations.filter((o) =>
    /review|submitted/.test(texte(o.status)),
  );
  const ligneObligation = (brut: Brut) => {
    const o = aplatir(brut);
    return {
      cle: cleDe(o),
      cellules: [
        <Link
          key="k"
          href={`/contenu/obligations/${encodeURIComponent(cleDe(o))}`}
          className={`${LIEN} tabular`}
        >
          {cleDe(o)}
        </Link>,
        texte(premier(o, "title", "statement")),
        texte(premier(o, "jurisdiction", "sourceKey")),
        texte(o.criticality) ? (
          <Badge
            key="c"
            tone={
              /critical|high/.test(texte(o.criticality)) ? "tertiary" : "muted"
            }
          >
            {lib(CRITICITES, texte(o.criticality))}
          </Badge>
        ) : (
          "–"
        ),
        <Statut key="s" v={texte(o.status)} />,
      ],
    };
  };
  return (
    <>
      <Indicateurs
        items={[
          {
            libelle: t("Obligations"),
            valeur: obligations.length,
            icone: "fact_check",
          },
          {
            libelle: t("En revue experte"),
            valeur: enRevue.length,
            icone: "rate_review",
          },
          {
            libelle: t("À réexaminer"),
            valeur: aReexaminer.length,
            icone: "history",
            alerte: aReexaminer.length > 0,
          },
          {
            libelle: t("Textes sources"),
            valeur: sources.length,
            icone: "menu_book",
          },
          { libelle: t("Packs"), valeur: packs.length, icone: "inventory_2" },
        ]}
      />
      {aReexaminer.length > 0 && (
        <Carte
          titre={t("À réexaminer")}
          sous={t(
            "Texte source modifié, remplacé ou abrogé : les obligations liées doivent être revues.",
          )}
        >
          <Tableau
            colonnes={[
              t("Obligation"),
              t("Intitulé"),
              t("Juridiction"),
              t("Criticité"),
              t("Statut"),
            ]}
            vide=""
            lignes={aReexaminer.map(ligneObligation)}
          />
        </Carte>
      )}
      <Carte
        titre={t("Obligations")}
        sous={t("{length} obligation(s) · {length_} en revue", {
          length: obligations.length,
          length_: enRevue.length,
        })}
        actions={
          <>
            <Op
              op="obligation-creer"
              titre="Décomposer un texte en obligation"
              bouton="Nouvelle obligation"
              icone="add"
              action={action}
              champs={[
                {
                  nom: "sourceKey",
                  label: "Texte source",
                  type: "choix",
                  options: optSources,
                  requis: true,
                },
                {
                  nom: "key",
                  label: "Clé",
                  aide: "Facultatif : générée sinon.",
                },
                ...champsObligation({}),
              ]}
            />
            <Op
              op="obligations-importer"
              titre="Importer un lot d’obligations"
              bouton="Importer un lot"
              icone="upload"
              description="L’analyse à blanc donne un rapport par ligne ; en reprise, chaque ligne valide devient un brouillon."
              action={action}
              champs={[
                { nom: "batch", label: "Nom du lot", requis: true },
                {
                  nom: "items",
                  label: "Obligations (JSON)",
                  type: "zone",
                  requis: true,
                  aide: "[{ sourceKey, title, statement, article, criticality, … }]",
                },
                {
                  nom: "dryRun",
                  label: "Analyse à blanc seulement",
                  type: "case",
                  defaut: "true",
                },
              ]}
            />
          </>
        }
      >
        <Tableau
          colonnes={[
            t("Obligation"),
            t("Intitulé"),
            t("Juridiction"),
            t("Criticité"),
            t("Statut"),
          ]}
          vide={t("Aucune obligation.")}
          lignes={obligations.map(ligneObligation)}
        />
      </Carte>

      <Carte
        titre={t("Textes sources")}
        sous={`${sources.length} texte(s)`}
        actions={
          <Op
            op="source-creer"
            titre="Enregistrer un texte source"
            bouton="Nouveau texte"
            icone="add"
            action={action}
            champs={[
              {
                nom: "key",
                label: "Clé",
                requis: true,
                aide: "Ex. : bj-loi-2017-20.",
              },
              { nom: "title", label: "Intitulé", requis: true },
              {
                nom: "jurisdiction",
                label: "Juridiction",
                type: "choix",
                options: JURIDICTIONS,
              },
              {
                nom: "legalOrder",
                label: "Ordre juridique",
                type: "choix",
                options: ORDRES,
              },
              {
                nom: "level",
                label: "Niveau",
                type: "choix",
                options: NIVEAUX_TEXTE,
                defaut: "law",
              },
              {
                nom: "language",
                label: "Langue",
                type: "choix",
                options: LANGUES,
              },
              {
                nom: "officialReference",
                label: "Référence officielle",
                requis: true,
              },
              { nom: "adoptedAt", label: "Adopté le", type: "date" },
              { nom: "effectiveAt", label: "En vigueur le", type: "date" },
            ]}
          />
        }
      >
        <Tableau
          colonnes={[
            t("Texte"),
            t("Juridiction"),
            t("Niveau"),
            t("Droits"),
            t("Statut"),
            "",
          ]}
          vide={t("Aucun texte source.")}
          lignes={sources.map((s) => {
            const k = cleDe(s);
            const droits = objet(s.rights);
            return {
              cle: k,
              cellules: [
                <div key="t">
                  <p className="font-semibold">{texte(s.title)}</p>
                  <p className="tabular text-caption text-on-surface-variant">
                    {k} · {texte(s.officialReference)}
                  </p>
                </div>,
                texte(s.jurisdiction),
                lib(NIVEAUX_TEXTE, texte(s.level)),
                texte(droits.reuse)
                  ? `${texte(droits.reuse)} · ${texte(droits.restitution)}`
                  : "Non qualifiés",
                <Statut key="s" v={texte(s.status) || "active"} />,
                <div
                  key="o"
                  className="flex flex-wrap justify-end gap-space-xs"
                >
                  <Op
                    op="source-capturer"
                    titre="Capturer la source officielle"
                    bouton="Capturer"
                    petit
                    action={action}
                    caches={{ key: k }}
                    champs={[
                      {
                        nom: "url",
                        label: "Lien officiel (https)",
                        requis: true,
                      },
                      {
                        nom: "consultedAt",
                        label: "Consulté le",
                        type: "date",
                        requis: true,
                      },
                      {
                        nom: "text",
                        label: "Texte",
                        type: "zone",
                        requis: true,
                      },
                    ]}
                  />
                  <Op
                    op="source-droits"
                    titre="Droits de réutilisation"
                    bouton="Droits"
                    petit
                    action={action}
                    caches={{ key: k }}
                    champs={[
                      {
                        nom: "reuse",
                        label: "Réutilisation",
                        type: "choix",
                        options: [
                          { value: "public", label: "Publique" },
                          { value: "licensed", label: "Sous licence" },
                          { value: "restricted", label: "Restreinte" },
                        ],
                      },
                      {
                        nom: "attribution",
                        label: "Mention d’attribution",
                        requis: true,
                      },
                      {
                        nom: "restitution",
                        label: "Restitution aux clients",
                        type: "choix",
                        options: [
                          { value: "full", label: "Texte intégral" },
                          { value: "excerpt", label: "Extrait" },
                          { value: "reference", label: "Référence seule" },
                        ],
                      },
                    ]}
                  />
                  <Op
                    op="source-cycle"
                    titre="Modifier, remplacer ou abroger"
                    bouton="Cycle de vie"
                    petit
                    action={action}
                    caches={{ key: k }}
                    champs={[
                      {
                        nom: "status",
                        label: "Évolution",
                        type: "choix",
                        options: [
                          { value: "amended", label: "Modifié" },
                          { value: "replaced", label: "Remplacé" },
                          { value: "repealed", label: "Abrogé" },
                        ],
                      },
                      { nom: "at", label: "Date", type: "date", requis: true },
                      { nom: "replacedBy", label: "Remplacé par (clé)" },
                      {
                        nom: "reason",
                        label: "Motif",
                        type: "zone",
                        motif: true,
                        requis: true,
                      },
                    ]}
                  />
                </div>,
              ],
            };
          })}
        />
      </Carte>

      <Carte
        titre={t("Packs")}
        sous={`${packs.length} pack(s)`}
        actions={
          <Op
            op="pack-creer"
            titre="Créer un pack"
            bouton="Nouveau pack"
            icone="add"
            action={action}
            champs={[
              { nom: "key", label: "Clé", requis: true },
              { nom: "title", label: "Intitulé", requis: true },
              {
                nom: "jurisdiction",
                label: "Juridiction",
                type: "choix",
                options: JURIDICTIONS,
              },
              { nom: "scope", label: "Périmètre", type: "zone", requis: true },
            ]}
          />
        }
      >
        <Tableau
          colonnes={[
            t("Pack"),
            t("Juridiction"),
            t("Version publiée"),
            t("Maturité"),
            "",
          ]}
          vide={t("Aucun pack.")}
          lignes={packs.map((p) => ({
            cle: cleDe(p),
            cellules: [
              <span key="t" className="font-semibold">
                {texte(p.title)}
              </span>,
              texte(p.jurisdiction),
              <span key="v" className="tabular">
                {texte(
                  premier(p, "currentVersion", "version", "latestVersion"),
                ) || "–"}
              </span>,
              texte(p.maturity) || "–",
              <Link
                key="l"
                href={`/contenu/packs/${encodeURIComponent(cleDe(p))}/publier`}
                className={LIEN}
              >
                Composer et publier
              </Link>,
            ],
          }))}
        />
      </Carte>

      <Carte
        titre={t("Experts valideurs")}
        actions={
          <>
            <Op
              op="expert-habiliter"
              titre="Habiliter un expert"
              bouton="Habiliter"
              icone="person_add"
              description="Par juridiction et période ; on n’habilite pas son propre compte."
              action={action}
              champs={[
                {
                  nom: "sub",
                  label: "Identifiant du compte plateforme",
                  requis: true,
                },
                { nom: "name", label: "Nom", requis: true },
                {
                  nom: "jurisdictions",
                  label: "Juridictions",
                  requis: true,
                  aide: "Codes séparés par des virgules : BJ, UEMOA…",
                },
                {
                  nom: "from",
                  label: "À partir du",
                  type: "date",
                  requis: true,
                },
                { nom: "until", label: "Jusqu’au", type: "date" },
              ]}
            />
            <Op
              op="expert-conflit"
              titre="Déclarer un conflit d’intérêts"
              bouton="Déclarer un conflit"
              icone="balance"
              description="Vous ne pourrez plus valider ce périmètre."
              action={action}
              champs={[
                {
                  nom: "scope",
                  label: "Périmètre (juridiction ou texte)",
                  requis: true,
                },
                {
                  nom: "note",
                  label: "Explication",
                  type: "zone",
                  requis: true,
                },
              ]}
            />
          </>
        }
      >
        <Tableau
          colonnes={[t("Expert"), t("Juridictions")]}
          vide={t("Aucun expert habilité.")}
          lignes={experts.map((e, i) => ({
            cle: texte(e.sub) || String(i),
            cellules: [
              texte(premier(e, "name", "sub")),
              liste(e.jurisdictions)
                .map(
                  (j) =>
                    `${texte(j.code)} (${jour(j.from)}${texte(j.until) ? ` → ${jour(j.until)}` : ""})`,
                )
                .join(", "),
            ],
          }))}
        />
      </Carte>
    </>
  );
}

/* ---------------------------------------------------------------- Éditeur d’obligation */

export function EditeurObligationApi({ donnees }: { donnees: ObligationApi }) {
  const t = useT();
  const cle = donnees.cle;
  const o = donnees.obligation;
  const versions = liste(o.versions);
  // Contenu de la version courante (sous `content`) ; statut, version et revues au premier niveau.
  const courante = aplatir(o);
  const statut = texte(o.status);
  const caches = { key: cle };
  const revues = liste(courante.reviews ?? o.reviews);
  return (
    <>
      <div className="flex flex-wrap items-center gap-space-sm">
        <Statut v={statut} />
        {texte(premier(courante, "version", "number")) && (
          <Badge tone="muted">
            {t("Version {texte}", {
              texte: texte(premier(courante, "version", "number")),
            })}
          </Badge>
        )}
        {(o.flagged === true || !!o.reviewFlag) && (
          <Badge tone="tertiary">{t("À réexaminer")}</Badge>
        )}
        <span className="tabular text-caption text-on-surface-variant">
          {t("Source : {texte}", { texte: texte(o.sourceKey) })}
        </span>
      </div>
      <div className="flex flex-wrap gap-space-sm">
        {(statut === "draft" || statut === "returned") && (
          <>
            <Op
              op="obligation-modifier"
              titre={t("Modifier le brouillon")}
              bouton={t("Modifier")}
              icone="edit"
              action={action}
              caches={caches}
              champs={champsObligation(courante)}
            />
            <Op
              op="obligation-soumettre"
              titre={t("Soumettre à la revue experte")}
              bouton={t("Soumettre")}
              icone="send"
              action={action}
              caches={caches}
              envoi={t("Soumettre")}
            />
          </>
        )}
        {/review|submitted/.test(statut) && (
          <Op
            op="obligation-revue"
            titre={t("Revue experte")}
            bouton={t("Revue")}
            icone="rate_review"
            description={t(
              "Expert habilité pour la juridiction, sans conflit, distinct de l’auteur ; deux validations pour un contenu critique ou élevé.",
            )}
            action={action}
            caches={caches}
            champs={[
              {
                nom: "approve",
                label: t("Avis"),
                type: "choix",
                options: [
                  { value: "true", label: t("Favorable") },
                  { value: "false", label: t("Défavorable (renvoi)") },
                ],
              },
              { nom: "comment", label: t("Commentaire"), type: "zone" },
            ]}
          />
        )}
        {/reviewed|validated/.test(statut) && (
          <Op
            op="obligation-approuver"
            titre={t("Approuver l’obligation")}
            bouton={t("Approuver")}
            icone="verified"
            action={action}
            caches={caches}
            envoi={t("Approuver")}
          />
        )}
        {/approved|published/.test(statut) && (
          <Op
            op="obligation-version"
            titre={t("Nouvelle version")}
            bouton={t("Nouvelle version")}
            icone="history"
            description={t(
              "À partir de la dernière version approuvée ou publiée ; aucune modification silencieuse.",
            )}
            action={action}
            caches={caches}
            champs={[
              ...champsObligation(courante),
              {
                nom: "reason",
                label: t("Motif"),
                type: "zone",
                motif: true,
                requis: true,
              },
            ]}
          />
        )}
      </div>
      <Carte titre={texte(courante.title)}>
        <p className="whitespace-pre-wrap text-body-md">
          {texte(courante.statement)}
        </p>
        <dl className="grid grid-cols-2 gap-space-sm text-body-sm md:grid-cols-4">
          {[
            [t("Article"), courante.article],
            [t("Acteur"), courante.actor],
            [t("Fréquence"), lib(FREQUENCES, texte(courante.frequency))],
            [t("Criticité"), lib(CRITICITES, texte(courante.criticality))],
          ].map(([l, v]) => (
            <div key={String(l)}>
              <dt className="text-on-surface-variant">{String(l)}</dt>
              <dd>{texte(v) || "–"}</dd>
            </div>
          ))}
        </dl>
        {liste(courante.controls).length > 0 && (
          <ul className="list-disc pl-space-lg text-body-sm">
            {liste(courante.controls).map((c) => (
              <li key={texte(c.key)}>
                <span className="tabular">{texte(c.key)}</span> ·{" "}
                {texte(c.title)}
              </li>
            ))}
          </ul>
        )}
      </Carte>
      <Carte titre={t("Versions et revues")}>
        <Tableau
          colonnes={[t("Version"), t("Statut"), t("Auteur"), t("Date")]}
          vide={t("Une seule version.")}
          lignes={versions.map((x, i) => ({
            cle: String(i),
            cellules: [
              <span key="v" className="tabular">
                {texte(premier(x, "version", "number")) || i + 1}
              </span>,
              <Statut key="s" v={texte(x.status)} />,
              texte(premier(x, "author", "authorName", "createdBy")),
              jour(premier(x, "updatedAt", "createdAt")),
            ],
          }))}
        />
        {revues.length > 0 && (
          <ul className="text-body-sm">
            {revues.map((r, i) => (
              <li key={i}>
                {texte(premier(r, "expertName", "expert", "by"))} :{" "}
                {r.approve === true || /accept|approv/.test(texte(r.outcome))
                  ? "favorable"
                  : t("défavorable")}{" "}
                {texte(r.comment) && `· ${texte(r.comment)}`}
              </li>
            ))}
          </ul>
        )}
      </Carte>
    </>
  );
}

/* ---------------------------------------------------------------- Composition et publication d’un pack */

function Integrite({ r }: { r: unknown }) {
  const t = useT();
  const o = objet(r);
  const ecarts = Array.isArray(o.mismatches) ? o.mismatches : [];
  return o.intact === true ? (
    <Badge tone="success">{t("Intègre")}</Badge>
  ) : (
    <span className="flex flex-col gap-space-xs">
      <Badge tone="danger">{t("Altérée")}</Badge>
      {ecarts.length > 0 && (
        <span className="text-caption">
          {ecarts
            .map((e) =>
              typeof e === "string"
                ? e
                : texte(premier(objet(e), "key", "message")),
            )
            .join(", ")}
        </span>
      )}
    </span>
  );
}

export function PublicationPackApi({ donnees }: { donnees: PackApi }) {
  const t = useT();
  const cle = donnees.cle;
  const { pack, qa, obligations } = donnees;
  const rapportQa = objet(qa);
  // Anomalies QA : chaînes ou objets { code, message, obligation }.
  const controles: Brut[] = (
    Array.isArray(rapportQa.issues)
      ? rapportQa.issues
      : liste(rapportQa.checks ?? rapportQa.items)
  ).map((x) =>
    typeof x === "string"
      ? { message: x, passed: false }
      : { passed: false, ...objet(x) },
  );
  const bloquant =
    rapportQa.publishable === false ||
    controles.some((c) => c.passed === false && c.blocking !== false);
  const versions = liste(pack.versions);
  const composition = Array.isArray(pack.draft)
    ? pack.draft
    : Array.isArray(pack.obligations)
      ? pack.obligations
      : [];
  const actuelles = composition.map((x) =>
    typeof x === "string" ? x : texte(premier(objet(x), "key", "id")),
  );
  const approuvees = obligations.filter((o) =>
    /approved|published/.test(texte(o.status)),
  );
  return (
    <>
      <div className="flex flex-wrap items-center gap-space-sm">
        <Badge tone="muted">{texte(pack.jurisdiction)}</Badge>
        {texte(pack.maturity) && (
          <Badge tone="secondary">
            {t("Maturité : {texte}", { texte: texte(pack.maturity) })}
          </Badge>
        )}
        <span className="text-body-sm text-on-surface-variant">
          {texte(pack.scope)}
        </span>
      </div>
      <Carte
        titre={t("Composition")}
        sous={t(
          "{length} obligation(s) dans le pack · {length_} approuvée(s) disponible(s)",
          { length: actuelles.length, length_: approuvees.length },
        )}
        actions={
          <Op
            op="pack-composer"
            titre="Composer le pack"
            bouton="Composer"
            icone="playlist_add"
            action={action}
            caches={{ key: cle }}
            champs={[
              {
                nom: "obligations",
                label: "Obligations (clés)",
                type: "zone",
                requis: true,
                aide: "Séparées par des virgules ou une par ligne.",
                defaut: (actuelles.length
                  ? actuelles
                  : approuvees.map((o) => cleDe(o))
                ).join("\n"),
              },
              {
                nom: "maturity",
                label: "Maturité déclarée",
                type: "choix",
                options: [
                  { value: "draft", label: "Brouillon" },
                  { value: "beta", label: "Bêta" },
                  { value: "stable", label: "Stable" },
                ],
                defaut: texte(pack.maturity) || "beta",
              },
            ]}
          />
        }
      >
        {actuelles.length ? (
          <p className="tabular text-body-sm">{actuelles.join(" · ")}</p>
        ) : (
          <Vide>{t("Pack vide.")}</Vide>
        )}
      </Carte>
      <Carte
        titre={t("Contrôles QA")}
        sous={
          rapportQa.publishable === true
            ? t(
                "Publiable : aucune anomalie bloquante sur {v1} obligation(s).",
                { v1: texte(rapportQa.obligations) || actuelles.length },
              )
            : t(
                "Les contrôles bloquants doivent tous réussir avant la publication.",
              )
        }
      >
        <Tableau
          colonnes={[t("Contrôle"), t("Résultat"), t("Détail")]}
          vide={
            rapportQa.publishable === true
              ? t("Aucune anomalie.")
              : t("Aucun contrôle QA disponible.")
          }
          lignes={controles.map((c, i) => ({
            cle: String(i),
            cellules: [
              texte(premier(c, "label", "name", "key")),
              c.passed === false ? (
                <Badge key="r" tone="tertiary">
                  Échec
                </Badge>
              ) : (
                <Badge key="r" tone="secondary">
                  Réussi
                </Badge>
              ),
              texte(premier(c, "detail", "message")),
            ],
          }))}
        />
      </Carte>
      <Carte
        titre={t("Publication")}
        sous={t(
          "Date d’effet, empreinte et impact (ajouts, retraits, modifications, clients) ; bascule pour tous les clients à la date d’effet.",
        )}
        actions={
          <Op
            op="pack-publier"
            titre="Publier une version du pack"
            bouton="Publier"
            icone="publish"
            desactive={bloquant}
            action={action}
            caches={{ key: cle }}
            champs={[
              {
                nom: "effectiveDate",
                label: "Date d’effet",
                type: "date",
                requis: true,
              },
              { nom: "notes", label: "Notes de version", type: "zone" },
            ]}
          />
        }
      >
        <Tableau
          colonnes={[t("Version"), t("Date d’effet"), t("Empreinte"), ""]}
          vide={t("Aucune version publiée.")}
          lignes={versions.map((x, i) => {
            const v = texte(premier(x, "version", "number")) || String(i + 1);
            return {
              cle: v,
              cellules: [
                <span key="v" className="tabular">
                  {v}
                </span>,
                jour(x.effectiveDate),
                <code key="h" className="text-caption">
                  {texte(premier(x, "sha256", "hash")).slice(0, 16)}
                </code>,
                <Calcul
                  key="c"
                  libelle="Vérifier l’intégrité"
                  lancer={() => verifierVersionPack(cle, v)}
                  rendu={(r) => <Integrite r={r} />}
                />,
              ],
            };
          })}
        />
      </Carte>
    </>
  );
}
