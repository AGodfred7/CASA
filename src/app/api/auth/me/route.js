import { getViewer } from "../../../../lib/auth.js";
import { json } from "../../../../lib/http.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const viewer = await getViewer(request);
  if (!viewer) return json({ user: null }, 200);
  return json({
    user: viewer.slug,
    name: viewer.name,
    email: viewer.email,
    role: viewer.role,
    familyName: viewer.familyName,
    familyCode: viewer.familyCode,
  });
}
