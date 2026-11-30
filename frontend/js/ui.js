// Small shared helpers. RULE: applicant text is untrusted. Never put it into innerHTML without esc().
(function () {
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const priorityBadge = (p) =>
    p ? `<span class="badge badge-${esc(p)}">${esc(p)} priority</span>` : `<span class="badge badge-none">pending</span>`;

  const statusLabel = { pending: "Queued", analyzing: "Analyzing…", done: "Ready", failed: "Failed" };

  let healthPromise = null;
  function getHealth() {
    if (!healthPromise) {
      healthPromise = window.api.health().catch((e) => {
        healthPromise = null;
        throw e;
      });
    }
    return healthPromise;
  }

  function safeNextUrl(raw) {
    const fallback = "dashboard.html";
    if (!raw || typeof raw !== "string") return fallback;
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith("//") || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) {
      return fallback;
    }
    try {
      const u = new URL(trimmed, location.href);
      if (u.origin !== location.origin) return fallback;
      if (u.pathname.endsWith("/login.html") || u.pathname === "/login.html") return fallback;
      return u.pathname + u.search + u.hash;
    } catch (e) {
      return fallback;
    }
  }

  function redirectToLogin() {
    const next = encodeURIComponent(location.pathname + location.search);
    location.replace("login.html?next=" + next);
  }

  // On 401/403: in AUTH_MODE=key, prompt for the reviewer key fallback; otherwise redirect to login.html.
  async function withAuth(fn) {
    const health = await getHealth().catch(() => null);
    if (health && health.auth_mode === "supabase" && !window.api.getToken()) {
      redirectToLogin();
      return new Promise(() => {});
    }

    try {
      return await fn();
    } catch (e) {
      if (e.status === 401 || e.status === 403) {
        const mode = health ? health.auth_mode : (await getHealth().catch(() => null))?.auth_mode;
        if (mode === "key") {
          const k = window.prompt("Reviewer key (ask the team lead):");
          if (k) {
            window.api.setKey(k.trim());
            return fn();
          }
          throw e;
        }
        window.api.clearAuth();
        redirectToLogin();
        return new Promise(() => {});
      }
      throw e;
    }
  }

  async function setupLogout(selector) {
    const btn = $(selector || "#logout");
    if (!btn) return;
    const health = await getHealth().catch(() => null);
    const mode = health ? health.auth_mode : null;
    const hasSession = Boolean(window.api.getToken() || window.api.getKey());
    if (!hasSession && mode !== "supabase") {
      btn.hidden = true;
      return;
    }
    btn.hidden = !(
      (mode === "supabase" && window.api.getToken()) ||
      (mode === "key" && window.api.getKey()) ||
      Boolean(window.api.getToken())
    );
    if (btn.dataset.wired) return;
    btn.dataset.wired = "1";
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      btn.textContent = "Signing out…";
      const token = window.api.getToken();
      const cfg = window.SHORTLIST || {};
      const sbUrl = cfg.SUPABASE_URL || (health && health.supabase_url) || "";
      const sbAnon = cfg.SUPABASE_ANON_KEY || (health && health.supabase_anon_key) || "";
      if (token && sbUrl && sbAnon) {
        try {
          await fetch(sbUrl.replace(/\/+$/, "") + "/auth/v1/logout", {
            method: "POST",
            headers: { Authorization: "Bearer " + token, apikey: sbAnon },
          });
        } catch (e) { /* best-effort remote revoke */ }
      }
      window.api.clearAuth();
      if (mode === "supabase") {
        location.replace("login.html?logged_out=1");
      } else {
        location.reload();
      }
    });
  }

  function showError(el, err) {
    el.textContent = err && err.message ? err.message : String(err);
    el.hidden = false;
  }

  window.ui = {
    esc, $, $$, priorityBadge, statusLabel,
    getHealth, safeNextUrl, redirectToLogin,
    withAuth, setupLogout, showError,
  };
})();
