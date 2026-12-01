import { createSession, hashPassword } from "../../../../lib/auth.js";
import { isEmail } from "../../../../lib/crypto.js";
import { sql } from "../../../../lib/db.js";
import { clientKey, error, json, rateLimit, readJson, sameOrigin, sessionCookie } from "../../../../lib/http.js";
import { createFamily } from "../../../../lib/state.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  if (!sameOrigin(request)) return error(403, "Origine non valida.");
  if (!rateLimit("register:" + clientKey(request), 10, 15 * 60 * 1000)) {
    return error(429, "Troppi tentativi. Riprova tra qualche minuto.");
  }
  const body = await readJson(request);
  if (!body) return error(400, "Richiesta non valida.");
  const familyName = String(body.familyName || body.fam || "").trim();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || body.pass || "");
  if (!familyName || !name) return error(400, "Inserisci il nome della famiglia e il tuo nome.");
  if (!isEmail(email)) return error(400, "Inserisci un indirizzo email valido.");
  if (password.length < 8) return error(400, "La password deve avere almeno 8 caratteri.");
  const existing = await sql("select id from members where lower(email) = $1 limit 1", [email]);
  if (existing.length) return error(409, "Questa email è già registrata. Accedi, oppure usa un altro indirizzo.");
  const passwordHash = await hashPassword(password);
  const created = await createFamily({ name: familyName, memberName: name, email, passwordHash });
  const session = await createSession(created.memberId);
  return json(
    { ok: true, user: created.slug, familyCode: created.code, name },
    200,
    { "set-cookie": sessionCookie(session.token, session.expires) },
  );
}
