/* ALIVER · PostHog ohne Cookies (EU-Server). Speichert nichts im Browser.
   Erfasst keine Formulareingaben und keine Bestelldaten (Name, Adresse, Bestellnummer). */
(function () {
  if (window.__alvPH || !/(^|\.)aliverhanf\.de$/.test(location.hostname)) return;
  window.__alvPH = 1;

  !function(t,e){var o,n,p,r;e.__SV||(window.posthog && window.posthog.__loaded)||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}p||((p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",p.onerror=function(){p=null},(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r));var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagResult isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_in_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);

  posthog.init("phc_xSUseZs2aY2mPnBCXRWBHV3yb2ogJTrwpZEWs2FKy7cJ", {
    api_host: "https://eu.i.posthog.com",
    defaults: "2026-08-30",
    cookieless_mode: "always",
    person_profiles: "never",
    disable_session_recording: true,
    disable_surveys: true,
    capture_heatmaps: true,
    capture_dead_clicks: true
  });

  var path = location.pathname, lang = path.indexOf("/en/") === 0 ? "en" : "de";
  var page = /^\/(en\/?)?(index\.html)?$/.test(path) ? "startseite" : /rechtliches|legal/.test(path) ? "rechtliches" : /hanfoel-|hemp-seed-oil/.test(path) ? "ratgeber" : "sonstige";

  function send(name, props) {
    var p = { sprache: lang, seitentyp: page };
    for (var k in props) p[k] = props[k];
    try { posthog.capture(name, p, { transport: "sendBeacon", send_instantly: true }) /* sofort senden, auch wenn die Seite gleich verlassen wird */; } catch (x) {}
  }
  function area(el) {
    if (el.closest('[class*="sb_"]')) return "sticky-leiste";
    if (el.closest('.w-nav, nav, [class*="navbar_"]')) return "navigation";
    if (el.closest('footer')) return "footer";
    var s = el.closest("section, header"); return (s && (s.id || s.classList[0])) || "seite";
  }

  // window + capture: läuft vor den Klick-Handlern von Länderauswahl und Bestell-Modal
  window.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a, [data-ueberweisung]") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "", card = a.closest("#alv-card");
    if (card && a.hasAttribute("data-cc-zone")) return send("stripe_geoeffnet", { lieferland: a.getAttribute("data-cc-zone") });
    if (card && a.hasAttribute("data-cc-transfer")) return send("kauf_klick", { zahlart: "ueberweisung", bereich: "laenderauswahl" });
    if (href.indexOf("buy.stripe.com") > -1) return send("kauf_klick", { zahlart: "karte", bereich: area(a) });
    if (/#ueberweisung$/.test(href) || a.hasAttribute("data-ueberweisung")) send("kauf_klick", { zahlart: "ueberweisung", bereich: area(a) });
  }, true);

  function ready() {
    var m = document.getElementById("alv-order");
    if (!m || !window.MutationObserver) return;
    m.classList.add("ph-no-capture"); // Bestellfenster komplett von der automatischen Klick-Erfassung ausnehmen
    var wasOpen = false, ok = m.querySelector('[data-alv-step="success"]'), wasDone = false;
    function check() {
      var open = m.classList.contains("is-open"), done = !!ok && !ok.hidden;
      if (open && !wasOpen) send("ueberweisung_formular_geoeffnet", {});
      if (done && !wasDone) {
        var q = m.querySelector('[data-alv="r-qty"]');
        send("ueberweisung_bestellt", { menge: q ? parseInt(q.textContent, 10) || null : null });
      }
      wasOpen = open; wasDone = done;
    }
    var o = new MutationObserver(check);
    o.observe(m, { attributes: true, attributeFilter: ["class"] });
    if (ok) o.observe(ok, { attributes: true, attributeFilter: ["hidden"] });
    check();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
})();
