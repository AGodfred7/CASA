import { createSession, hashPassword } from "../../../../../lib/auth.js";
import { asISODate, isEmail, todayRome } from "../../../../../lib/crypto.js";
import { sql } from "../../../../../lib/db.js";
import { error, json, readJson, sameOrigin, sessionCookie } from "../../../../../lib/http.js";
import { addMemberFromInvite } from "../../../../../lib/state.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request, { params }) {
  if (!sameOrigin(request)) return error(403, "Origine non valida.");
  const token = decodeURIComponent((await params).token || "");
  const body = await readJson(request);
  if (!body) return error(400, "Richiesta non valida.");
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || body.pass || "");
  if (!name) return error(400, "Inserisci il tuo nome.");
  if (!isEmail(email)) return error(400, "Inserisci un indirizzo email valido.");
  if (password.length < 8) return error(400, "La password deve avere almeno 8 caratteri.");
  const rows = await sql(
    "select id, family_id, email, role, exp, status from invites where token = $1 limit 1",
    [token],
  );
  const invite = rows[0];
  if (!invite) return error(404, "Invito non trovato.");
  if (invite.status === "revoked") return error(410, "L'amministratore ha annullato questo invito.");
  if (invite.status !== "pending") return error(410, "Questo invito non è più valido.");
  if (asISODate(invite.exp) < todayRome()) return error(410, "Questo invito è scaduto.");
  if (email !== String(invite.email).toLowerCase()) {
    return error(400, "Usa l'indirizzo email a cui è stato inviato l'invito.");
  }
  const existing = await sql("select id from members where lower(email) = $1 limit 1", [email]);
  if (existing.length) return error(409, "Questa email è già registrata. Accedi con la tua password.");
  const passwordHash = await hashPassword(password);
  const created = await addMemberFromInvite({ invite, name, email, passwordHash });
  const session = await createSession(created.memberId);
  return json(
    { ok: true, user: created.slug, name },
    200,
    { "set-cookie": sessionCookie(session.token, session.expires) },
  );
}
