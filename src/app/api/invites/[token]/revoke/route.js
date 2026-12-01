import { requireViewer } from "../../../../../lib/auth.js";
import { sql } from "../../../../../lib/db.js";
import { error, json, sameOrigin } from "../../../../../lib/http.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request, { params }) {
  if (!sameOrigin(request)) return error(403, "Origine non valida.");
  const auth = await requireViewer(request);
  if (auth.error) return auth.error;
  if (auth.viewer.role !== "admin") return error(403, "Solo un amministratore può revocare un invito.");
  const token = decodeURIComponent((await params).token || "");
  const rows = await sql(
    "select id, family_id, status from invites where token = $1 or id = $1 limit 1",
    [token],
  );
  const invite = rows[0];
  if (!invite || invite.family_id !== auth.viewer.familyId) return error(404, "Invito non trovato.");
  await sql("update invites set status = 'revoked' where id = $1", [invite.id]);
  return json({ ok: true });
}
