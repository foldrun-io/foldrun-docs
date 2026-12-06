// Product analytics for the docs: PostHog (US cloud), bundled from the
// posthog-js package, so the page loads no third-party script tag and no
// inline script (owner, 6 Dec 2026: session recording, heatmaps, dead clicks,
// the reader's journey). One PostHog project serves every site; events are
// told apart by $host and the "site" property below, and docs: true marks
// these as the docs.
//
// foldrun's build (docs.foldrun.io) sends to PostHog's US host. CloudAgent's
// (PUBLIC_BRAND=cloudagent, docs.cloudagent.ir) sends to /ingest on its own
// host: a relay there passes it on, because Iran's filter stalls uploads to
// PostHog's own hosts. The relay forwards /ingest/static/* to
// us-assets.i.posthog.com and the rest to us.i.posthog.com, so the recorder
// and heatmap scripts come through it too.
//
// The brand is read straight from the build's environment, the way
// src/lib/brand.ts decides it: that file reads the disk at build time and
// cannot be bundled for the browser.
//
// The project token is PostHog's public key (phc_…): it can only send events,
// and every reader's browser sees it anyway. Session recordings hide every
// form field, and any text marked data-ph-mask; no request or response bodies
// or headers are recorded (a sign-up sends the person's email to the API).
//
// Nothing starts on localhost, on a branch preview (*.pages.dev) or in a
// browser driven by a test (Playwright and CI set navigator.webdriver), so
// those never reach the data. A build with PUBLIC_POSTHOG_TEST=1 lifts these
// skips and PostHog's own bot filter, and marks every event test: true; it
// is set only by hand, for a local check, never by a Pages project.

import posthog from "posthog-js";

const CA = import.meta.env.PUBLIC_BRAND === "cloudagent";
const TOKEN = import.meta.env.PUBLIC_POSTHOG_TOKEN ?? "phc_ycdYrxrVRUUWfNSFw7VbLMyhoer5BtgDxqKTjoejctrD";
const TEST = import.meta.env.PUBLIC_POSTHOG_TEST === "1";

export function startAnalytics(): void {
  if (!TOKEN) return;
  const host = location.hostname;
  const local = host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host.endsWith(".localhost");
  // Branch previews on *.pages.dev are for checking a change, not visitors.
  const preview = host.endsWith(".pages.dev");
  if (!TEST && (local || preview || navigator.webdriver)) return;
  const site = CA ? "cloudagent" : "foldrun";
  posthog.init(TOKEN, {
    api_host: CA ? "/ingest" : "https://us.i.posthog.com",
    ui_host: "https://us.posthog.com",
    person_profiles: "identified_only",
    capture_pageview: "history_change",
    capture_pageleave: true,
    autocapture: true,
    enable_heatmaps: true,
    capture_dead_clicks: true,
    session_recording: { maskAllInputs: true, maskTextSelector: "[data-ph-mask]", recordBody: false, recordHeaders: false },
    disable_session_recording: false,
    // A test browser looks like a bot to PostHog, which would drop its events.
    opt_out_useragent_filter: TEST,
    // Before the first pageview goes out, so every event carries them.
    loaded: (ph) => ph.register(TEST ? { site, docs: true, test: true } : { site, docs: true }),
  });
}
