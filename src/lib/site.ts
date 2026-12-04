// The three origins this project links between.
//
// The docs are their own site now — docs.foldrun.io, its own repo, its own
// build — so every link out of them is cross-origin: the marketing pages, the
// dashboard, and back. Hardcoding would mean a staging build advertises
// production; reading the environment means one variable decides, and the
// default — written once, here — is production: dash.foldrun.io (the Pages
// project sets the same since 13 Nov 2026).

import { BRAND } from "./brand.ts";

const CA = BRAND === "cloudagent";
export const DOCS_URL = import.meta.env.PUBLIC_DOCS_URL ?? (CA ? "https://docs.cloudagent.ir" : "https://docs.foldrun.io");
export const SITE_URL = import.meta.env.PUBLIC_SITE_URL ?? (CA ? "https://cloudagent.ir/en" : "https://foldrun.io");
export const APP_URL = (import.meta.env.PUBLIC_APP_URL ?? (CA ? "https://dash.cloudagent.ir" : "https://dash.foldrun.io")).replace(/\/+$/, "");
/** The dashboard's host, for words. */
export const APP_HOST = new URL(APP_URL).host;

/** The platform's API: every call goes to the API host, every route
 *  /v1/<route> (23 Nov 2026). Sign-up switches, prices and status are open
 *  reads, so no session is needed. Dev's builds set
 *  PUBLIC_API_URL=https://api.foldrun.dev. */
export const API_URL = `${(import.meta.env.PUBLIC_API_URL ?? "https://api.foldrun.io").replace(/\/+$/, "")}/v1`;

export const signIn = `${APP_URL}/login`;
export const signUp = `${APP_URL}/signup`;

/** GET <api>/signup: whether sign-up is open; buttons marked signup follow it. */
export const SIGNUP_API = `${API_URL}/signup`;
/** The platform's status, for the footer's dot. */
export const STATUS_API = import.meta.env.PUBLIC_STATUS_API ?? `${API_URL}/status`;
export const CONTACT = "hello@foldrun.io";

/** The header: a few doc entry points, then the way back to foldrun.io. */
export const NAV = [
  { href: "/getting-started/", label: "Getting started" },
  { href: "/flows/", label: "Flows" },
  { href: "/cli/", label: "CLI" },
  { href: "/api/", label: "API" },
  { href: SITE_URL, label: CA ? "cloudagent.ir" : "foldrun.io" },
];

/** Pages only foldrun.io has; CloudAgent's site does not, so its footer leaves them out. */
const FOLDRUN_ONLY = ["/changelog/", "/status/", "/blog/", "/security/", "/subprocessors/"];
const FOOTER_ALL = [
  {
    title: "Docs",
    links: [
      { href: "/getting-started/", label: "Getting started" },
      { href: "/how-it-works/", label: "How it works" },
      { href: "/cli/", label: "CLI reference" },
      { href: "/api/", label: "API reference" },
    ],
  },
  {
    title: "Product",
    links: [
      { href: `${SITE_URL}/features/`, label: "Features" },
      { href: `${SITE_URL}/pricing/`, label: "Pricing" },
      { href: `${SITE_URL}/changelog/`, label: "Changelog" },
      { href: `${SITE_URL}/status/`, label: "Status" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: `${SITE_URL}/about/`, label: "About" },
      { href: `${SITE_URL}/blog/`, label: "Blog" },
      { href: `${SITE_URL}/security/`, label: "Security" },
      { href: `mailto:${CONTACT}`, label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: `${SITE_URL}/privacy/`, label: "Privacy" },
      { href: `${SITE_URL}/terms/`, label: "Terms" },
      { href: `${SITE_URL}/subprocessors/`, label: "Subprocessors" },
    ],
  },
];

export const FOOTER = CA
  ? FOOTER_ALL.map((c) => ({ ...c, links: c.links.filter((l) => !FOLDRUN_ONLY.some((p) => l.href.endsWith(p))) }))
  : FOOTER_ALL;
