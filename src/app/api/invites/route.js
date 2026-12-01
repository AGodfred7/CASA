import { requireViewer } from "../../../lib/auth.js";
import { isEmail } from "../../../lib/crypto.js";
import { sql } from "../../../lib/db.js";
import { error, json, originOf, readJson, sameOrigin } from "../../../lib/http.js";
import { createInvite } from "../../../lib/state.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  if (!sameOrigin(request)) return error(403, "Origine non valida.");
  const auth = await requireViewer(request);
  if (auth.error) return auth.error;
  if (auth.viewer.role !== "admin") return error(403, "Solo un amministratore può invitare.");
  const body = await readJson(request);
  if (!body) return error(400, "Richiesta non valida.");
  const email = String(body.email || "").trim().toLowerCase();
  const role = body.role === "admin" ? "admin" : "member";
  const days = Number(body.days) || 7;
  if (!isEmail(email)) return error(400, "Inserisci un indirizzo email valido.");
  const existingMember = await sql(
    "select id from members where family_id = $1 and lower(email) = $2 limit 1",
    [auth.viewer.familyId, email],
  );
  if (existingMember.length) return error(409, "Questa persona è già in famiglia.");
  const pending = await sql(
    "select id from invites where family_id = $1 and lower(email) = $2 and status = 'pending' limit 1",
    [auth.viewer.familyId, email],
  );
  if (pending.length) return error(409, "Esiste già un invito per questo indirizzo.");
  const invite = await createInvite({ familyId: auth.viewer.familyId, email, role, days });
  const origin = originOf(request);
  return json({
    ok: true,
    invite: {
      id: invite.id,
      email: invite.email,
      role: invite.role,
      exp: invite.exp,
      token: invite.token,
      url: `${origin}/invito/${encodeURIComponent(invite.token)}`,
    },
  });
}
