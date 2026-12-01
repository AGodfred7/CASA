async function parse(res) {
  const text = await res.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: "Risposta non valida dal server." };
  }
  return { ok: res.ok, status: res.status, data };
}

async function send(url, opts = {}) {
  const method = (opts.method || "GET").toUpperCase();
  const headers = { ...(opts.headers || {}) };
  if (method !== "GET" && method !== "HEAD") headers["content-type"] = "application/json";
  const res = await fetch(url, {
    credentials: "same-origin",
    ...opts,
    method,
    headers,
  });
  return parse(res);
}

export const api = {
  me() {
    return send("/api/auth/me", { method: "GET", headers: {} });
  },
  login(email, password) {
    return send("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
  },
  logout() {
    return send("/api/auth/logout", { method: "POST", body: "{}" });
  },
  register({ familyName, name, email, password }) {
    return send("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ familyName, name, email, password }),
    });
  },
  getState() {
    return send("/api/state", { method: "GET", headers: {} });
  },
  putState(version, data) {
    return send("/api/state", { method: "PUT", body: JSON.stringify({ version, data }) });
  },
  getInvite(token) {
    return send("/api/invites/" + encodeURIComponent(token), { method: "GET", headers: {} });
  },
  acceptInvite(token, { name, email, password }) {
    return send("/api/invites/" + encodeURIComponent(token) + "/accept", {
      method: "POST",
      body: JSON.stringify({ name, email, password }),
    });
  },
  createInvite({ email, role, days }) {
    return send("/api/invites", { method: "POST", body: JSON.stringify({ email, role, days }) });
  },
  revokeInvite(idOrToken) {
    return send("/api/invites/" + encodeURIComponent(idOrToken) + "/revoke", {
      method: "POST",
      body: "{}",
    });
  },
};
