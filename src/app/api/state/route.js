import { requireViewer } from "../../../lib/auth.js";
import { error, json, originOf, readJson, sameOrigin } from "../../../lib/http.js";
import { filterPayload, hydratePayload, loadState, mergePayload, saveState } from "../../../lib/state.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request) {
  const auth = await requireViewer(request);
  if (auth.error) return auth.error;
  const row = await loadState(auth.viewer.familyId);
  if (!row) return error(404, "Dati della famiglia non trovati.");
  const hydrated = await hydratePayload(row.payload, auth.viewer.familyId, originOf(request), {
    role: auth.viewer.role,
  });
  return json({
    version: row.version,
    data: filterPayload(hydrated, auth.viewer.slug, auth.viewer.role),
    user: auth.viewer.slug,
    name: auth.viewer.name,
    familyName: auth.viewer.familyName,
    familyCode: auth.viewer.familyCode,
  });
}

export async function PUT(request) {
  if (!sameOrigin(request)) return error(403, "Origine non valida.");
  const auth = await requireViewer(request);
  if (auth.error) return auth.error;
  const body = await readJson(request);
  if (!body || typeof body.data !== "object" || body.data == null) {
    return error(400, "Dati mancanti.");
  }
  if (JSON.stringify(body.data).length > 1_500_000) {
    return error(413, "Troppi dati da salvare.");
  }
  const row = await loadState(auth.viewer.familyId);
  if (!row) return error(404, "Dati della famiglia non trovati.");
  const clientVersion = Number(body.version);
  if (!Number.isFinite(clientVersion)) {
    return error(400, "Versione obbligatoria.");
  }
  if (clientVersion !== row.version) {
    const hydrated = await hydratePayload(row.payload, auth.viewer.familyId, originOf(request), {
      role: auth.viewer.role,
    });
    return json(
      {
        error: "I dati sono stati aggiornati da un altro dispositivo. Ricarico.",
        conflict: true,
        version: row.version,
        data: filterPayload(hydrated, auth.viewer.slug, auth.viewer.role),
      },
      409,
    );
  }
  const merged = mergePayload(row.payload, body.data, auth.viewer.slug, auth.viewer.role);
  const nextVersion = row.version + 1;
  await saveState(auth.viewer.familyId, nextVersion, merged);
  const hydrated = await hydratePayload(merged, auth.viewer.familyId, originOf(request), {
    role: auth.viewer.role,
  });
  return json({
    ok: true,
    version: nextVersion,
    data: filterPayload(hydrated, auth.viewer.slug, auth.viewer.role),
  });
}
