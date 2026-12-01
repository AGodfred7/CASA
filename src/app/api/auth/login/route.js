import { authenticate, createSession } from "../../../../lib/auth.js";
import { isEmail } from "../../../../lib/crypto.js";
import { clientKey, error, json, rateLimit, readJson, sameOrigin, sessionCookie } from "../../../../lib/http.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  if (!sameOrigin(request)) return error(403, "Origine non valida.");
  if (!rateLimit("login:" + clientKey(request), 20, 15 * 60 * 1000)) {
    return error(429, "Troppi tentativi. Riprova tra qualche minuto.");
  }
  const body = await readJson(request);
  if (!body) return error(400, "Richiesta non valida.");
  const email = String(body.email || "").trim();
  const password = String(body.password || body.pass || "");
  if (!isEmail(email) || password.length < 8) {
    return error(400, "Email o password non corrette.");
  }
  const member = await authenticate(email, password);
  if (!member) return error(401, "Email o password non corrette.");
  const session = await createSession(member.id);
  return json(
    { ok: true, user: member.slug, name: member.name },
    200,
    { "set-cookie": sessionCookie(session.token, session.expires) },
  );
}
