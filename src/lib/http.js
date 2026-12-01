const COOKIE = "casa_sid";
const MAX_AGE = 60 * 60 * 24 * 30;

export function json(data, status = 200, extra = {}) {
  return Response.json(data, {
    status,
    headers: {
      "cache-control": "private, no-store",
      ...extra,
    },
  });
}

export function error(status, message, extra = {}) {
  return json({ error: message, ...extra }, status);
}

export function readCookie(request, name = COOKIE) {
  const header = request.headers.get("cookie") || "";
  const parts = header.split(/;\s*/);
  for (const part of parts) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    if (part.slice(0, i) === name) return decodeURIComponent(part.slice(i + 1));
  }
  return "";
}

export function sessionCookie(token, expiresAt) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  const maxAge = Math.max(1, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000)) || MAX_AGE;
  return `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
}

export function clearSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}

export function sameOrigin(request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host;
    const host = (request.headers.get("x-forwarded-host") || request.headers.get("host") || new URL(request.url).host)
      .split(",")[0]
      .trim();
    return originHost === host;
  } catch {
    return false;
  }
}

export async function readJson(request) {
  try {
    const data = await request.json();
    return data && typeof data === "object" ? data : {};
  } catch {
    return null;
  }
}

const rateHits = new Map();

export function rateLimit(key, max, windowMs) {
  const now = Date.now();
  const next = (rateHits.get(key) || []).filter((t) => now - t < windowMs);
  next.push(now);
  rateHits.set(key, next);
  return next.length <= max;
}

export function clientKey(request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return request.headers.get("x-real-ip") || "local";
}

export function originOf(request) {
  try {
    const proto = (request.headers.get("x-forwarded-proto") || new URL(request.url).protocol.replace(":", "")).split(",")[0].trim();
    const host = (request.headers.get("x-forwarded-host") || request.headers.get("host") || new URL(request.url).host)
      .split(",")[0]
      .trim();
    if (host) return `${proto}://${host}`;
    return new URL(request.url).origin;
  } catch {
    return "";
  }
}
