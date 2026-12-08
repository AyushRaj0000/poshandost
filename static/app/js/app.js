/* PoshanSetu — UI controller. Vanilla JS, no build step, stays tiny for 2 GB phones. */
(function () {
  "use strict";
  var t = I18N.t, S = Store.S;
  var app = document.getElementById("app");

  /* ------------------------------------------------------------ performance mode */
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function autoLite() {
    var dm = navigator.deviceMemory, hc = navigator.hardwareConcurrency;
    return (dm && dm <= 2) || (hc && hc <= 4 && /Android/i.test(navigator.userAgent));
  }
  function applyLite() {
    var pref = localStorage.getItem("ps_lite");
    var on = pref === null ? autoLite() : pref === "1";
    if (/[?&]lite=1/.test(location.search)) on = true;
    document.body.classList.toggle("lite", !!on);
    return !!on;
  }
  var lite = applyLite();

  /* ------------------------------------------------------------ icons */
  var P = {
    home: '<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4"/>',
    chart: '<path d="M12 20V10M18 20V4M6 20v-4"/>',
    vol: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    back: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10a7 7 0 0 1-14 0M12 17v5"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20z"/>',
    cloud: '<path d="M18 10h-1.3A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>',
    sync: '<path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.5 9a9 9 0 0 1 14.9-3.4L23 10M1 14l4.6 4.4A9 9 0 0 0 20.5 15"/>',
    alert: '<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
    scale: '<path d="M12 3v18M5 7h14M5 7l-3 8a4 4 0 0 0 6 0zM19 7l-3 8a4 4 0 0 0 6 0z"/>',
    spoon: '<path d="M7 2c-2 0-3 2-3 5s1 5 3 5v10M7 12c2 0 3-2 3-5S9 2 7 2M17 2v20M17 2c2 2 3 6 0 10"/>',
    drop: '<path d="M12 2.7C8 8 5 11 5 14.5a7 7 0 0 0 14 0C19 11 16 8 12 2.7z"/>',
    house: '<path d="M3 11l9-8 9 8M5 10v11h14V10M10 21v-6h4v6"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.3-4.3"/>',
    chev: '<path d="M9 18l6-6-6-6"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.3 2 8 0 5.5-4.8 10-10 10zM2 21c0-3 1.9-5.5 6-7"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    bolt: '<path d="M13 2L3 14h9l-1 8 10-12h-9z"/>'
  };
  function ico(n, cls) { return '<svg class="ic ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || "") + "</svg>"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function initial(name) { return esc(Array.from(name || "?")[0]); }
  var LOGO = '<svg viewBox="0 0 64 64"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f0802f"/><stop offset="1" stop-color="#7a1a2e"/></linearGradient></defs><path d="M32 4C22 18 12 28 12 40a20 20 0 0 0 40 0C52 28 42 18 32 4z" fill="url(#lg)"/><path d="M22 43c4-9 11-11 21-10-1 11-9 17-21 10z" fill="#fff" opacity=".95"/></svg>';

  /* ------------------------------------------------------------ routing */
  var route = { name: "login", id: null };
  var prevName = null;
  var ROLE_HOME = { aww: "today", supervisor: "dashboard", cdpo: "dashboard" };
  function role() { return (S.profile && S.profile.role) || "aww"; }
  function isAww() { return role() === "aww"; }
  function tabs() {
    return isAww()
      ? [["today", "home", "nav.today"], ["children", "users", "nav.children"], ["attendance", "cal", "nav.attendance"], ["dashboard", "chart", "nav.dashboard"]]
      : [["dashboard", "chart", "nav.dashboard"], ["children", "users", "nav.children"], ["settings", "sliders", "nav.settings"]];
  }
  function tabIndex(name) { var tb = tabs(); for (var i = 0; i < tb.length; i++) if (tb[i][0] === name) return i; return -1; }
  function parseRoute() {
    var h = (location.hash || "").replace(/^#\/?/, "").split("/");
    var r = { name: h[0] || "", id: h[1] ? decodeURIComponent(h[1]) : null };
    if (!S.token) return { name: "login" };
    var valid = ["today", "children", "attendance", "dashboard", "settings", "child", "visit"];
    if (valid.indexOf(r.name) < 0) r.name = ROLE_HOME[role()];
    if (!isAww() && (r.name === "today" || r.name === "attendance")) r.name = "dashboard";
    if (!isAww() && r.name === "visit") r.name = "child";
    return r;
  }
  var lastTap = null;
  function go(hash, ev) {
    if (ev && ev.clientX != null) lastTap = { x: ev.clientX, y: ev.clientY };
    if (location.hash === hash) { render(); return; }
    location.hash = hash;
  }
  window.addEventListener("hashchange", function () { render(); });

  /* ------------------------------------------------------------ helpers */
  function toast(msg) {
    var el = document.createElement("div");
    el.className = "toast"; el.textContent = msg; app.appendChild(el);
    requestAnimationFrame(function () { el.classList.add("show"); });
    setTimeout(function () { el.classList.remove("show"); setTimeout(function () { el.remove(); }, 500); }, 2400);
  }
  function success() {
    var el = document.createElement("div");
    el.className = "success";
    el.innerHTML = '<div class="drop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg></div>';
    app.appendChild(el);
    if (navigator.vibrate) navigator.vibrate(30);
    setTimeout(function () { el.remove(); }, 1200);
  }
  function wipe(cb) {
    if (lite || reduce) { cb(); return; }
    var r = app.getBoundingClientRect();
    var x = lastTap ? lastTap.x - r.left : r.width / 2, y = lastTap ? lastTap.y - r.top : r.height - 40;
    var w = document.createElement("div");
    w.className = "wipe"; w.style.setProperty("--x", x + "px"); w.style.setProperty("--y", y + "px");
    app.appendChild(w); void w.offsetWidth; w.classList.add("in");
    setTimeout(function () { cb(); w.classList.add("out"); setTimeout(function () { w.remove(); }, 450); }, 300);
  }
  function fmtDate(d) {
    try { return d.toLocaleDateString(I18N.langInfo().locale, { weekday: "long", day: "numeric", month: "long" }); } catch (e) { return d.toDateString(); }
  }
  function monthName(iso) {
    try { return new Date(iso + "T00:00:00").toLocaleDateString(I18N.langInfo().locale, { month: "short" }); } catch (e) { return iso.slice(5, 7); }
  }
  function lvl(c) { return c.risk.level; }
  function topReasons(c, n) { return (c.risk.reasons || []).slice(0, n || 2).map(I18N.reasonText); }
  function speak(text) {
    if (!("speechSynthesis" in window)) { toast(t("toast.tts.none")); return; }
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text), li = I18N.langInfo();
      u.lang = li.tts; u.rate = 0.9;
      var voices = speechSynthesis.getVoices() || [];
      var v = voices.filter(function (x) { return x.lang && x.lang.toLowerCase().indexOf(li.code) === 0; })[0];
      if (v) u.voice = v;
      speechSynthesis.speak(u);
    } catch (e) { toast(t("toast.tts.none")); }
  }
  function adviceText(c) {
    return c.name + ". " + topReasons(c, 3).join(". ") + ". " + I18N.actionText(c.risk.action);
  }
  var remote = { list: null, detail: {}, loading: {} };
  function getChild(id) {
    var c = Store.child(id);
    if (c) return c;
    return remote.detail[id] || null;
  }
  function allKids() { return isAww() ? S.children : (remote.list || []); }

  /* ------------------------------------------------------------ views */
  var views = {};

  /* ---- login ---- */
  views.login = function () {
    var langs = I18N.LANGS.map(function (l) { return '<button type="button" class="chip' + (l.code === I18N.getLang() ? " on" : "") + '" data-act="lang" data-v="' + l.code + '">' + l.label + "</button>"; }).join("");
    return '<section class="view login no-tabs"><div class="blobs"><i></i><i></i><i></i><i></i></div>' +
      '<div style="position:relative;z-index:1;display:flex;flex-direction:column;flex:1">' +
      '<div class="logo">' + LOGO + "</div><h1>" + t("app.name") + '</h1><p class="tag">' + t("app.tag") + "</p>" +
      '<div class="langrow">' + langs + "</div>" +
      '<form id="loginForm" class="rise" style="--d:2" autocomplete="on"><h2>' + t("login.title") + '</h2><p class="sub">' + t("login.sub") + "</p>" +
      '<label class="field"><span>' + t("login.user") + '</span><input name="u" autocomplete="username" autocapitalize="none" required></label>' +
      '<label class="field"><span>' + t("login.pass") + '</span><input name="p" type="password" autocomplete="current-password" required></label>' +
      '<div class="err" id="loginErr"></div>' +
      '<button class="btn primary block" type="submit">' + t("login.btn") + "</button></form>" +
      (window.PS_DEMO ? '<p class="demo">' + t("login.demo") + "</p>" : "") + "</div></section>";
  };

  /* ---- today ---- */
  function syncPill() {
    var n = S.queue.length, cls = "pill", label;
    if (S.syncing) { cls += " spin"; label = t("sync.pending", { n: n }); }
    else if (!navigator.onLine || !S.online) { cls += " off"; label = n ? t("sync.pending", { n: n }) : t("sync.offline"); }
    else if (n) { label = t("sync.pending", { n: n }); cls += " off"; }
    else label = t("sync.online");
    return '<button class="' + cls + '" data-act="sync" id="syncPill"><span class="dot"></span>' + esc(label) + "</button>";
  }
  function wave(fill) {
    return '<svg viewBox="0 0 200 100" preserveAspectRatio="none"><path fill="' + fill + '" d="M0 10Q25 0 50 10T100 10T150 10T200 10V100H0Z"/></svg>';
  }
  function vcard(c, i) {
    var reasons = topReasons(c, 2).map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("");
    return '<article class="vcard lv-' + lvl(c) + ' rise" style="--d:' + (i + 2) + '">' +
      '<div class="head"><div class="avatar">' + initial(c.name) + '</div><div><div class="nm">' + esc(c.name) + '</div><div class="meta">' + I18N.ageText(c.age_months) + "</div></div><div class=\"num\">" + (i + 1) + "</div></div>" +
      '<div style="margin-top:10px"><span class="badge">' + t("level." + lvl(c)) + "</span></div>" +
      '<div class="why"><b>' + t("card.reason") + ":</b><ul>" + reasons + "</ul></div>" +
      (c._provisional ? '<div class="prov">' + t("p.provisional") + "</div>" : "") +
      '<div class="act">' + ico("bolt") + "<span>" + t("card.action") + ": " + esc(I18N.actionText(c.risk.action)) + "</span></div>" +
      '<div class="btns"><button class="btn ghost" data-act="listen" data-id="' + esc(c.id) + '" aria-label="' + t("card.listen") + '">' + ico("vol") + t("card.listen") + "</button>" +
      '<button class="btn primary" data-act="visit" data-id="' + esc(c.id) + '">' + ico("check") + t("card.log") + "</button></div>" +
      '<button class="btn sm ghost block" style="margin-top:10px" data-act="open" data-id="' + esc(c.id) + '">' + t("card.open") + "</button></article>";
  }
  views.today = function (soft) {
    var tl = Store.todayList(3), cn = Store.counts();
    var pct = cn.total ? Math.round(cn.green * 100 / cn.total) : 100;
    var cards = tl.top.map(vcard).join("");
    var more = tl.pending - tl.top.length;
    var name = (S.profile && S.profile.name) || "";
    return '<section class="view"><div class="hero"><div class="blobs"><i></i><i></i><i></i><i></i></div>' +
      '<div class="top">' + syncPill() + '<button class="iconbtn" data-go="#/settings" aria-label="' + t("nav.settings") + '">' + ico("sliders") + "</button></div>" +
      '<div class="date" style="margin-top:12px">' + esc(fmtDate(new Date())) + "</div><h1>" + t("today.hello", { name: esc(name) }) + "</h1>" +
      '<div class="row2"><div class="gauge" data-pct="' + pct + '" style="--lvl:' + (soft ? 100 - pct : 100) + '%"><div class="water">' + wave("rgba(255,255,255,.55)") + wave("rgba(255,255,255,.35)") + '</div><div class="num"><div>' + pct + '%<small>' + t("today.okpct") + "</small></div></div></div>" +
      '<div class="cnts"><div class="cnt"><i style="background:#ff7b8a"></i><b>' + cn.red + "</b>" + t("level.red") + '</div><div class="cnt"><i style="background:#ffd166"></i><b>' + cn.yellow + "</b>" + t("level.yellow") + '</div><div class="cnt"><i style="background:#5df29a"></i><b>' + cn.green + "</b>" + t("level.green") + "</div></div></div></div>" +
      '<div class="sec"><h2>' + t("today.title", { n: Math.max(1, tl.top.length) }) + "</h2><small>" + (tl.done ? t("today.done", { n: tl.done }) : "") + "</small></div>" +
      (cards || '<div class="empty rise"><div class="big">' + ico("leaf").replace('class="ic ', 'style="width:48px;height:48px;color:#1f8a6a" class="ic ') + "</div><h3>" + t("today.empty.t") + "</h3><p>" + t("today.empty.d") + "</p></div>") +
      (more > 0 ? '<button class="row" data-act="filter" data-v="risk" style="width:calc(100% - 32px);margin:0 16px"><div class="grow"><div class="nm">' + t("today.more", { n: more }) + '</div></div>' + ico("chev", "chev") + "</button>" : "") +
      "</section>";
  };

  /* ---- children ---- */
  var filter = "all", query = "";
  function childRow(c) {
    var sub = lvl(c) === "green" ? t("level.green") : topReasons(c, 1)[0] || t("level." + lvl(c));
    return '<button class="row lv-' + lvl(c) + '" data-act="open" data-id="' + esc(c.id) + '"><div class="avatar">' + initial(c.name) + '</div>' +
      '<div class="grow"><div class="nm">' + esc(c.name) + '</div><div class="sub">' + I18N.ageText(c.age_months) + " · " + esc(sub) + "</div></div>" +
      (c._local ? ico("cloud") : "") + '<span class="badge" style="padding:0 10px">' + t("level." + lvl(c)).split(" ")[0] + "</span></button>";
  }
  function filteredKids() {
    var q = query.trim().toLowerCase();
    return allKids().filter(function (c) {
      if (filter === "risk" && lvl(c) === "green") return false;
      if (["red", "yellow", "green"].indexOf(filter) >= 0 && lvl(c) !== filter) return false;
      return !q || c.name.toLowerCase().indexOf(q) >= 0;
    }).sort(function (a, b) { var R = { red: 2, yellow: 1, green: 0 }; return (R[lvl(b)] - R[lvl(a)]) || (b.risk.score - a.risk.score) || (a.name > b.name ? 1 : -1); });
  }
  function listHtml() {
    var kids = filteredKids();
    if (!kids.length) return '<p class="muted" style="text-align:center;padding:40px 20px">' + t("children.none") + "</p>";
    return kids.map(childRow).join("");
  }
  views.children = function () {
    if (!isAww() && !remote.list && !remote.loading.list) {
      remote.loading.list = true;
      Store.api("children").then(function (r) { remote.list = r.children; }).catch(function () { remote.list = []; }).then(function () { remote.loading.list = false; if (route.name === "children") softRender(); });
    }
    var f = [["all", "filter.all"], ["risk", "level.red"], ["red", "level.red"], ["yellow", "level.yellow"], ["green", "level.green"]];
    f.splice(1, 1);
    var chips = f.map(function (x) { return '<button class="chip dark' + (filter === x[0] ? " on" : "") + '" data-act="filter" data-v="' + x[0] + '">' + t(x[1]) + "</button>"; }).join("");
    return '<section class="view"><div class="topbar"><h1>' + t("children.title") + "</h1></div>" +
      '<div class="search">' + ico("search") + '<input id="q" type="search" placeholder="' + t("children.search") + '" value="' + esc(query) + '" autocomplete="off"></div>' +
      '<div class="filters">' + chips + '</div><div id="list">' + listHtml() + "</div>" +
      (isAww() ? '<button class="fab" data-act="add" aria-label="' + t("children.add") + '">' + ico("plus") + "</button>" : "") + "</section>";
  };

  /* ---- attendance ---- */
  views.attendance = function () {
    var kids = S.children.slice().sort(function (a, b) { return a.name > b.name ? 1 : -1; });
    var p = 0, a = 0, u = 0;
    kids.forEach(function (c) { var s = Store.attendanceToday(c); if (s === true) p++; else if (s === false) a++; else u++; });
    var rows = kids.map(function (c) {
      var s = Store.attendanceToday(c);
      var cls = s === true ? "on" : s === false ? "no" : "";
      return '<div class="row attrow lv-' + lvl(c) + '"><div class="avatar">' + initial(c.name) + '</div><div class="grow"><div class="nm">' + esc(c.name) + '</div><div class="sub">' + I18N.ageText(c.age_months) + ' · <span class="st" style="color:' + (s === true ? "var(--ok)" : s === false ? "var(--red)" : "var(--muted)") + '">' + (s === true ? t("att.present") : s === false ? t("att.absent") : "—") + "</span></div></div>" +
        '<button class="sw ' + cls + '" data-act="att" data-id="' + esc(c.id) + '" aria-label="' + esc(c.name) + '"><i></i></button></div>';
    }).join("");
    return '<section class="view"><div class="topbar"><h1>' + t("att.title") + "</h1></div>" +
      '<div class="attbar"><div class="info">' + t("att.sub", { p: p, a: a, u: u }) + '</div><button class="btn sm green" data-act="attall">' + ico("check") + t("att.all") + "</button></div>" + (rows || '<p class="muted" style="text-align:center;padding:40px">' + t("children.none") + "</p>") + "</section>";
  };

  /* ---- child profile ---- */
  function chartSvg(c) {
    var pts = (c.growth || []).filter(function (g) { return g.weight != null; });
    if (pts.length < 2) return '<p class="muted">' + t("p.none") + "</p>";
    var W = 320, H = 150, pad = 26;
    var ws = pts.map(function (p) { return p.weight; }), mn = Math.min.apply(null, ws), mx = Math.max.apply(null, ws);
    if (mx - mn < 0.4) { mx += 0.3; mn -= 0.3; }
    var t0 = new Date(pts[0].date).getTime(), t1 = new Date(pts[pts.length - 1].date).getTime() || t0 + 1;
    function X(d) { return pad + (t1 === t0 ? 0.5 : (new Date(d).getTime() - t0) / (t1 - t0)) * (W - pad * 2); }
    function Y(w) { return H - 30 - (w - mn) / (mx - mn) * (H - 62); }
    var line = pts.map(function (p, i) { return (i ? "L" : "M") + X(p.date).toFixed(1) + " " + Y(p.weight).toFixed(1); }).join("");
    var area = line + "L" + X(pts[pts.length - 1].date).toFixed(1) + " " + (H - 24) + "L" + X(pts[0].date).toFixed(1) + " " + (H - 24) + "Z";
    var dots = pts.map(function (p, i) {
      var last = i === pts.length - 1;
      return '<circle class="' + (last ? "last" : "") + '" cx="' + X(p.date).toFixed(1) + '" cy="' + Y(p.weight).toFixed(1) + '" r="' + (last ? 7 : 5) + '" fill="' + (last ? "#e0651c" : "#1f8a6a") + '" stroke="#fff" stroke-width="2.5"/>' +
        '<text x="' + X(p.date).toFixed(1) + '" y="' + (Y(p.weight) - 12).toFixed(1) + '" font-size="12" font-weight="800" text-anchor="middle" fill="#1c2230">' + p.weight + "</text>" +
        '<text x="' + X(p.date).toFixed(1) + '" y="' + (H - 6) + '" font-size="11" text-anchor="middle" fill="#667085">' + monthName(p.date) + "</text>";
    }).join("");
    return '<svg class="chart" viewBox="0 0 ' + W + " " + H + '"><defs><linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f8a6a" stop-opacity=".3"/><stop offset="1" stop-color="#1f8a6a" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + area + '" fill="url(#gA)"/><path class="line" d="' + line + '" fill="none" stroke="#1f8a6a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>' + dots + "</svg>";
  }
  function attDots(c) {
    var map = {}; (c.attendance || []).forEach(function (a) { map[a.date] = a.present; });
    var out = [];
    for (var i = 13; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i); var k = Store.ymd(d);
      out.push('<i class="' + (map[k] === true ? "p" : map[k] === false ? "a" : "") + '"></i>');
    }
    return '<div class="dots">' + out.join("") + "</div>";
  }
  views.child = function () {
    var c = getChild(route.id);
    if (!c) {
      if (!isAww() && !remote.loading[route.id]) {
        remote.loading[route.id] = true;
        Store.api("children/" + route.id).then(function (d) { remote.detail[route.id] = d; }).catch(function () {}).then(function () { remote.loading[route.id] = false; if (route.name === "child") softRender(); });
      }
      return '<section class="view no-tabs"><div class="topbar"><button class="iconbtn dark" data-act="back">' + ico("back") + "</button></div><p class=\"muted\" style=\"text-align:center;padding:60px\">…</p></section>";
    }
    var L = lvl(c), rw = isAww();
    var reasons = (c.risk.reasons || []).map(function (r) { return "<li>" + esc(I18N.reasonText(r)) + "</li>"; }).join("");
    var stages = ["flagged", "visited", "referred", "recovered"];
    var cs = c.case, caseHtml = "";
    if (cs) {
      var ci = stages.indexOf(cs.stage);
      caseHtml = '<div class="card rise" style="--d:2"><h3>' + t("p.case") + '</h3><div class="steps">' + stages.map(function (s, i) { return '<div class="s ' + (i < ci ? "done" : i === ci ? "cur" : "") + '">' + t("stage." + s) + "</div>"; }).join("") + "</div>" +
        (cs.escalation !== "aww" ? '<div class="escnote hot">' + t("esc." + cs.escalation) + " · " + t("case.idle", { n: cs.idle_days }) + "</div>" : cs.idle_days >= 7 ? '<div class="escnote">' + t("case.idle", { n: cs.idle_days }) + "</div>" : "") + "</div>";
    }
    var rations = (c.rations || []).slice(0, 3).map(function (r) { return '<span class="mchip ' + (r.collected ? "y" : "n") + '">' + monthName(r.month) + " · " + (r.collected ? t("ration.yes") : t("ration.no")) + "</span>"; }).join("") || '<span class="muted">' + t("p.none") + "</span>";
    var visits = (c.visits || []).slice(0, 4).map(function (v) { return '<div class="it"><span>' + v.date.slice(5) + '</span><b>' + t("out." + v.outcome) + "</b></div>"; }).join("") || '<span class="muted">' + t("p.none") + "</span>";
    var phone = c.phone ? '<a class="iconbtn" href="tel:' + esc(c.phone) + '" aria-label="call">' + ico("phone") + "</a>" : "";
    var quick = rw ? '<div class="card rise" style="--d:1"><h3>' + t("p.quick") + '</h3><div class="qgrid">' +
      '<button class="q wide" data-act="visit" data-id="' + esc(c.id) + '">' + ico("house") + t("p.visit") + "</button>" +
      '<button class="q" data-act="sheet" data-v="measure" data-id="' + esc(c.id) + '">' + ico("scale") + t("p.measure") + "</button>" +
      '<button class="q o" data-act="sheet" data-v="ration" data-id="' + esc(c.id) + '">' + ico("spoon") + t("p.ration") + "</button>" +
      '<button class="q y" data-act="sheet" data-v="sick" data-id="' + esc(c.id) + '">' + ico("drop") + t("p.sick") + "</button>" +
      '<button class="q b" data-act="sheet" data-v="family" data-id="' + esc(c.id) + '">' + ico("users") + t("p.family") + "</button></div></div>" : "";
    return '<section class="view no-tabs"><div class="phead lv-' + L + '"><div class="blobs"><i></i><i></i><i></i><i></i></div>' +
      '<div class="nav"><button class="iconbtn" data-act="back" aria-label="' + t("back") + '">' + ico("back") + "</button>" + phone + "</div>" +
      "<h1>" + esc(c.name) + '</h1><div class="meta">' + I18N.ageText(c.age_months) + (c.mother_name ? " · " + t("p.mother") + ": " + esc(c.mother_name) : "") + '</div><span class="badge lv-' + L + '">' + t("level." + L) + "</span></div>" +
      '<div style="height:16px"></div>' +
      '<div class="card lv-' + L + ' rise"><h3>' + t("p.why") + "</h3>" + (reasons ? '<ul class="reasons">' + reasons + "</ul>" : '<p class="muted">' + t("level.green") + "</p>") +
      (c._provisional ? '<div class="prov" style="margin-top:8px">' + t("p.provisional") + "</div>" : "") +
      '<div class="act" style="margin:12px 0 10px">' + ico("bolt") + "<span>" + esc(I18N.actionText(c.risk.action)) + "</span></div>" +
      '<button class="btn ghost block" data-act="listen" data-id="' + esc(c.id) + '">' + ico("vol") + t("card.listen") + "</button></div>" +
      quick + caseHtml +
      '<div class="card rise" style="--d:3"><h3>' + t("p.growth") + "</h3>" + chartSvg(c) + "</div>" +
      '<div class="card rise" style="--d:4"><h3>' + t("p.att14") + "</h3>" + attDots(c) + '<h3 style="margin-top:14px">' + t("p.rations") + '</h3><div class="mchips">' + rations + "</div></div>" +
      '<div class="card rise vlist" style="--d:5"><h3>' + t("p.visits") + "</h3>" + visits + "</div></section>";
  };

  /* ---- visit flow ---- */
  var V = null;
  views.visit = function () {
    var c = getChild(route.id);
    if (!c) return '<section class="view"></section>';
    if (!V || V.id !== route.id) V = { id: route.id, step: 1, q: {}, kind: null, outcome: null, note: "" };
    var step = V.step;
    var body;
    if (step <= 3) {
      body = '<div class="vq vslide" id="vstep"><h2>' + t("visit.q" + step) + '</h2><div class="yn"><button class="y" data-act="yn" data-v="1">' + ico("check") + t("yes") + '</button><button class="n" data-act="yn" data-v="0">' + ico("x") + t("no") + "</button></div></div>";
    } else {
      var kinds = ["diarrhea", "fever", "vomiting", "breathing"];
      var kindsHtml = V.q[1] === 1 ? '<h3 style="margin:0 0 8px">' + t("visit.which") + '</h3><div class="opts" style="margin-bottom:16px">' + kinds.map(function (k) { return '<button class="opt' + (V.kind === k ? " on bad" : "") + '" data-act="kind" data-v="' + k + '">' + t("illness." + k) + "</button>"; }).join("") + "</div>" : "";
      var outs = ["counselled", "referred", "recovered", "not_found"];
      var rec = (L = lvl(c)) === "red" ? "referred" : null; var L;
      body = '<div class="vq vslide" id="vstep" style="justify-content:flex-start;gap:6px;padding-top:6px"><h2 style="font-size:24px;margin-bottom:6px">' + t("visit.outcome") + "</h2>" + kindsHtml +
        '<div class="opts">' + outs.map(function (o) { return '<button class="opt' + (V.outcome === o ? " on" : "") + '" data-act="outcome" data-v="' + o + '">' + t("out." + o) + "</button>"; }).join("") + "</div>" +
        '<div class="voice" style="margin-top:16px"><textarea id="vnote" placeholder="' + t("voice.tap") + '">' + esc(V.note) + '</textarea><button class="mic" data-act="mic" id="micBtn" aria-label="' + t("visit.note") + '">' + ico("mic") + "</button></div>" +
        '<button class="btn primary block" style="margin-top:18px" data-act="vsave"' + (V.outcome && (V.q[1] !== 1 || V.kind) ? "" : " disabled") + ">" + ico("check") + t("visit.save") + "</button></div>";
    }
    return '<section class="view vflow no-tabs"><div style="display:flex;align-items:center;gap:12px"><button class="iconbtn dark" data-act="vback" aria-label="' + t("back") + '">' + ico("back") + '</button><div><div style="font-weight:800;font-size:20px">' + esc(c.name) + '</div><div class="stepl">' + t("visit.title") + (step <= 3 ? " · " + t("visit.step", { i: step }) : "") + "</div></div></div>" +
      '<div class="prog"><i style="--w:' + (step * 25) + '%"></i></div>' + body + "</section>";
  };

  /* ---- dashboard ---- */
  function hotspots(centers) {
    if (!centers.length) return "";
    var items = centers.slice(0, 8).map(function (c) {
      var sev = c.red * 3 + c.yellow, size = Math.max(70, Math.min(128, 54 + Math.sqrt(sev) * 24));
      var col = c.red > 0 ? "linear-gradient(135deg,#e5394f,#9c1630)" : c.yellow > 0 ? "linear-gradient(135deg,#f6b73c,#d98512)" : "linear-gradient(135deg,#34b574,#157a4a)";
      return { c: c, size: size, col: col };
    });
    var blobs = items.map(function (x, i) { return '<div class="b" style="width:' + x.size + "px;height:" + x.size + "px;background:" + x.col + ";animation-delay:-" + (i * 1.7) + 's"></div>'; }).join("");
    var labels = items.map(function (x) { return '<div class="lb" style="width:' + x.size + "px;height:" + x.size + 'px"><div><b>' + (x.c.red + x.c.yellow) + "</b><span>" + esc(x.c.village || x.c.name) + "</span></div></div>"; }).join("");
    return '<div class="hot"><div class="layer g">' + blobs + '</div><div class="layer">' + labels + "</div></div>";
  }
  views.dashboard = function () {
    var d = S.dashboard;
    if (navigator.onLine && !remote.loading.dash) {
      remote.loading.dash = true;
      Store.loadDashboard().catch(function () {}).then(function () { remote.loading.dash = false; });
    }
    var tot;
    if (d) tot = d.totals;
    else { var cn = Store.counts(); tot = { total: cn.total, red: cn.red, yellow: cn.yellow, green: cn.green }; }
    var body = '<div class="kpis rise" style="--d:1"><div class="kpi lv-red"><b>' + tot.red + "</b><span>" + t("level.red") + '</span></div><div class="kpi lv-yellow"><b>' + tot.yellow + "</b><span>" + t("level.yellow") + '</span></div><div class="kpi lv-green"><b>' + tot.green + "</b><span>" + t("level.green") + "</span></div></div>";
    if (d) {
      if (d.centers.length > 1 || !isAww()) body += '<div class="card rise" style="--d:2"><h3>' + t("dash.hot") + "</h3>" + hotspots(d.centers) + "</div>";
      body += '<div class="card rise" style="--d:3"><h3>' + t("dash.stages") + '</h3><div class="funnel"><div class="f"><b>' + d.stages.flagged + "</b><span>" + t("stage.flagged") + '</span></div><div class="f"><b>' + d.stages.visited + "</b><span>" + t("stage.visited") + '</span></div><div class="f"><b>' + d.stages.referred + "</b><span>" + t("stage.referred") + '</span></div><div class="f" style="background:var(--okbg);color:var(--ok)"><b>' + d.recovered_30d + "</b><span>" + t("stage.recovered") + "</span></div></div></div>";
      if (d.escalated.length) body += '<div class="sec"><h2>' + t("dash.esc") + "</h2></div>" + d.escalated.slice(0, 6).map(function (e) {
        return '<button class="row lv-' + e.risk + '" data-act="open" data-id="' + e.child_id + '"><div class="avatar">' + initial(e.name) + '</div><div class="grow"><div class="nm">' + esc(e.name) + '</div><div class="sub">' + t("esc." + e.escalation) + " · " + t("case.idle", { n: e.idle_days }) + "</div></div>" + ico("chev", "chev") + "</button>";
      }).join("");
      if (!isAww() && d.priority.length) body += '<div class="sec"><h2>' + t("dash.priority") + "</h2></div>" + d.priority.slice(0, 6).map(childRow).join("");
      var sel = d.centers.length > 1 ? '<select id="impCenter" class="field" style="width:100%;height:50px;border-radius:16px;margin-bottom:10px;border:2px solid var(--line);padding:0 12px">' + d.centers.map(function (c) { return '<option value="' + c.id + '">' + esc(c.village || c.name) + "</option>"; }).join("") + "</select>" : "";
      body += '<div class="card rise" style="--d:4"><h3>' + t("dash.import") + '</h3><p class="muted" style="margin-bottom:10px">' + t("dash.import.help") + "</p>" + sel + '<label class="drop-zone">' + ico("upload") + "<div>" + t("dash.choose") + '</div><input type="file" id="csvFile" accept=".csv,text/csv"></label><div class="res" id="impRes"></div></div>';
    } else {
      body += '<p class="muted" style="text-align:center;padding:30px">' + t("dash.offline") + "</p>";
    }
    return '<section class="view"><div class="topbar"><h1>' + t("dash.title") + '</h1><button class="iconbtn dark" data-go="#/settings">' + ico("sliders") + "</button></div>" + body + "</section>";
  };

  /* ---- settings ---- */
  var installEvt = null;
  views.settings = function () {
    var langs = I18N.LANGS.map(function (l) { return '<button class="chip dark' + (l.code === I18N.getLang() ? " on" : "") + '" data-act="lang" data-v="' + l.code + '">' + l.label + "</button>"; }).join("");
    return '<section class="view' + (isAww() ? " no-tabs" : "") + '"><div class="topbar">' + (isAww() ? '<button class="iconbtn dark" data-act="back">' + ico("back") + "</button>" : "") + "<h1>" + t("set.title") + "</h1></div>" +
      '<div class="card rise"><h3>' + ico("globe") + " " + t("set.lang") + '</h3><div class="mchips" style="gap:10px">' + langs + "</div></div>" +
      '<div class="card rise" style="--d:1"><h3>' + t("set.sync") + '</h3><div class="setrow"><div>' + syncPill().replace('class="pill', 'style="background:var(--mint);color:var(--green)" class="pill') + '</div><button class="btn sm green" data-act="sync">' + ico("sync") + t("sync.now") + "</button></div>" +
      '<div class="setrow"><span>' + t("set.lite") + '</span><button class="sw ' + (lite ? "on" : "") + '" data-act="lite"><i></i></button></div></div>' +
      '<div class="card rise" style="--d:2">' + (installEvt ? '<button class="btn ghost block" data-act="install" style="margin-bottom:10px">' + ico("plus") + t("set.install") + "</button>" : "") +
      '<button class="btn soft block" data-act="logout">' + ico("logout") + t("set.logout") + "</button></div>" +
      '<p class="muted" style="text-align:center;padding:6px 24px;font-size:14px">' + t("set.about") + "</p></section>";
  };

  /* ------------------------------------------------------------ render pipeline */
  var viewEl = null, sheetEl = null;
  function buildTabbar() {
    var el = app.querySelector(".tabbar");
    if (!S.token) { if (el) el.remove(); return; }
    var tb = tabs();
    if (!el) {
      el = document.createElement("div"); el.className = "tabbar";
      el.innerHTML = '<div class="goo"><div class="blob trail"></div><div class="blob"></div></div><nav></nav>';
      app.appendChild(el);
    }
    el.style.setProperty("--n", tb.length);
    el.querySelector("nav").innerHTML = tb.map(function (x, i) {
      return '<button data-go="#/' + x[0] + '" data-tab="' + i + '" aria-label="' + t(x[2]) + '">' + ico(x[1]) + '<span class="lbl">' + t(x[2]) + "</span></button>";
    }).join("");
    updateTabbar();
  }
  function updateTabbar() {
    var el = app.querySelector(".tabbar"); if (!el) return;
    var i = tabIndex(route.name), show = i >= 0;
    el.style.display = show ? "" : "none";
    if (show) {
      el.style.setProperty("--i", i);
      [].forEach.call(el.querySelectorAll("nav button"), function (b, k) { b.classList.toggle("on", k === i); });
    }
  }
  function mount(html, soft, animClass) {
    var old = viewEl, st = old ? old.scrollTop : 0;
    var tmp = document.createElement("div"); tmp.innerHTML = html;
    var el = tmp.firstElementChild;
    if (soft) el.classList.add("noanim"); else if (animClass) el.classList.add(animClass);
    if (old) old.replaceWith(el); else app.insertBefore(el, app.firstChild);
    viewEl = el;
    if (soft) el.scrollTop = st;
    afterMount(el, soft);
  }
  function afterMount(el, soft) {
    var g = el.querySelector(".gauge");
    if (g && !soft) setTimeout(function () { g.style.setProperty("--lvl", (100 - parseInt(g.dataset.pct, 10)) + "%"); }, 120);
    var q = el.querySelector("#q");
    if (q) q.addEventListener("input", function () { query = q.value; document.getElementById("list").innerHTML = listHtml(); });
    var f = el.querySelector("#csvFile");
    if (f) f.addEventListener("change", function () { importCsv(f.files[0]); });
  }
  function render() {
    closeSheet(true);
    var r = parseRoute();
    var prev = route; route = r;
    var tabLevel = ["today", "children", "attendance", "dashboard", "settings"];
    var html = views[r.name](false);
    var doWipe = viewEl && tabIndex(r.name) >= 0 && tabIndex(prev.name) >= 0 && prev.name !== r.name && !reduce && !lite;
    buildTabbar();
    if (doWipe) { updateTabbar(); wipe(function () { mount(html, false, "enter-fade"); }); }
    else { mount(html, false, viewEl ? "enter-slide" : "enter-fade"); updateTabbar(); }
    lastTap = null;
    if (r.name === "visit") { /* keep V */ } else if (r.name !== "child") V = null;
    window.scrollTo(0, 0);
  }
  function blocked() {
    var a = document.activeElement;
    return !!sheetEl || route.name === "visit" || route.name === "login" || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
  }
  function softRender() {
    if (!S.token || blocked()) return;
    var html = views[route.name](true);
    mount(html, true);
    updateTabbar();
  }

  /* ------------------------------------------------------------ sheets */
  function openSheet(html) {
    closeSheet(true);
    var bg = document.createElement("div");
    bg.className = "sheet-bg"; bg.innerHTML = '<div class="sheet"><div class="grab"></div>' + html + "</div>";
    bg.addEventListener("click", function (e) { if (e.target === bg) closeSheet(); });
    app.appendChild(bg); sheetEl = bg;
    requestAnimationFrame(function () { requestAnimationFrame(function () { bg.classList.add("open"); }); });
  }
  function closeSheet(now) {
    if (!sheetEl) return;
    var el = sheetEl; sheetEl = null; M = null;
    if (now) { el.remove(); return; }
    el.classList.remove("open"); setTimeout(function () { el.remove(); }, 450);
  }

  var M = null; // measurement sheet state
  function dialBlock(k, label, unit, val, mn, mx, step, extra) {
    return '<div class="dialblock" data-k="' + k + '"><div class="lab"><span>' + label + '</span><button class="chip dark" style="height:36px;padding:0 12px;font-size:14px" data-act="mtoggle" data-k="' + k + '">' + t("m.measured") + "</button></div>" +
      '<div class="dial"><button class="stepb" data-act="mstep" data-k="' + k + '" data-d="-1">−</button><div class="val"><span id="v-' + k + '">' + val.toFixed(step < 1 ? 1 : 0) + "</span><small>" + unit + '</small></div><button class="stepb" data-act="mstep" data-k="' + k + '" data-d="1">+</button></div>' +
      '<input type="range" data-k="' + k + '" min="' + mn + '" max="' + mx + '" step="' + step + '" value="' + val + '" style="--p:' + ((val - mn) / (mx - mn) * 100) + '%">' + (extra || "") + "</div>";
  }
  function openMeasure(c) {
    var lastW = null, lastH = null;
    (c.growth || []).slice().reverse().forEach(function (g) { if (lastW == null && g.weight != null) lastW = g.weight; if (lastH == null && g.height != null) lastH = g.height; });
    M = { id: c.id, k: { w: { v: lastW || 8, on: false, mn: 2, mx: 25, st: 0.1, u: "kg" }, m: { v: 13.5, on: false, mn: 8, mx: 18, st: 0.1, u: "cm" }, h: { v: lastH || 70, on: false, mn: 40, mx: 120, st: 0.5, u: "cm" } } };
    var zone = '<div class="zone"><i id="zmark" style="left:' + ((13.5 - 8) / 10 * 100) + '%"></i></div><div class="zonelab" id="zlab"></div>';
    openSheet("<h2>" + t("m.title") + "</h2>" + dialBlock("w", t("m.weight"), "kg", M.k.w.v, 2, 25, 0.1) + dialBlock("m", t("m.muac"), "cm", 13.5, 8, 18, 0.1, zone) + dialBlock("h", t("m.height"), "cm", M.k.h.v, 40, 120, 0.5) +
      '<button class="btn primary block" data-act="msave" id="msaveBtn" disabled>' + ico("check") + t("m.save") + "</button>");
  }
  function mSet(k, v, on) {
    if (!M) return;
    var d = M.k[k]; v = Math.min(d.mx, Math.max(d.mn, Math.round(v / d.st) * d.st)); d.v = v;
    if (on !== undefined) d.on = on;
    var blk = sheetEl.querySelector('.dialblock[data-k="' + k + '"]');
    blk.classList.toggle("on", d.on);
    blk.querySelector("#v-" + k).textContent = v.toFixed(d.st < 1 ? 1 : 0);
    var rng = blk.querySelector("input[type=range]"); rng.value = v; rng.style.setProperty("--p", ((v - d.mn) / (d.mx - d.mn) * 100) + "%");
    if (k === "m") {
      sheetEl.querySelector("#zmark").style.left = ((v - 8) / 10 * 100) + "%";
      var z = sheetEl.querySelector("#zlab");
      if (d.on) { var cls = v < 11.5 ? "red" : v <= 12.5 ? "yellow" : "green"; z.textContent = t("m.zone." + cls); z.style.color = cls === "red" ? "var(--red)" : cls === "yellow" ? "var(--yellow)" : "var(--ok)"; } else z.textContent = "";
    }
    sheetEl.querySelector("#msaveBtn").disabled = !(M.k.w.on || M.k.m.on || M.k.h.on);
  }

  /* ------------------------------------------------------------ actions */
  var A = {};
  A.lang = function (el) {
    I18N.setLang(el.dataset.v);
    if (S.token) { Store.api("me", { method: "PATCH", body: { language: el.dataset.v } }).catch(function () {}); }
    buildTabbar(); render();
  };
  A.back = function () { if (history.length > 1 && document.referrer !== "" || history.length > 2) history.back(); else go("#/" + ROLE_HOME[role()]); };
  A.listen = function (el) { var c = getChild(el.dataset.id); if (c) speak(adviceText(c)); };
  A.open = function (el, ev) { lastTap = null; go("#/child/" + encodeURIComponent(el.dataset.id)); };
  A.visit = function (el) { V = null; go("#/visit/" + encodeURIComponent(el.dataset.id)); };
  A.filter = function (el) { filter = el.dataset.v; if (route.name !== "children") go("#/children"); else render(); };
  A.sync = function () {
    if (!S.queue.length) { Store.refresh().then(function () { toast(t("toast.synced")); }).catch(function () { toast(t("sync.fail")); }); return; }
    Store.flush().then(function (ok) { toast(ok ? t("toast.synced") : t("sync.fail")); });
  };
  A.lite = function () {
    var on = !document.body.classList.contains("lite");
    localStorage.setItem("ps_lite", on ? "1" : "0"); lite = applyLite(); softRender();
  };
  A.logout = function () { Store.logout().then(function () { V = null; remote = { list: null, detail: {}, loading: {} }; location.hash = ""; buildTabbar(); render(); }); };
  A.install = function () { if (installEvt) { installEvt.prompt(); installEvt = null; softRender(); } };
  A.att = function (el) {
    var c = Store.child(el.dataset.id), s = Store.attendanceToday(c);
    Store.enqueue("attendance", c.id, { date: Store.ymd(), present: s === true ? false : true });
  };
  A.attall = function () {
    S.children.forEach(function (c) { if (Store.attendanceToday(c) == null) Store.enqueue("attendance", c.id, { date: Store.ymd(), present: true }); });
  };
  A.sheet = function (el) {
    var c = getChild(el.dataset.id), v = el.dataset.v; if (!c) return;
    var cid = esc(c.id);
    if (v === "measure") openMeasure(c);
    else if (v === "ration") openSheet("<h2>" + t("ration.q") + '</h2><div class="opts"><button class="opt" data-act="rset" data-id="' + cid + '" data-v="1">' + t("ration.yes") + '</button><button class="opt bad" data-act="rset" data-id="' + cid + '" data-v="0">' + t("ration.no") + "</button></div>");
    else if (v === "sick") openSheet("<h2>" + t("ill.q") + '</h2><div class="opts">' + ["diarrhea", "fever", "vomiting", "breathing", "danger"].map(function (k) { return '<button class="opt' + (k === "danger" ? " bad wide" : "") + '" data-act="iset" data-id="' + cid + '" data-v="' + k + '">' + t("illness." + k) + "</button>"; }).join("") + "</div>");
    else if (v === "family") openSheet("<h2>" + t("hh.q") + '</h2><div class="opts">' + ["migration", "pregnancy", "debt", "water", "other"].map(function (k) { return '<button class="opt" data-act="hset" data-id="' + cid + '" data-v="' + k + '">' + t("hh." + k) + "</button>"; }).join("") + "</div>");
  };
  function done(msg) { closeSheet(); success(); toast(msg || (navigator.onLine ? t("toast.saved") : t("toast.queued"))); setTimeout(softRender, 60); }
  A.rset = function (el) { Store.enqueue("ration", el.dataset.id, { date: Store.ymd(), collected: el.dataset.v === "1" }); done(); };
  A.iset = function (el) { Store.enqueue("illness", el.dataset.id, { date: Store.ymd(), kind: el.dataset.v }); done(); };
  A.hset = function (el) { Store.enqueue("household", el.dataset.id, { date: Store.ymd(), kind: el.dataset.v }); done(); };
  A.mtoggle = function (el) { var k = el.dataset.k; mSet(k, M.k[k].v, !M.k[k].on); };
  A.mstep = function (el) { var k = el.dataset.k, d = M.k[k]; mSet(k, d.v + parseInt(el.dataset.d, 10) * d.st, true); };
  A.msave = function () {
    var p = { date: Store.ymd() };
    if (M.k.w.on) p.weight_kg = Math.round(M.k.w.v * 10) / 10;
    if (M.k.m.on) p.muac_cm = Math.round(M.k.m.v * 10) / 10;
    if (M.k.h.on) p.height_cm = M.k.h.v;
    Store.enqueue("measurement", M.id, p); done();
  };
  A.yn = function (el) {
    V.q[V.step] = parseInt(el.dataset.v, 10); V.step++;
    var el2 = document.getElementById("vstep");
    mount(views.visit(), true); viewEl.classList.remove("noanim");
  };
  A.vback = function () { if (V && V.step > 1) { V.step--; mount(views.visit(), true); } else A.back(); };
  A.kind = function (el) { V.kind = el.dataset.v; V.note = (document.getElementById("vnote") || {}).value || V.note; mount(views.visit(), true); };
  A.outcome = function (el) { V.outcome = el.dataset.v; V.note = (document.getElementById("vnote") || {}).value || V.note; mount(views.visit(), true); };
  A.vsave = function () {
    var note = (document.getElementById("vnote") || {}).value || "";
    var id = V.id;
    Store.enqueue("visit", id, { date: Store.ymd(), illness_present: V.q[1] === 1, illness_kind: V.q[1] === 1 ? V.kind : null, feeding_ok: V.q[2] === 1, hygiene_ok: V.q[3] === 1, outcome: V.outcome, note: note });
    V = null; success(); toast(navigator.onLine ? t("toast.saved") : t("toast.queued"));
    setTimeout(function () { go("#/" + (isAww() ? "today" : "dashboard")); }, 700);
  };
  var rec = null;
  A.mic = function (el) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast(t("toast.voice.none")); return; }
    if (rec) { rec.stop(); return; }
    rec = new SR(); rec.lang = I18N.langInfo().tts; rec.interimResults = false;
    var btn = document.getElementById("micBtn"); btn.classList.add("rec");
    rec.onresult = function (e) { var ta = document.getElementById("vnote"); var txt = e.results[0][0].transcript; if (ta) { ta.value = (ta.value ? ta.value + " " : "") + txt; V.note = ta.value; } };
    rec.onend = function () { rec = null; var b = document.getElementById("micBtn"); if (b) b.classList.remove("rec"); };
    rec.onerror = function () { rec = null; var b = document.getElementById("micBtn"); if (b) b.classList.remove("rec"); toast(t("toast.voice.none")); };
    try { rec.start(); } catch (e) { rec = null; btn.classList.remove("rec"); }
  };
  A.add = function () {
    var today = Store.ymd();
    openSheet("<h2>" + t("add.title") + '</h2><label class="field"><span>' + t("add.name") + '</span><input id="aName" autocomplete="off"></label>' +
      '<label class="field"><span>' + t("add.dob") + '</span><input id="aDob" type="date" max="' + today + '"></label>' +
      '<div class="opts" style="margin-bottom:12px"><button class="opt on" data-act="asex" data-v="F">' + t("add.girl") + '</button><button class="opt" data-act="asex" data-v="M">' + t("add.boy") + "</button></div>" +
      '<label class="field"><span>' + t("add.mother") + '</span><input id="aMother" autocomplete="off"></label>' +
      '<label class="field"><span>' + t("add.phone") + '</span><input id="aPhone" type="tel" inputmode="numeric"></label>' +
      '<button class="btn primary block" data-act="asave">' + ico("check") + t("add.save") + "</button>");
  };
  A.asex = function (el) { [].forEach.call(sheetEl.querySelectorAll('[data-act="asex"]'), function (b) { b.classList.toggle("on", b === el); }); };
  A.asave = function () {
    var name = sheetEl.querySelector("#aName").value.trim(), dob = sheetEl.querySelector("#aDob").value;
    if (!name || !dob) { toast(t("err.generic")); return; }
    var sex = sheetEl.querySelector('[data-act="asex"].on').dataset.v;
    var uuid = Store.uid();
    Store.enqueue("child_create", uuid, { name: name, dob: dob, sex: sex, mother_name: sheetEl.querySelector("#aMother").value.trim(), phone: sheetEl.querySelector("#aPhone").value.trim() });
    closeSheet(); success();
    setTimeout(function () { go("#/child/" + encodeURIComponent(uuid)); }, 650);
  };
  function importCsv(file) {
    if (!file) return;
    var fd = new FormData(); fd.append("file", file);
    var sel = document.getElementById("impCenter"); if (sel) fd.append("center", sel.value);
    var out = document.getElementById("impRes"); out.textContent = "…";
    Store.api("import/csv", { body: fd, timeout: 120000 }).then(function (r) {
      out.textContent = t("dash.imp.result", { c: r.children_created, m: r.children_matched, n: r.measurements });
      success(); Store.loadDashboard();
      if (isAww()) Store.refresh();
    }).catch(function () { out.textContent = t("err.generic"); });
  }

  /* ------------------------------------------------------------ event wiring */
  app.addEventListener("click", function (ev) {
    var el = ev.target.closest("[data-act],[data-go]");
    if (!el) return;
    if (el.dataset.go) { go(el.dataset.go, ev); return; }
    var fn = A[el.dataset.act];
    if (fn) fn(el, ev);
  });
  app.addEventListener("input", function (ev) {
    var r = ev.target;
    if (r.matches && r.matches('input[type=range][data-k]') && M) mSet(r.dataset.k, parseFloat(r.value), true);
  });
  app.addEventListener("pointerdown", function (ev) {
    var b = ev.target.closest(".btn,.q,.opt,.row,.yn button,.chip");
    if (!b || lite || reduce) return;
    var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2;
    var sp = document.createElement("span"); sp.className = "ripple";
    sp.style.cssText = "width:" + s + "px;height:" + s + "px;left:" + (ev.clientX - r.left - s / 2) + "px;top:" + (ev.clientY - r.top - s / 2) + "px";
    if (getComputedStyle(b).position === "static") b.style.position = "relative";
    b.appendChild(sp); setTimeout(function () { sp.remove(); }, 800);
  });
  app.addEventListener("submit", function (ev) {
    if (ev.target.id !== "loginForm") return;
    ev.preventDefault();
    var f = ev.target, btn = f.querySelector("button[type=submit]"), err = document.getElementById("loginErr");
    btn.disabled = true; err.textContent = "";
    Store.login(f.u.value.trim(), f.p.value).then(function (prof) {
      if (prof.language && !localStorage.getItem("ps_lang_chosen")) I18N.setLang(prof.language);
      location.hash = "#/" + ROLE_HOME[prof.role]; buildTabbar(); render();
    }).catch(function (e) {
      btn.disabled = false;
      err.textContent = e.message === "invalid_credentials" ? t("login.err") : t("login.net");
    });
  });
  var origLang = A.lang;
  A.lang = function (el) { localStorage.setItem("ps_lang_chosen", "1"); origLang(el); };

  Store.on(function () {
    var pill = document.getElementById("syncPill");
    if (route.name === "today" || route.name === "settings") { /* soft render updates pill too */ }
    softRender();
  });
  window.addEventListener("online", function () { if (S.token) { Store.flush().then(function () { Store.refresh().catch(function () {}); }); } });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && S.token && navigator.onLine) Store.flush(); });
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEvt = e; });

  /* ------------------------------------------------------------ boot */
  var saved = localStorage.getItem("ps_lang");
  I18N.setLang((S.profile && S.profile.language && !localStorage.getItem("ps_lang_chosen") ? S.profile.language : saved) || "hi");
  buildTabbar();
  if (!location.hash && S.token) location.hash = "#/" + ROLE_HOME[role()];
  render();
  if (S.token && navigator.onLine) {
    Store.flush().then(function () { return Store.refresh(); }).catch(function (e) {
      if (e && e.status === 401) { S.token = null; Store.save(); buildTabbar(); render(); }
    });
  }
  if ("serviceWorker" in navigator) { window.addEventListener("load", function () { navigator.serviceWorker.register("/sw.js").catch(function () {}); }); }
  if ("speechSynthesis" in window) { speechSynthesis.getVoices(); }
})();
