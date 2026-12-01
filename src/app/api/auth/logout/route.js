import { destroySession } from "../../../../lib/auth.js";
import { clearSessionCookie, json, sameOrigin, error } from "../../../../lib/http.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request) {
  if (!sameOrigin(request)) return error(403, "Origine non valida.");
  await destroySession(request);
  return json({ ok: true }, 200, { "set-cookie": clearSessionCookie() });
}
