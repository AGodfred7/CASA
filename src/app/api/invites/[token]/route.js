import { asISODate, todayRome } from "../../../../lib/crypto.js";
import { sql } from "../../../../lib/db.js";
import { error, json } from "../../../../lib/http.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(_request, { params }) {
  const token = decodeURIComponent((await params).token || "");
  if (!token) return error(404, "Invito non trovato.");
  const rows = await sql(
    `select i.id, i.email, i.role, i.exp, i.status, f.name as family_name
     from invites i join families f on f.id = i.family_id
     where i.token = $1 limit 1`,
    [token],
  );
  const invite = rows[0];
  if (!invite) return json({ status: "missing" }, 404);
  const exp = asISODate(invite.exp);
  let status = invite.status;
  if (status === "pending" && exp < todayRome()) status = "expired";
  return json({
    status,
    email: invite.email,
    role: invite.role,
    exp,
    familyName: invite.family_name,
  });
}
