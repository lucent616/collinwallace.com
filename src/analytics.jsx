// Analytics: one tiny `track(event, props)` the rest of the site calls, with the
// provider chosen in data/site/analytics.json (editable in the CMS):
//   { "provider": "plausible" | "ga4" | "none", "plausible_domain": "...", "ga4_measurement_id": "G-..." }
// Both providers record UTM parameters on their own; this layer additionally
// keeps the first-touch UTMs for the session and hands them to form submissions,
// so each signup email says which campaign produced it.

const ANALYTICS_EVENTS = ["outbound_retailer", "newsletter_signup", "waitlist_signup", "buy_panel_open", "cta_click", "contact_submit", "speaking_submit"];

function captureUtms() {
  try {
    const q = new URLSearchParams(window.location.search);
    const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ref"];
    const found = {};
    keys.forEach((k) => { const v = q.get(k); if (v) found[k] = v.slice(0, 120); });
    if (Object.keys(found).length) {
      found.landing = (window.location.pathname + window.location.hash).slice(0, 160);
      found.referrer = (document.referrer || "").slice(0, 160);
      sessionStorage.setItem("cw-utm", JSON.stringify(found));
    } else if (!sessionStorage.getItem("cw-utm") && document.referrer) {
      sessionStorage.setItem("cw-utm", JSON.stringify({ referrer: document.referrer.slice(0, 160), landing: (window.location.pathname + window.location.hash).slice(0, 160) }));
    }
  } catch (e) {}
}

function getUtms() {
  try { return JSON.parse(sessionStorage.getItem("cw-utm") || "{}"); } catch (e) { return {}; }
}

let __analyticsCfg = null;
function loadAnalytics() {
  captureUtms();
  fetch("data/site/analytics.json").then((r) => r.ok ? r.json() : null).then((cfg) => {
    __analyticsCfg = cfg || {};
    if (/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname) && !cfg.track_localhost) return;
    if (cfg.provider === "plausible" && cfg.plausible_domain) {
      const s = document.createElement("script");
      s.defer = true; s.setAttribute("data-domain", cfg.plausible_domain);
      s.src = (cfg.plausible_script || "https://plausible.io/js/script.outbound-links.tagged-events.js");
      document.head.appendChild(s);
      window.plausible = window.plausible || function () { (window.plausible.q = window.plausible.q || []).push(arguments); };
    } else if (cfg.provider === "ga4" && cfg.ga4_measurement_id) {
      const s = document.createElement("script");
      s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(cfg.ga4_measurement_id);
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      // Hash routes: we send page_view ourselves on each route change.
      window.gtag("config", cfg.ga4_measurement_id, { send_page_view: false, anonymize_ip: true });
      trackPageview();
    }
  }).catch(() => {});
}

function trackPageview() {
  const path = "/" + (window.location.hash || "#/home").replace(/^#\/?/, "");
  if (window.gtag && __analyticsCfg && __analyticsCfg.provider === "ga4") {
    window.gtag("event", "page_view", { page_path: path, page_location: window.location.origin + path, page_title: document.title });
  }
  // Plausible's script tracks hash routes itself when `hash` mode is on; the
  // default script treats the site as one page, so send a manual pageview.
  if (window.plausible && __analyticsCfg && __analyticsCfg.provider === "plausible") {
    window.plausible("pageview", { u: window.location.origin + path + window.location.search });
  }
}

function track(event, props = {}) {
  try {
    if (window.plausible) window.plausible(event, { props });
    if (window.gtag) window.gtag("event", event, props);
    if (window.__ANALYTICS_DEBUG) console.log("[track]", event, props);
  } catch (e) {}
}

loadAnalytics();
window.addEventListener("hashchange", () => setTimeout(trackPageview, 50));

Object.assign(window, { track, getUtms, trackPageview, ANALYTICS_EVENTS });
