// Tiny API client. Every backend call goes through here. See API-CONTRACT.md for the shapes.
(function () {
  const base = () => (window.SHORTLIST && window.SHORTLIST.API_BASE) || "";
  const KEY = "shortlist_reviewer_key";
  const TOKEN_KEY = "shortlist_access_token";

  const getKey = () => { try { return sessionStorage.getItem(KEY) || ""; } catch (e) { return ""; } };
  const setKey = (k) => {
    try {
      if (k) sessionStorage.setItem(KEY, k);
      else sessionStorage.removeItem(KEY);
    } catch (e) {}
  };

  const getToken = () => {
    if (window.SHORTLIST_TOKEN) return window.SHORTLIST_TOKEN;
    try { return sessionStorage.getItem(TOKEN_KEY) || ""; } catch (e) { return ""; }
  };

  const setToken = (t) => {
    window.SHORTLIST_TOKEN = t || "";
    try {
      if (t) sessionStorage.setItem(TOKEN_KEY, t);
      else sessionStorage.removeItem(TOKEN_KEY);
    } catch (e) {}
  };

  const clearAuth = () => {
    window.SHORTLIST_TOKEN = "";
    try {
      sessionStorage.removeItem(TOKEN_KEY);
      sessionStorage.removeItem(KEY);
    } catch (e) {}
  };

  // Reviewer auth: a Supabase access token in sessionStorage wins, else the shared reviewer key.
  function authHeaders(extra) {
    const h = Object.assign({}, extra);
    const token = getToken();
    if (token) h["Authorization"] = "Bearer " + token;
    else if (getKey()) h["X-Reviewer-Key"] = getKey();
    return h;
  }

  async function raw(method, path, opts) {
    opts = opts || {};
    const res = await fetch(base() + path, { method, headers: authHeaders(opts.headers), body: opts.body });
    if (!res.ok) {
      let detail = res.statusText;
      try {
        const j = await res.json();
        detail = typeof j.detail === "string" ? j.detail : JSON.stringify(j.detail);
      } catch (e) {}
      const err = new Error(detail);
      err.status = res.status;
      throw err;
    }
    return res;
  }

  async function request(method, path, opts) {
    const res = await raw(method, path, opts);
    const type = res.headers.get("content-type") || "";
    return type.includes("application/json") ? res.json() : res.text();
  }

  const jsonBody = (obj) => ({ headers: { "Content-Type": "application/json" }, body: JSON.stringify(obj) });

  // Fetch a protected file with auth headers and open/download it (plain <a href> cannot send headers).
  async function openBlob(path, filename, download) {
    const res = await raw("GET", path);
    const url = URL.createObjectURL(await res.blob());
    if (download) {
      const a = document.createElement("a");
      a.href = url; a.download = filename; a.click();
    } else {
      window.open(url, "_blank");
    }
  }

  window.api = {
    getKey, setKey,
    getToken, setToken, clearAuth,
    health: () => request("GET", "/api/health"),
    rubric: () => request("GET", "/api/rubric"),
    // payload = object with the form fields; file = optional File (PDF)
    submit: (payload, file) => {
      const fd = new FormData();
      fd.append("payload", JSON.stringify(payload));
      if (file) fd.append("deck", file);
      return request("POST", "/api/applications", { body: fd });
    },
    list: (params) => request("GET", "/api/applications?" + new URLSearchParams(params || {})),
    get: (id, blind) => request("GET", "/api/applications/" + encodeURIComponent(id) + "?blind=" + !!blind),
    reanalyze: (id) => request("POST", "/api/applications/" + encodeURIComponent(id) + "/analyze"),
    decide: (id, body) => request("PUT", "/api/applications/" + encodeURIComponent(id) + "/decision", jsonBody(body)),
    stats: () => request("GET", "/api/stats"),
    seed: (reset) => request("POST", "/api/dev/seed?reset=" + !!reset),
    openDeck: (id) => openBlob("/api/applications/" + encodeURIComponent(id) + "/deck", id + ".pdf", false),
    downloadCsv: (blind) => openBlob("/api/export.csv?blind=" + !!blind, "shortlist-export.csv", true),
  };
})();
