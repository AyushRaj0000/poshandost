/* PoshanSetu data layer: offline-first cache, op queue, sync, provisional on-device scoring. */
(function () {
  var KEY = "ps_state_v1";
  var S = { token: null, profile: null, children: [], dashboard: null, queue: [], syncing: false, lastSync: null, online: navigator.onLine };
  var listeners = [];

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var o = JSON.parse(raw); for (var k in o) S[k] = o[k]; }
    } catch (e) {}
    S.syncing = false;
    S.online = navigator.onLine;
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ token: S.token, profile: S.profile, children: S.children, dashboard: S.dashboard, queue: S.queue, lastSync: S.lastSync }));
    } catch (e) { /* quota: queue is more important than cache */
      try { localStorage.setItem(KEY, JSON.stringify({ token: S.token, profile: S.profile, children: [], queue: S.queue })); } catch (e2) {}
    }
  }
  function emit() { listeners.forEach(function (fn) { try { fn(); } catch (e) { console.error(e); } }); }
  function on(fn) { listeners.push(fn); }

  function ymd(d) {
    d = d || new Date();
    var m = d.getMonth() + 1, day = d.getDate();
    return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (day < 10 ? "0" : "") + day;
  }
  function uid() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "x" + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
  }

  /* ------------------------------------------------------------ API */
  function api(path, opts) {
    opts = opts || {};
    var headers = opts.headers || {};
    if (S.token) headers["Authorization"] = "Token " + S.token;
    var body = opts.body;
    if (body && !(body instanceof FormData)) { headers["Content-Type"] = "application/json"; body = JSON.stringify(body); }
    var ctl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctl ? setTimeout(function () { ctl.abort(); }, opts.timeout || 20000) : null;
    return fetch("/api/" + path, { method: opts.method || (body ? "POST" : "GET"), headers: headers, body: body, signal: ctl ? ctl.signal : undefined })
      .then(function (r) {
        if (timer) clearTimeout(timer);
        if (r.status === 401) { var e = new Error("auth"); e.status = 401; throw e; }
        return r.json().then(function (j) { if (!r.ok) { var er = new Error(j.error || "http"); er.status = r.status; er.data = j; throw er; } return j; });
      });
  }

  /* ------------------------------------------------------------ auth */
  function login(username, password) {
    return api("auth/login", { body: { username: username, password: password } }).then(function (r) {
      S.token = r.token; S.profile = r.profile; S.children = []; S.queue = []; S.dashboard = null;
      return refresh().then(function () { return r.profile; });
    });
  }
  function logout() {
    var p = S.token ? api("auth/logout", { method: "POST", body: {} }).catch(function () {}) : Promise.resolve();
    return p.then(function () {
      S.token = null; S.profile = null; S.children = []; S.queue = []; S.dashboard = null;
      save(); emit();
    });
  }

  /* ------------------------------------------------------------ pulls */
  function refresh() {
    return api("bootstrap").then(function (r) {
      S.profile = r.profile;
      if (S.profile.role === "aww") {
        // Keep local, not-yet-synced children so nothing vanishes while offline work is pending.
        var pendingLocal = S.children.filter(function (c) { return c._local; });
        S.children = r.children.concat(pendingLocal);
        S.queue.forEach(function (op) { applyLocal(op, true); });
      }
      S.lastSync = new Date().toISOString();
      save(); emit();
    });
  }
  function loadDashboard() {
    return api("dashboard").then(function (d) { S.dashboard = d; save(); emit(); return d; });
  }

  /* ------------------------------------------------------------ lookups */
  function child(id) {
    id = String(id);
    for (var i = 0; i < S.children.length; i++) if (String(S.children[i].id) === id) return S.children[i];
    return null;
  }
  var RANK = { green: 0, yellow: 1, red: 2 };
  function visitedToday(c) {
    var t = ymd();
    return !!(c.visits && c.visits.length && c.visits[0].date === t);
  }
  function todayList(limit) {
    var pend = S.children.filter(function (c) { return c.risk.level !== "green" && !visitedToday(c); });
    pend.sort(function (a, b) {
      return (RANK[b.risk.level] - RANK[a.risk.level]) || (b.risk.score - a.risk.score) || (a.name > b.name ? 1 : -1);
    });
    return { top: pend.slice(0, limit || 3), pending: pend.length, done: S.children.filter(visitedToday).length };
  }
  function counts() {
    var c = { red: 0, yellow: 0, green: 0, total: S.children.length };
    S.children.forEach(function (k) { c[k.risk.level]++; });
    return c;
  }
  function attendanceToday(c) {
    var t = ymd();
    for (var i = 0; i < (c.attendance || []).length; i++) if (c.attendance[i].date === t) return c.attendance[i].present;
    return null;
  }

  /* ------------------------------------------------------------ provisional (on-device layer 1) */
  function provisional(c) {
    // Only the WHO hard thresholds and danger signs are evaluated on the phone.
    // Everything else (velocity, THR, absence) is confirmed by the server after sync.
    var reasons = (c.risk.reasons || []).filter(function (r) { return r.code !== "muac_sam" && r.code !== "danger_sign"; });
    var flags = false;
    var g = (c.growth || []).slice().reverse();
    for (var i = 0; i < g.length; i++) {
      if (g[i].muac != null) {
        if (c.age_months >= 6 && g[i].muac < 11.5) { reasons.unshift({ code: "muac_sam", points: 10, params: { muac: Math.round(g[i].muac * 10) / 10 } }); flags = true; }
        break;
      }
    }
    var cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 3);
    (c.illness || []).forEach(function (il) {
      if ((il.kind === "danger" || il.kind === "breathing") && il.date >= ymd(cutoff)) { reasons.unshift({ code: "danger_sign", points: 10, params: {} }); flags = true; }
    });
    if (flags) {
      c.risk.level = "red";
      c.risk.reasons = reasons;
      c.risk.action = reasons.some(function (r) { return r.code === "danger_sign"; }) ? "refer_phc_now" : "refer_nrc";
      c.risk.score = Math.max(c.risk.score, 10);
      c._provisional = true;
    }
  }

  /* ------------------------------------------------------------ local application of an op */
  function applyLocal(op, quiet) {
    var p = op.payload || {}, c;
    if (op.type === "child_create") {
      if (child(op.child)) return;
      var dob = new Date(p.dob), now = new Date();
      var months = (now.getFullYear() - dob.getFullYear()) * 12 + now.getMonth() - dob.getMonth();
      S.children.push({
        id: op.child, uuid: op.child, _local: true, name: p.name, sex: p.sex, age_months: Math.max(months, 0), dob: p.dob,
        mother_name: p.mother_name || "", phone: p.phone || "", risk: { level: "green", score: 0, reasons: [], action: "routine" },
        case: null, growth: [], attendance: [], rations: [], illness: [], household: [], visits: []
      });
      return;
    }
    c = child(op.child);
    if (!c) return;
    var d = p.date || ymd();
    if (op.type === "attendance") {
      c.attendance = (c.attendance || []).filter(function (a) { return a.date !== d; });
      c.attendance.unshift({ date: d, present: !!p.present });
    } else if (op.type === "measurement") {
      c.growth = (c.growth || []).concat([{ date: d, weight: p.weight_kg != null ? p.weight_kg : null, height: p.height_cm != null ? p.height_cm : null, muac: p.muac_cm != null ? p.muac_cm : null }]);
      provisional(c);
    } else if (op.type === "ration") {
      var m = d.slice(0, 8) + "01";
      c.rations = (c.rations || []).filter(function (r) { return r.month !== m; });
      c.rations.unshift({ month: m, collected: !!p.collected });
    } else if (op.type === "illness") {
      c.illness = [{ date: d, kind: p.kind }].concat(c.illness || []);
      provisional(c);
    } else if (op.type === "household") {
      c.household = [{ date: d, kind: p.kind }].concat(c.household || []);
    } else if (op.type === "visit") {
      c.visits = [{ date: d, outcome: p.outcome, illness: !!p.illness_present, feeding_ok: p.feeding_ok !== false, hygiene_ok: p.hygiene_ok !== false }].concat(c.visits || []);
      c.last_visit = d;
      if (p.illness_present && p.illness_kind) { c.illness = [{ date: d, kind: p.illness_kind }].concat(c.illness || []); provisional(c); }
      if (c.case) c.case.stage = p.outcome === "referred" ? "referred" : p.outcome === "recovered" ? "recovered" : (c.case.stage === "flagged" ? "visited" : c.case.stage);
    }
  }

  /* ------------------------------------------------------------ queue + sync */
  var flushTimer = null;
  function enqueue(type, childId, payload) {
    var op = { op_id: uid(), type: type, child: childId, payload: payload || {}, at: new Date().toISOString() };
    if (type === "attendance") {
      S.queue = S.queue.filter(function (o) { return !(o.type === "attendance" && String(o.child) === String(childId) && (o.payload.date || "") === (payload.date || "")); });
    }
    S.queue.push(op);
    applyLocal(op);
    save(); emit();
    scheduleFlush(600);
    return op;
  }
  function scheduleFlush(ms) { clearTimeout(flushTimer); flushTimer = setTimeout(flush, ms || 0); }

  function flush() {
    if (S.syncing || !S.queue.length || !S.token) return Promise.resolve(false);
    if (!navigator.onLine) { S.online = false; emit(); return Promise.resolve(false); }
    S.syncing = true; emit();
    var batch = S.queue.slice(0, 50);
    return api("sync", { body: { ops: batch.map(function (o) { return { op_id: o.op_id, type: o.type, child: o.child, payload: o.payload }; }) } })
      .then(function (r) {
        var done = {};
        r.results.forEach(function (x) { done[x.op_id] = x; });
        S.queue = S.queue.filter(function (o) { return !done[o.op_id]; });
        r.children.forEach(function (srv) {
          var idx = -1;
          for (var i = 0; i < S.children.length; i++) {
            if (String(S.children[i].id) === String(srv.id) || (srv.uuid && String(S.children[i].id) === String(srv.uuid))) { idx = i; break; }
          }
          if (idx >= 0) S.children[idx] = srv; else S.children.push(srv);
        });
        // Remap queued ops that still point at a local uuid to the new server id.
        S.queue.forEach(function (o) { r.children.forEach(function (srv) { if (srv.uuid && String(o.child) === String(srv.uuid)) o.child = srv.id; }); });
        S.queue.forEach(function (o) { applyLocal(o, true); });
        S.online = true; S.lastSync = new Date().toISOString(); S.syncing = false;
        save(); emit();
        var failed = r.results.filter(function (x) { return x.status === "error"; }).length;
        if (S.queue.length) return flush();
        return failed ? "partial" : true;
      })
      .catch(function (e) {
        S.syncing = false;
        if (e.status === 401) { S.token = null; save(); }
        else S.online = false;
        emit();
        return false;
      });
  }

  window.addEventListener("online", function () { S.online = true; emit(); scheduleFlush(300); });
  window.addEventListener("offline", function () { S.online = false; emit(); });
  setInterval(function () { if (S.queue.length) scheduleFlush(0); }, 60000);

  load();
  window.Store = {
    S: S, on: on, emit: emit, save: save, ymd: ymd, uid: uid, api: api, login: login, logout: logout, refresh: refresh, loadDashboard: loadDashboard,
    child: child, todayList: todayList, counts: counts, visitedToday: visitedToday, attendanceToday: attendanceToday,
    enqueue: enqueue, flush: flush
  };
})();
