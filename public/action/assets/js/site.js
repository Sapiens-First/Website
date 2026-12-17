/* Shared behavior: nav, floating Take Action button, email sign-up, and the Convex backend helper. */
(function () {
  "use strict";
  const cfg = window.SITE_CONFIG || {};
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

  // The pages are served at /action without a .html suffix.
  function pageName() {
    const last = location.pathname.split("/").filter(Boolean).pop() || "index";
    const stem = (last === "action" ? "index" : last).replace(/\.html$/, "");
    return stem + ".html";
  }

  // ---------- backend: Convex, through its browser client (assets/js/vendor/convex.js) ----------
  // One live connection per page. Forms call mutations; the reports page subscribes to a query, so it updates
  // the moment data changes. Localhost talks to the dev deployment, never the live one.
  const convexUrl = isLocal ? cfg.devConvexUrl : cfg.convexUrl;
  let client = null;
  try {
    if (convexUrl && window.convex) client = new window.convex.ConvexClient(convexUrl);
  } catch (e) { console.error("Couldn't connect to Convex", e); }
  const API = !!client; // true when the forms can be sent

  // Runs a mutation from convex/forms.ts. Resolves with { ok: true, ... }; throws with the backend's readable
  // message if it said no. Gives up waiting after 15 s (the client keeps retrying while offline; if it gets
  // through later, a repeat sign-up is just skipped as a duplicate).
  async function send(name, args) {
    if (!client) throw new Error("not-configured");
    let timer;
    const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("timeout")), 15000); });
    let res;
    try { res = await Promise.race([client.mutation(name, args), timeout]); }
    catch (e) { console.error(e); throw new Error("failed"); }
    finally { clearTimeout(timer); }
    if (!res || !res.ok) throw new Error((res && res.error) || "failed");
    return res;
  }

  // Fire-and-forget version for call logs: no waiting, no error shown.
  function log(name, args) {
    if (client) client.mutation(name, args).catch((e) => console.warn(e));
  }

  // Subscribes to a query from convex/forms.ts: onData runs now and again whenever the result changes.
  // Returns a function that stops the subscription.
  function watch(name, args, onData, onError) {
    if (!client) { if (onError) onError(new Error("not-configured")); return () => {}; }
    return client.onUpdate(name, args, onData, onError || ((e) => console.error(e)));
  }

  function errorText(err) {
    if (err && err.message === "not-configured") return "This form isn't connected yet. Please try again soon.";
    if (err && /^[A-Z]/.test(err.message || "")) return err.message;  // readable message from the backend
    return "Something went wrong. Please check your connection and try again.";
  }

  // ---------- ZIP lookup ----------
  function districtsFor(zip) {
    const d = (window.ZIP_DISTRICTS || {})[zip];
    if (!d) return null;
    return { assembly: d.a || [], senate: d.s || [] };
  }

  // For a ZIP that crosses district lines: the districts other than the main one, e.g. "AD 42, 44; SD 27".
  function otherDistricts(d) {
    if (!d) return "";
    const parts = [];
    if (d.assembly.length > 1) parts.push("AD " + d.assembly.slice(1).map((x) => x[0]).join(", "));
    if (d.senate.length > 1) parts.push("SD " + d.senate.slice(1).map((x) => x[0]).join(", "));
    return parts.join("; ");
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function toast(msg) {
    let t = document.querySelector(".toast");
    if (!t) {
      t = document.createElement("div");
      t.className = "toast";
      t.setAttribute("role", "status");
    }
    // An open pop-up covers the rest of the page, so the toast goes inside it while one is open.
    const host = document.querySelector("dialog[open]") || document.body;
    if (t.parentElement !== host) host.appendChild(t);
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._h);
    t._h = setTimeout(() => t.classList.remove("show"), 2200);
  }

  // joined: signed up during this page view. Nothing is remembered after the page is closed or reloaded.
  window.CML = { API, cfg, send, log, watch, errorText, districtsFor, otherDistricts, escapeHtml, toast, joined: false };

  // ---------- nav ----------
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) { nav.classList.remove("open"); toggle.setAttribute("aria-expanded", "false"); }
    });
  }

  // ---------- footer org line ----------
  document.querySelectorAll("[data-org]").forEach((el) => {
    if (cfg.orgName) el.textContent = "A project of " + cfg.orgName + ".";
    else el.remove();
  });
  document.querySelectorAll("[data-report-link]").forEach((a) => { if (cfg.reportUrl) a.href = cfg.reportUrl; });
  document.querySelectorAll("[data-press-link]").forEach((a) => { if (cfg.pressReleaseUrl) a.href = cfg.pressReleaseUrl; });
  document.querySelectorAll("[data-join-link]").forEach((a) => { if (cfg.joinUrl) a.href = cfg.joinUrl; });

  // ---------- floating "Take action" button (home page) ----------
  // Shows whenever none of the big "Take action" buttons is on screen; hides over the sign-up
  // section and footer so it never covers the form.
  const floatCta = document.querySelector(".float-cta");
  if (floatCta && "IntersectionObserver" in window) {
    const inView = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => inView.set(e.target, e.isIntersecting));
      floatCta.classList.toggle("show", ![...inView.values()].some(Boolean));
    });
    [...document.querySelectorAll(".cta-xl"), document.getElementById("join"), document.querySelector(".site-footer")]
      .filter(Boolean).forEach((el) => io.observe(el));
  }

  // ---------- email sign-up ----------
  function showJoined(form, first, focus) {
    const done = form.parentElement.querySelector(".join-done");
    if (!done) {
      const m = form.querySelector(".form-msg");
      m.className = "form-msg ok";
      m.textContent = "You're on the list. Thank you!";
      form.reset();
      return;
    }
    form.hidden = true;
    done.hidden = false;
    const name = done.querySelector("[data-first]");
    if (name) name.textContent = first || "";
    const wrap = done.querySelector("[data-first-wrap]");
    if (wrap) wrap.hidden = !first;
    if (focus) done.focus();
  }
  window.CML.showJoined = showJoined;

  const loadedAt = Date.now();
  document.querySelectorAll("form[data-signup]").forEach((form) => {
    const msg = form.querySelector(".form-msg");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      const first = (data.first || "").trim();
      const last = (data.last || "").trim();
      const email = (data.email || "").trim();
      const zip = (data.zip || "").trim();
      const bad = [];
      form.querySelectorAll("input").forEach((i) => i.removeAttribute("aria-invalid"));
      if (!first) bad.push(["first", "your first name"]);
      if (!last) bad.push(["last", "your last name"]);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) bad.push(["email", "a valid email"]);
      if (!/^\d{5}$/.test(zip)) bad.push(["zip", "a 5-digit ZIP code"]);
      if (bad.length) {
        bad.forEach(([f]) => form.querySelector(`[name="${f}"]`).setAttribute("aria-invalid", "true"));
        msg.className = "form-msg error";
        msg.textContent = "Please enter " + bad.map((b) => b[1]).join(", ") + ".";
        form.querySelector(`[name="${bad[0][0]}"]`).focus();
        return;
      }
      if (data.website) return; // honeypot: bots fill hidden fields
      const d = districtsFor(zip);
      const btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      const label = btn.textContent;
      btn.textContent = "Joining…";
      msg.className = "form-msg";
      msg.textContent = "";
      try {
        await send("forms:addSignup", {
          first, last, email, zip,
          assembly: d && d.assembly[0] ? String(d.assembly[0][0]) : "",
          senate: d && d.senate[0] ? String(d.senate[0][0]) : "",
          otherDistricts: otherDistricts(d),
          page: pageName() + (form.dataset.source ? "#" + form.dataset.source : ""),
          website: data.website || "",
          elapsed: Date.now() - loadedAt,
        });
        window.CML.joined = true;
        // Every sign-up form on the page flips to its thank-you state.
        document.querySelectorAll("form[data-signup]").forEach((f) => showJoined(f, first, f === form));
        document.dispatchEvent(new CustomEvent("cml:joined", { detail: { first } }));
      } catch (err) {
        msg.className = "form-msg error";
        msg.textContent = errorText(err);
      } finally {
        btn.disabled = false;
        btn.textContent = label;
      }
    });
  });
})();
