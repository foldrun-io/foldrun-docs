// The three origins this project links between.
//
// The docs are their own site now — docs.foldrun.io, its own repo, its own
// build — so every link out of them is cross-origin: the marketing pages, the
// dashboard, and back. Hardcoding would mean a staging build advertises
// production; reading the environment means one variable decides, and the
// default — written once, here — is production: dash.foldrun.io (the Pages
// project sets the same since 13 Nov 2026).

import { BRAND, CLOUDAGENT, CLOUDAGENT_SITE_EN } from "./brand.ts";
import { strings, docHref, type Lang } from "../i18n/i18n.ts";

const CA = BRAND === "cloudagent";
// CloudAgent's own names come from brand.ts (CLOUDAGENT): a PUBLIC_* value off
// cloudagent.ir is not used there, so no CloudAgent page links to foldrun.
export const DOCS_URL = CA ? CLOUDAGENT.docs : (import.meta.env.PUBLIC_DOCS_URL ?? "https://docs.foldrun.io");
export const SITE_URL = CA ? CLOUDAGENT_SITE_EN : (import.meta.env.PUBLIC_SITE_URL ?? "https://foldrun.io");
export const APP_URL = CA ? CLOUDAGENT.app : (import.meta.env.PUBLIC_APP_URL ?? "https://dash.foldrun.io").replace(/\/+$/, "");
/** The dashboard's host, for words. */
export const APP_HOST = new URL(APP_URL).host;

/** The platform's API: every call goes to the API host, every route
 *  /v1/<route> (23 Nov 2026). Sign-up switches, prices and status are open
 *  reads, so no session is needed. Dev's builds set
 *  PUBLIC_API_URL=https://api.foldrun.dev. */
export const API_URL = `${CA ? CLOUDAGENT.api : (import.meta.env.PUBLIC_API_URL ?? "https://api.foldrun.io").replace(/\/+$/, "")}/v1`;

export const signIn = `${APP_URL}/login`;
export const signUp = `${APP_URL}/signup`;
/** Whether the header offers sign-in and sign-up: always on foldrun; on
 *  CloudAgent once its dashboard answers on its own name (PUBLIC_APP_URL set
 *  to https://dash.cloudagent.ir on prod day, plan §4 step 11). Until then a
 *  CloudAgent page sends no one to a dashboard that is not there, nor to foldrun's. */
export const APP_OPEN = !CA || CLOUDAGENT.appLive;

/** GET <api>/signup: whether sign-up is open; buttons marked signup follow it. */
export const SIGNUP_API = `${API_URL}/signup`;
/** The sign-up check the header's buttons follow: CloudAgent's once its API
 *  answers on its own name (PUBLIC_API_URL=https://api.cloudagent.ir, plan §4
 *  step 11, which also lists docs.cloudagent.ir among the API's sign-up
 *  origins); before that the buttons are plain links. */
export const SIGNUP_CHECK = !CA || CLOUDAGENT.apiLive ? SIGNUP_API : undefined;
/** The platform's status, for the footer's dot. */
/** CloudAgent has no status page, so its footer has no status dot. */
export const STATUS_API = CA ? undefined : (import.meta.env.PUBLIC_STATUS_API ?? `${API_URL}/status`);
/** foldrun's mailbox; CloudAgent has a contact page instead (CLOUDAGENT.support). */
export const CONTACT = CA ? undefined : "hello@foldrun.io";

/** The brand's own site in a language: CloudAgent's Persian pages are at
 *  cloudagent.ir, its English ones under /en (SITE_URL). */
export function siteUrl(lang: Lang): string {
  return CA && lang === "fa" ? SITE_URL.replace(/\/en\/?$/, "") : SITE_URL;
}

/** The header: a few doc entry points, then the way back to the brand's site. */
export function nav(lang: Lang) {
  const t = strings(lang).nav, d = (slug: string) => docHref(lang, slug);
  return [
    { href: d("getting-started"), label: t.gettingStarted },
    { href: d("flows"), label: t.flows },
    { href: d("cli"), label: t.cli },
    { href: d("api"), label: t.api },
    // CloudAgent's logo already goes to cloudagent.ir, as on its other sites,
    // so its menu has no second link there (owner, 9 Dec 2026).
    ...(CA ? [] : [{ href: siteUrl(lang), label: "foldrun.io" }]),
  ];
}

/** CloudAgent's contact page in a language (cloudagent.ir/contact, /en/contact). */
function contactPage(lang: Lang): string {
  return `${siteUrl(lang)}/contact/`;
}

/** Pages only foldrun.io has; CloudAgent's site does not, so its footer leaves them out. */
const FOLDRUN_ONLY = ["/changelog/", "/status/", "/blog/", "/security/", "/subprocessors/"];

export function footer(lang: Lang) {
  const t = strings(lang).footer, d = (slug: string) => docHref(lang, slug), site = siteUrl(lang);
  const all = [
    {
      title: t.docs,
      links: [
        { href: d("getting-started"), label: t.gettingStarted },
        { href: d("how-it-works"), label: t.howItWorks },
        { href: d("cli"), label: t.cliReference },
        { href: d("api"), label: t.apiReference },
      ],
    },
    {
      title: t.product,
      links: [
        { href: `${site}/features/`, label: t.features },
        { href: `${site}/pricing/`, label: t.pricing },
        { href: `${site}/changelog/`, label: t.changelog },
        { href: `${site}/status/`, label: t.status },
      ],
    },
    {
      title: t.company,
      links: [
        { href: `${site}/about/`, label: t.about },
        { href: `${site}/blog/`, label: t.blog },
        { href: `${site}/security/`, label: t.security },
        { href: CONTACT ? `mailto:${CONTACT}` : contactPage(lang), label: t.contact },
      ],
    },
    {
      title: t.legal,
      links: [
        { href: `${site}/privacy/`, label: t.privacy },
        { href: `${site}/terms/`, label: t.terms },
        { href: `${site}/subprocessors/`, label: t.subprocessors },
      ],
    },
  ];
  return CA ? all.map((c) => ({ ...c, links: c.links.filter((l) => !FOLDRUN_ONLY.some((p) => l.href.endsWith(p))) })) : all;
}
