/* Take Action page: ZIP code -> one step at a time. Email Governor-elect Becerra, call your Assemblymember and
   State Senator, then call the leaders of the Senate and Assembly. "Done" logs the step and moves on to the
   next one. The first box also signs them up; at the end a pop-up points to sapiensfirst.org/join. */
(function () {
  "use strict";
  const { API, cfg, send, log, errorText, districtsFor, otherDistricts, escapeHtml, toast } = window.CML;
  const loadedAt = Date.now();
  const L = window.LEGISLATORS;
  const SCRIPTS = window.CALL_SCRIPTS;
  const gov = cfg.governor || {};
  const elect = cfg.governorElect || {};
  const LEADERS = cfg.leaders || [];

  const form = document.getElementById("zip-form");
  const msg = document.getElementById("zip-msg");
  const results = document.getElementById("results");
  const view = document.getElementById("step-view");
  const stepTitle = document.getElementById("step-title");
  const stepBar = document.getElementById("step-bar");
  const backBtn = document.getElementById("step-back");
  const skipBtn = document.getElementById("step-skip");
  const beforeSession = new Date() < new Date(cfg.swearingIn);

  let pending = null; // the call someone tapped "Call now" for: { key, zip, at }
  // steps: the keys in order ("becerra", "assembly", "senate", "lead-<key>"). step: the index on screen;
  // steps.length means the finish screen.
  const state = {
    zip: "", name: "", districts: null, pick: { assembly: null, senate: null }, done: {},
    outOfState: false, homeState: "", steps: [], step: 0,
    email: { subject: elect.subject || "", body: "" },
  };

  // The first three digits of a ZIP code tell you the state. California is 900-961; anything else gets only the
  // Governor's call (with the out-of-state script) and the email. Unknown prefixes fall back to "[your state]".
  const ZIP3_STATES = [
    [5, 5, "New York"], [6, 7, "Puerto Rico"], [8, 8, "the U.S. Virgin Islands"], [9, 9, "Puerto Rico"],
    [10, 27, "Massachusetts"], [28, 29, "Rhode Island"], [30, 38, "New Hampshire"], [39, 49, "Maine"],
    [50, 54, "Vermont"], [55, 55, "Massachusetts"], [56, 59, "Vermont"], [60, 69, "Connecticut"],
    [70, 89, "New Jersey"], [100, 149, "New York"], [150, 196, "Pennsylvania"], [197, 199, "Delaware"],
    [200, 200, "Washington, D.C."], [201, 201, "Virginia"], [202, 205, "Washington, D.C."], [206, 219, "Maryland"],
    [220, 246, "Virginia"], [247, 268, "West Virginia"], [270, 289, "North Carolina"], [290, 299, "South Carolina"],
    [300, 319, "Georgia"], [320, 339, "Florida"], [341, 349, "Florida"], [350, 369, "Alabama"],
    [370, 385, "Tennessee"], [386, 397, "Mississippi"], [398, 399, "Georgia"], [400, 427, "Kentucky"],
    [430, 459, "Ohio"], [460, 479, "Indiana"], [480, 499, "Michigan"], [500, 528, "Iowa"],
    [530, 549, "Wisconsin"], [550, 567, "Minnesota"], [569, 569, "Washington, D.C."], [570, 577, "South Dakota"],
    [580, 588, "North Dakota"], [590, 599, "Montana"], [600, 629, "Illinois"], [630, 658, "Missouri"],
    [660, 679, "Kansas"], [680, 693, "Nebraska"], [700, 714, "Louisiana"], [716, 729, "Arkansas"],
    [730, 732, "Oklahoma"], [733, 733, "Texas"], [734, 749, "Oklahoma"], [750, 799, "Texas"],
    [800, 816, "Colorado"], [820, 831, "Wyoming"], [832, 838, "Idaho"], [840, 847, "Utah"],
    [850, 865, "Arizona"], [870, 884, "New Mexico"], [885, 885, "Texas"], [889, 898, "Nevada"],
    [900, 961, "California"], [967, 968, "Hawaii"], [970, 979, "Oregon"], [980, 994, "Washington"],
    [995, 999, "Alaska"],
  ];
  function stateForZip(zip) {
    const p = Number(zip.slice(0, 3));
    const hit = ZIP3_STATES.find(([lo, hi]) => p >= lo && p <= hi);
    return hit ? hit[2] : "";
  }

  const telHref = (phone) => "tel:+1" + phone.replace(/\D/g, "");
  const fill = (tpl, vars) => tpl.replace(/\{(\w+)\}/g, (m, k) => (vars[k] != null ? vars[k] : m));
  const leaderKey = (l) => "lead-" + l.key;
  const leaderFor = (key) => LEADERS.find((l) => leaderKey(l) === key);

  function title(chamber, m) {
    const base = chamber === "assembly" ? "Assemblymember" : "Senator";
    return m.new && beforeSession ? base + "-elect" : base;
  }

  function vars(official, title) {
    return { name: state.name || "[your name]", zip: state.zip, official, title };
  }

  function scriptBlock(id, text) {
    return `
      <div class="script-head">
        <span class="label">Your script</span>
        <button type="button" class="copy-btn" data-copy="${id}">Copy script</button>
      </div>
      <div class="script" id="${id}">${escapeHtml(text)}</div>`;
  }

  // ---------- the Governor's hours ----------
  // His office only takes calls weekdays 9-5 Pacific, and not on the state holidays listed in config.js.
  function governorClosedNow() {
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", weekday: "short", hour: "numeric", hourCycle: "h23" }).formatToParts(now);
      const day = parts.find((p) => p.type === "weekday").value;
      const hour = Number(parts.find((p) => p.type === "hour").value);
      const date = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
      return day === "Sat" || day === "Sun" || hour < 9 || hour >= 17 || (gov.holidays || []).includes(date);
    } catch (e) { return false; }
  }
  // After hours, the Governor's step shows his contact form instead, and it isn't logged as a call.
  // A call already marked done keeps its card.
  const govOpen = () => !governorClosedNow() || !!state.done.gov;

  // ---------- the steps ----------
  // The caller's own district in a chamber, or null when the ZIP didn't match one.
  function ownDistrict(chamber) {
    const options = state.districts ? state.districts[chamber] : [];
    return options.length ? Number(state.pick[chamber] || options[0][0]) : null;
  }
  const isOwn = (l) => ownDistrict(l.chamber) === l.district;

  function buildSteps() {
    const steps = elect.email ? ["becerra"] : [];
    if (state.outOfState) return steps;
    return steps.concat(["assembly", "senate"], LEADERS.filter((l) => !isOwn(l)).map(leaderKey));
  }

  // Steps that are logged when marked done: not the Governor after hours, and not a legislator step when the
  // ZIP didn't match a district (those have a "Next" button instead of "Done").
  function loggable(key) {
    if (key === "gov") return govOpen();
    if (key === "assembly" || key === "senate") return !!(state.districts && state.districts[key].length);
    return true;
  }

  function nextButton(key) {
    const mark = loggable(key) && !state.done[key];
    const already = state.done[key] ? `<span class="done-note"><span aria-hidden="true">✓</span> ${key === "becerra" ? "Sent" : "Called"}. Thank you!</span>` : "";
    return `<div class="call-actions step-actions">
      <button type="button" class="btn btn-red step-done" data-next="${key}" data-mark="${mark ? 1 : 0}">${mark ? (key === "becerra" ? "I sent my email" : "Done") : "Next"} <span aria-hidden="true">→</span></button>
      ${already}
    </div>`;
  }

  const callTip = `<p class="step-tip">Read the script or put it in your own words. You'll probably reach a staffer or voicemail, and both count.</p>`;

  // The Governor-elect: an email, written by the person, sent from their own email app or Gmail.
  function mailLinks() {
    const q = (o) => Object.entries(o).filter(([, v]) => v).map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&");
    const su = state.email.subject.trim(), body = state.email.body.trim();
    return {
      app: "mailto:" + elect.email + (su || body ? "?" + q({ subject: su, body }) : ""),
      gmail: "https://mail.google.com/mail/?view=cm&fs=1&" + q({ to: elect.email, su, body }),
    };
  }

  function emailCard() {
    const links = mailLinks();
    return `
    <article class="call-card email-card${state.done.becerra ? " done" : ""}" data-key="becerra">
      <div class="call-who" data-label="Email">
        <h3>${escapeHtml(elect.name)}</h3>
        <p class="role">${escapeHtml(elect.title || "Governor-elect")} of California</p>
        <a class="email-addr" href="mailto:${escapeHtml(elect.email)}" data-mail>${escapeHtml(elect.email)}</a>
        <button type="button" class="btn btn-gold btn-sm" data-copy-text="${escapeHtml(elect.email)}" data-copy-label="Email address copied">Copy email address</button>
      </div>
      <div class="call-body">
        <p class="email-how"><strong>Write two to three sentences</strong> asking Governor-elect Becerra, as soon as he enters office, to call a special session dedicated to AI safety, pass AB 1, SB 27, SB 11, and SB 13, and freeze frontier AI development.</p>
        <p class="step-tip"><strong>This page does not send your email.</strong> Open it in your email app or Gmail, press Send there, then come back and tap “I sent my email”.</p>
        <div class="email-form">
          <div class="field"><label for="em-to">To</label><input id="em-to" type="text" value="${escapeHtml(elect.email)}" readonly></div>
          <div class="field"><label for="em-subject">Subject</label><input id="em-subject" type="text" value="${escapeHtml(state.email.subject)}"></div>
          <div class="field"><label for="em-body">Your message</label><textarea id="em-body" rows="6" placeholder="Two or three sentences, in your own words.">${escapeHtml(state.email.body)}</textarea></div>
          <div class="email-actions">
            <a class="btn btn-gold btn-sm" id="em-app" href="${escapeHtml(links.app)}" data-mail data-need-body>Open in my email app</a>
            <a class="btn btn-outline btn-sm" id="em-gmail" href="${escapeHtml(links.gmail)}" target="_blank" rel="noopener" data-mail data-need-body>Open in Gmail</a>
            <button type="button" class="copy-btn" data-copy-body>Copy message</button>
          </div>
          <p class="form-msg" id="em-msg" role="status" aria-live="polite"></p>
        </div>
        ${nextButton("becerra")}
      </div>
    </article>`;
  }

  function legislatorCard(chamber) {
    const options = state.districts ? state.districts[chamber] : [];
    const label = chamber === "assembly" ? "Assembly" : "Senate";
    if (!options.length) {
      return `
      <article class="call-card" data-key="${chamber}">
        <div class="call-who" data-label="Call"><h3>Your ${label === "Assembly" ? "Assemblymember" : "State Senator"}</h3></div>
        <div class="call-body">
          <p class="note warn">We couldn't match ZIP code ${escapeHtml(state.zip)} to a California ${label} district.
          <a href="${cfg.findYourRepUrl}" target="_blank" rel="noopener">Look up your legislators by address</a>,
          then use the script below.</p>
          ${scriptBlock("script-" + chamber, fill(SCRIPTS.legislator, chamber === "assembly" ? vars("my Assemblymember", "the Assemblymember") : vars("my State Senator", "the Senator")))}
          ${nextButton(chamber)}
        </div>
      </article>`;
    }
    const district = state.pick[chamber] || options[0][0];
    const m = L[chamber][String(district)];
    const t = title(chamber, m);
    const official = `${t} ${m.name}`;
    const text = fill(SCRIPTS.legislator, vars(official, "the " + t));
    const role = (t.endsWith("-elect") ? t + ", " : "") + `${label} District ${district}`;

    let chips = "";
    if (options.length > 1) {
      chips = `<div class="chips" role="group" aria-label="Choose your ${label} district">
        <span class="label">Your ZIP crosses ${label} district lines. Pick yours:</span>
        ${options.map(([d], i) => `<button type="button" class="chip" data-chamber="${chamber}" data-district="${d}" aria-pressed="${d === district}">District ${d}${i === 0 ? " · most of your ZIP" : ""}</button>`).join("")}
        <a href="${cfg.findYourRepUrl}" target="_blank" rel="noopener">Not sure? Check by address</a>
      </div>`;
    }

    const notes = [];
    if (m.new && beforeSession) {
      const q = encodeURIComponent(`${m.name} California ${label} District ${district}`);
      const first = escapeHtml(m.name.split(" ")[0]);
      notes.push(`<p class="note">${escapeHtml(m.name)} hasn't been sworn in yet. Until then, this Capitol number reaches the outgoing member's office, so call once ${first} takes office, or reach ${first} now through <a href="https://www.google.com/search?q=${q}" target="_blank" rel="noopener">their campaign</a>.</p>`);
    }
    if (m.close) {
      notes.push(`<p class="note warn">This race is close: ${escapeHtml(m.name)} leads ${escapeHtml(m.runnerUp || "the runner-up")} by ${m.margin} points in the unofficial count. Results are certified December 11.</p>`);
    }
    if (m.note) notes.push(`<p class="note">${escapeHtml(m.note)}</p>`);
    const lead = LEADERS.find((l) => l.chamber === chamber && l.district === Number(district));
    if (lead) notes.push(`<p class="note">${escapeHtml(m.name)} is also the ${escapeHtml(lead.role)}, so there's no separate leadership call for ${chamber === "assembly" ? "the Assembly" : "the Senate"}.</p>`);

    const badges = [];
    if (m.new) badges.push(`<span class="badge">New member</span>`);
    if (m.close) badges.push(`<span class="badge close">Close race</span>`);

    return `
    <article class="call-card${state.done[chamber] ? " done" : ""}" data-key="${chamber}">
      <div class="call-who" data-label="Call">
        <h3>${escapeHtml(m.name)}</h3>
        <p class="role">${escapeHtml(role)}</p>
        ${badges.join("")}
        <a class="phone" href="${telHref(m.phone)}">${m.phone}</a>
        <a class="btn btn-gold btn-sm" href="${telHref(m.phone)}">Call now</a>
      </div>
      <div class="call-body">
        ${chips}
        ${notes.join("")}
        ${scriptBlock("script-" + chamber, text)}
        ${callTip}
        ${nextButton(chamber)}
      </div>
    </article>`;
  }

  function leaderCard(l) {
    const key = leaderKey(l);
    const text = fill(SCRIPTS.leader, Object.assign(vars(l.official, l.title), { role: l.role, house: l.chamber === "assembly" ? "the Assembly" : "the Senate" }));
    const note = isOwn(l) ? `<p class="note">${escapeHtml(l.name)} is also your ${l.chamber === "assembly" ? "Assemblymember" : "State Senator"}.</p>` : "";
    return `
    <article class="call-card${state.done[key] ? " done" : ""}" data-key="${key}">
      <div class="call-who" data-label="Call">
        <h3>${escapeHtml(l.name)}</h3>
        <p class="role">${escapeHtml(l.role)}</p>
        <a class="phone" href="${telHref(l.phone)}">${l.phone}</a>
        <a class="btn btn-gold btn-sm" href="${telHref(l.phone)}">Call now</a>
      </div>
      <div class="call-body">
        ${note}
        ${scriptBlock("script-" + key, text)}
        ${callTip}
        ${nextButton(key)}
      </div>
    </article>`;
  }

  function finishView() {
    const calls = state.steps.filter((k) => state.done[k] && k !== "becerra").length;
    const did = [];
    if (calls) did.push(`made ${calls} call${calls === 1 ? "" : "s"}`);
    if (state.done.becerra) did.push(`emailed ${escapeHtml(elect.title || "Governor-elect")} ${escapeHtml(elect.name)}`);
    return `
    <div class="step-finish">
      <img src="/action/assets/img/poppy.svg" alt="" width="64" height="64">
      <h3>Thank you!</h3>
      <p>${did.length ? `You ${did.join(" and ")}. ` : ""}Now ask two friends to do the same.</p>
      <button type="button" class="btn btn-gold" data-share>Share this page</button>
    </div>`;
  }

  function stepCard(key) {
    if (key === "becerra") return emailCard();
    if (key === "assembly" || key === "senate") return legislatorCard(key);
    return leaderCard(leaderFor(key));
  }

  // Out-of-state callers: explain why they only get the email.
  function renderNote() {
    const note = document.getElementById("results-note");
    note.hidden = !state.outOfState;
    if (!state.outOfState) return;
    note.innerHTML = `<strong>ZIP code ${escapeHtml(state.zip)} is ${state.homeState ? "in " + escapeHtml(state.homeState) : "outside California"}.</strong> Anyone in the U.S. can email Governor-elect Becerra, so you have one step. Only California residents can call California legislators.`;
  }

  let renderedOpen = null; // whether the Governor's office was open at the last render
  function render() {
    renderedOpen = !governorClosedNow();
    renderNote();
    const total = state.steps.length;
    const finished = state.step >= total;
    stepBar.innerHTML = state.steps.map((k, i) => `<span class="${[state.done[k] ? "done" : "", i === state.step ? "current" : ""].join(" ").trim()}"></span>`).join("");
    stepTitle.textContent = finished ? "All done" : `Step ${state.step + 1} of ${total}`;
    view.innerHTML = finished ? finishView() : stepCard(state.steps[state.step]);
    backBtn.hidden = state.step === 0;
    const key = state.steps[state.step];
    skipBtn.hidden = finished || !loggable(key) || !!state.done[key]; // "Next" already moves on for those
  }

  // Moves to step i (state.steps.length = the finish screen) and brings it into view.
  function goTo(i) {
    const wasFinished = state.step >= state.steps.length;
    state.step = Math.max(0, Math.min(i, state.steps.length));
    render();
    results.scrollIntoView({ behavior: "smooth", block: "start" });
    stepTitle.focus({ preventScroll: true });
    if (state.step >= state.steps.length && !wasFinished) promptSignup("All done. Thank you!");
  }

  // "Done": log it (once), then go to the next step.
  function markDone(key) {
    if (state.done[key]) return;
    state.done[key] = true;
    report("call", key);
  }
  function advance(key, mark) {
    if (mark) markDone(key);
    if (pending && pending.key === key) hideCheck();
    const i = state.steps.indexOf(key);
    goTo((i < 0 ? state.step : i) + 1);
  }

  // The first step not done yet (after a reload, pick up where they left off).
  function firstOpen() {
    const i = state.steps.findIndex((k) => !state.done[k]);
    return i < 0 ? state.steps.length : i;
  }

  // ---------- "I sent my email": confirm they pressed Send before it's counted ----------
  const sentDialog = document.getElementById("sent-dialog");
  function confirmSent() {
    if (typeof sentDialog.showModal !== "function") { // old browser without <dialog>
      if (window.confirm("Did you send your email from your own email? This page can't send your email for you.")) advance("becerra", true);
      return;
    }
    sentDialog.showModal();
  }
  sentDialog.addEventListener("click", (e) => {
    if (e.target === sentDialog || e.target.closest("[data-close]")) sentDialog.close();
    else if (e.target.closest("#sent-yes")) { sentDialog.close(); advance("becerra", true); }
  });

  // ---------- after the last step: a pop-up pointing to sapiensfirst.org/join ----------
  const signupDialog = document.getElementById("signup-dialog");
  let signupOffered = false; // once a visit

  // thanks: a toast, used instead of the pop-up once it has been shown this visit. eyebrow: the line above the
  // pop-up's heading.
  function promptSignup(thanks, eyebrow) {
    if (signupOffered) { toast(thanks); return; }
    signupOffered = true;
    if (typeof signupDialog.showModal !== "function") { // old browser without <dialog>: the join section below
      toast(thanks);
      document.getElementById("join").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    document.getElementById("signup-dialog-eyebrow").textContent = eyebrow || thanks;
    signupDialog.showModal();
  }
  // The X, "No thanks", "Close", or a backdrop click. Esc closes it natively.
  signupDialog.addEventListener("click", (e) => {
    if (e.target === signupDialog || e.target.closest("[data-close]")) signupDialog.close();
  });

  // Fill the sign-up forms with what the caller already typed, without overwriting anything they entered.
  // ---------- log: the calls table in Convex ----------
  // Records which office was contacted and when, nothing about the person. "Done" logs kind "call"; tapping
  // "Call now", the phone number, or opening the email logs kind "click".
  // Each is logged once per browser tab, so going back, tapping again, or reloading doesn't count twice.
  // Leadership calls log as their chamber and district with the leader's title in the Official column (e.g.
  // "Speaker Robert Rivas"). The Becerra email logs as Office "Governor", Official "Xavier Becerra (email)".
  const logged = new Set();
  function report(kind, key) {
    if (!API) return;
    const leader = leaderFor(key);
    let office, district = "", official, id;
    if (key === "gov") {
      office = "governor"; official = (gov.name || "").replace(/^Governor\s+/, ""); id = "governor:";
    } else if (key === "becerra") {
      office = "governor"; official = (elect.name || "Governor-elect") + " (email)"; id = "becerra";
    } else if (leader) {
      office = leader.chamber; district = String(leader.district); official = leader.official; id = key;
    } else {
      office = key; district = String(state.pick[key] || state.districts[key][0][0]); official = L[key][district].name; id = office + ":" + district;
    }
    id = (kind === "click" ? "cml-tapped:" : "cml-called:") + id;
    if (logged.has(id)) return;
    logged.add(id);
    try { if (sessionStorage.getItem(id)) return; sessionStorage.setItem(id, "1"); } catch (e) { /* storage blocked: still log */ }
    log("forms:addCall", { kind, office, district, official, elapsed: Date.now() - loadedAt });
  }

  // Steps already logged from this tab stay done if the page reloads (phones sometimes reload it while the
  // person is on a call). Uses the same keys report() sets.
  function restoreDone() {
    const was = (id) => { try { return !!sessionStorage.getItem(id); } catch (e) { return false; } };
    if (was("cml-called:governor:")) state.done.gov = true;
    if (was("cml-called:becerra")) state.done.becerra = true;
    ["assembly", "senate"].forEach((c) => {
      const d = ownDistrict(c);
      if (d && was(`cml-called:${c}:${d}`)) state.done[c] = true;
    });
    LEADERS.forEach((l) => { if (was("cml-called:" + leaderKey(l))) state.done[leaderKey(l)] = true; });
  }

  // ---------- ZIP code -> steps ----------
  function lookup(zip, name) {
    if (pending && pending.zip !== zip) hideCheck();
    state.zip = zip;
    state.name = name;
    const d = districtsFor(zip);
    state.homeState = stateForZip(zip);
    state.outOfState = !d && state.homeState !== "California";
    state.districts = d || { assembly: [], senate: [] };
    state.pick = { assembly: null, senate: null };
    msg.textContent = "";
    msg.className = "form-msg";
    // A new ZIP can mean different legislators: only this tab's log says whether those calls were made.
    // (The Governor, the email, and the leaders are the same for everyone, so they stay done.)
    delete state.done.assembly;
    delete state.done.senate;
    restoreDone();
    if (!d && !state.outOfState) {
      msg.className = "form-msg error";
      msg.innerHTML = `We couldn't find ZIP code ${escapeHtml(zip)} in California. You can still go through the steps below, or <a href="${cfg.findYourRepUrl}" target="_blank" rel="noopener">look up your legislators by address</a>.`;
    }
    state.steps = buildSteps();
    state.step = firstOpen();
    render();
    results.hidden = false;
    try { history.replaceState(null, "", "?zip=" + zip + "#results"); } catch (e) {}
    results.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // The first box: name (fills in the scripts), email, and ZIP code, all required. Get started signs them up.
  function fieldError(name, text) {
    form[name].setAttribute("aria-invalid", "true");
    msg.className = "form-msg error";
    msg.textContent = text;
    form[name].focus();
    return null;
  }
  function readForm() {
    form.querySelectorAll("input").forEach((i) => i.removeAttribute("aria-invalid"));
    const f = {
      first: form.first.value.trim(), last: form.last.value.trim(), email: form.email.value.trim(),
      zip: form.zip.value.trim(), website: form.website.value,
    };
    if (!f.first) return fieldError("first", "Please enter your first name.");
    if (!f.last) return fieldError("last", "Please enter your last name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return fieldError("email", "Please enter a valid email.");
    if (!/^\d{5}$/.test(f.zip)) return fieldError("zip", "Please enter a 5-digit ZIP code.");
    return f;
  }

  // Signs them up in the background while the steps open. A problem shows as a toast, since the box has
  // scrolled away by then.
  function signUp(f) {
    if (window.CML.joined || f.website) return; // website: the hidden honeypot field bots fill in
    const d = districtsFor(f.zip);
    send("forms:addSignup", {
      first: f.first, last: f.last, email: f.email, zip: f.zip,
      assembly: d && d.assembly[0] ? String(d.assembly[0][0]) : "",
      senate: d && d.senate[0] ? String(d.senate[0][0]) : "",
      otherDistricts: otherDistricts(d),
      page: "take-action.html#start",
      elapsed: Date.now() - loadedAt,
    }).then(() => {
      window.CML.joined = true;
      toast("You're on the list. Thank you!");
    }).catch((err) => toast(errorText(err)));
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = readForm();
    if (!f) return;
    signUp(f);
    lookup(f.zip, [f.first, f.last].filter(Boolean).join(" "));
  });

  backBtn.addEventListener("click", () => goTo(state.step - 1));
  skipBtn.addEventListener("click", () => goTo(state.step + 1));

  // ---------- clicks inside a step ----------
  async function copyText(text, done) {
    try { await navigator.clipboard.writeText(text); toast(done); }
    catch (err) { toast("Select the text to copy it"); }
  }

  results.addEventListener("click", async (e) => {
    const tel = e.target.closest('a[href^="tel:"]');
    if (tel) {
      const card = tel.closest(".call-card[data-key]");
      if (card) report("click", card.dataset.key); // counted in the Call Clicks tab, done or not
      if (card && !state.done[card.dataset.key]) showCheck(card.dataset.key, false);
      return; // the link itself still opens the phone app
    }
    const mail = e.target.closest("[data-mail]");
    if (mail) {
      if (mail.hasAttribute("data-need-body") && !state.email.body.trim()) {
        e.preventDefault();
        const m = document.getElementById("em-msg");
        m.className = "form-msg error";
        m.textContent = "Write your two or three sentences first.";
        document.getElementById("em-body").focus();
        return;
      }
      report("click", "becerra"); // counted in the Call Clicks tab
      const m = document.getElementById("em-msg");
      if (m && mail.hasAttribute("data-need-body")) {
        m.className = "form-msg ok";
        m.textContent = "Your email is ready in your email app. Press Send there, then tap “I sent my email” below.";
      }
      return; // the link itself opens the email app (or Gmail in a new tab)
    }
    const chip = e.target.closest(".chip");
    if (chip) {
      const key = state.steps[state.step];
      state.pick[chip.dataset.chamber] = Number(chip.dataset.district);
      state.steps = buildSteps(); // a different district can change whether a leader is your own legislator
      state.step = Math.max(0, state.steps.indexOf(key));
      render();
      const again = results.querySelector(`.chip[data-chamber="${chip.dataset.chamber}"][data-district="${chip.dataset.district}"]`);
      if (again) again.focus();
      return;
    }
    const copy = e.target.closest("[data-copy]");
    if (copy) return copyText(document.getElementById(copy.dataset.copy).innerText, "Script copied");
    const copyLit = e.target.closest("[data-copy-text]");
    if (copyLit) return copyText(copyLit.dataset.copyText, copyLit.dataset.copyLabel || "Copied");
    if (e.target.closest("[data-copy-body]")) {
      const t = state.email.body.trim();
      if (!t) { document.getElementById("em-body").focus(); return toast("Write your message first"); }
      return copyText(t, "Message copied");
    }
    const next = e.target.closest("[data-next]");
    if (next && next.dataset.next === "becerra" && next.dataset.mark === "1") return confirmSent();
    if (next) advance(next.dataset.next, next.dataset.mark === "1");
  });

  // Typing in the email form: keep what they wrote (it survives going back and forth) and update the links.
  results.addEventListener("input", (e) => {
    if (e.target.id === "em-subject") state.email.subject = e.target.value;
    else if (e.target.id === "em-body") state.email.body = e.target.value;
    else return;
    const links = mailLinks();
    const app = document.getElementById("em-app");
    const gmail = document.getElementById("em-gmail");
    if (app) app.href = links.app;
    if (gmail) gmail.href = links.gmail;
    const m = document.getElementById("em-msg");
    if (m && state.email.body.trim()) { m.textContent = ""; m.className = "form-msg"; }
  });

  // ---------- "Did you reach ...?" after tapping Call now ----------
  // People often tap Call now, talk, and never scroll back down to "Done", so the call isn't counted. A bar
  // appears as soon as they tap it, and asks "Did you reach ...?" when they come back from the phone app (or if
  // the page reloaded while they were away, which phones sometimes do). "I made the call" counts it and moves on.
  const check = document.getElementById("call-check");
  const checkText = document.getElementById("call-check-text");
  const checkSub = document.getElementById("call-check-sub");
  const PENDING = "cml-pending-call";
  let hiddenAt = 0;

  function officeName(key) {
    if (key === "gov") return "the Governor's office";
    const leader = leaderFor(key);
    if (leader) return leader.official + "'s office";
    const options = state.districts ? state.districts[key] : [];
    if (!options || !options.length) return "your legislator's office";
    const m = L[key][String(state.pick[key] || options[0][0])];
    return `${title(key, m)} ${m.name}'s office`;
  }

  function showCheck(key, back) {
    pending = { key, zip: state.zip, at: pending && pending.key === key ? pending.at : Date.now() };
    try { sessionStorage.setItem(PENDING, JSON.stringify(pending)); } catch (e) {}
    const office = escapeHtml(officeName(key));
    checkText.innerHTML = back ? `Did you reach <b>${office}</b>?` : `Calling <b>${office}</b>?`;
    checkSub.textContent = back ? "Voicemails count too." : "When you're done, tap “I made the call” so it gets counted.";
    check.classList.toggle("back", !!back);
    check.hidden = false;
  }

  // A call that can be marked done from the bar. The Governor counts even if the office closed while the
  // person was on the phone.
  const canMark = (key) => state.steps.includes(key) && key !== "becerra" && (key === "gov" || loggable(key));

  function hideCheck() {
    pending = null;
    check.hidden = true;
    check.classList.remove("back");
    try { sessionStorage.removeItem(PENDING); } catch (e) {}
  }

  document.getElementById("call-check-yes").addEventListener("click", () => {
    const key = pending && pending.key;
    hideCheck();
    if (!key || state.done[key] || !canMark(key)) return;
    if (state.steps[state.step] === key) advance(key, true);
    else { markDone(key); render(); toast("Call counted. Thank you!"); }
  });
  document.getElementById("call-check-no").addEventListener("click", hideCheck);

  // Back from the phone app: the page was hidden for more than a few seconds.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (pending && hiddenAt && Date.now() - hiddenAt > 3000 && !state.done[pending.key]) showCheck(pending.key, true);
    hiddenAt = 0;
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted && pending && !state.done[pending.key]) showCheck(pending.key, true);
  });

  // Swap the Governor's step when the office opens or closes while it's on screen (checked each minute, and
  // when the person comes back to the tab).
  function recheckHours() {
    if (!results.hidden && state.steps[state.step] === "gov" && renderedOpen !== null && renderedOpen !== !governorClosedNow()) render();
  }
  setInterval(recheckHours, 60 * 1000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) recheckHours(); });

  // ---------- "Who to contact": the steps, listed above the ZIP field ----------
  // The first steps by name, then the leaders as one line.
  (function renderWho() {
    const first = [];
    if (elect.email) first.push(`Email ${elect.title || "Governor-elect"} ${elect.name}`);
    first.push("Call your Assemblymember", "Call your State Senator");
    const item = (n, text) => `<li><span class="who-n" aria-hidden="true">${n}</span>${escapeHtml(text)}</li>`;
    const from = first.length + 1, to = first.length + LEADERS.length;
    document.getElementById("who-list").innerHTML = `<ol>${first.map((t, i) => item(i + 1, t)).join("")}${
      LEADERS.length ? item(from === to ? from : `${from}–${to}`, "Call the leaders of the Assembly and Senate") : ""}</ol>`;
  })();

  // Share (the finish screen)
  document.addEventListener("click", async (e) => {
    if (!e.target.closest("[data-share]")) return;
    const url = location.origin + location.pathname;
    const data = { title: "One email and four calls for AI safety in California", text: "Email Governor-elect Becerra and call your legislators: as soon as he takes office, he should call a special session on AI safety.", url };
    if (navigator.share) { try { await navigator.share(data); return; } catch (err) { return; } }
    try { await navigator.clipboard.writeText(url); toast("Link copied"); } catch (err) { toast(url); }
  });

  // Pre-fill from ?zip=.
  const z = new URLSearchParams(location.search).get("zip");
  if (z && /^\d{5}$/.test(z)) {
    form.zip.value = z;
    lookup(z, "");
  }

  // If the page reloaded while they were on the phone, ask about that call on the way back in.
  try {
    const saved = JSON.parse(sessionStorage.getItem(PENDING) || "null");
    if (saved && saved.zip === state.zip && Date.now() - saved.at < 60 * 60 * 1000 && canMark(saved.key) && !state.done[saved.key]) {
      pending = saved;
      showCheck(saved.key, true);
    } else if (saved) sessionStorage.removeItem(PENDING);
  } catch (e) { /* storage blocked or bad JSON: skip */ }
})();
