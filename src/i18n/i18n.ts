// Every word the docs site itself shows (header, sidebar, footer, the home
// page, buttons) comes from a language file here, en.json or fa.json; none is
// written in the code. The markdown pages are their own words.
//
// Which languages a build serves follows its brand (src/lib/brand.ts):
// docs.foldrun.io is English only, at the root. docs.cloudagent.ir is Persian
// at the root and English under /en/ (owner, 6 Dec 2026: "default is persian
// and /en should be made"). A Persian page is a file in brands/cloudagent/fa/;
// a doc with none links to its English page.

import en from "./en.json";
import fa from "./fa.json";
import { BRAND } from "../lib/brand.ts";

export type Lang = "en" | "fa";
type Group = { title: string; blurb: string };
export type Strings = typeof en & {
  home: typeof en.home & { translated?: string; englishOnly?: string };
  groups?: Record<string, Group>;
};
const ALL: Record<Lang, Strings> = { en, fa: fa as Strings };

/** The languages this build serves, the first at the root. */
export const LANGS: Lang[] = BRAND === "cloudagent" ? ["fa", "en"] : ["en"];
export const DEFAULT_LANG: Lang = LANGS[0];

export const strings = (lang: Lang): Strings => ALL[lang];
/** "{name} docs" with its values put in. */
export const fill = (text: string, values: Record<string, string>): string =>
  text.replace(/\{(\w+)\}/g, (_, k: string) => values[k] ?? "");

/** The path a language's pages sit under: "" at the root, "/en" otherwise. */
export const base = (lang: Lang): string => (lang === DEFAULT_LANG ? "" : `/${lang}`);
/** A doc's page in a language, or that language's home. */
export const docHref = (lang: Lang, slug?: string): string => `${base(lang)}/${slug ? `${slug}/` : ""}`;
/** The [...lang] route parameter for a language: none at the root. */
export const langParam = (lang: Lang): string | undefined => (lang === DEFAULT_LANG ? undefined : lang);
/** The other language of a two-language build, for the switch. */
export const otherLang = (lang: Lang): Lang | undefined => LANGS.find((l) => l !== lang);
/** A group's title and blurb in a language; English is index.ts's own. */
export const groupText = (lang: Lang, g: Group): Group => strings(lang).groups?.[g.title] ?? g;
