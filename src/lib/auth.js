import { sql } from "./db.js";
import { hashPassword, newId, randomToken, sha256, verifyPassword } from "./crypto.js";
import { clearSessionCookie, json, readCookie, sessionCookie } from "./http.js";

const SESSION_DAYS = 30;

export async function createSession(memberId) {
  const token = randomToken(32);
  const expires = new Date(Date.now() + SESSION_DAYS * 864e5);
  await sql(
    "insert into sessions (id, member_id, token_hash, expires_at) values ($1, $2, $3, $4)",
    [newId(), memberId, sha256(token), expires.toISOString()],
  );
  return { token, expires };
}

export async function destroySession(request) {
  const token = readCookie(request);
  if (token) {
    await sql("delete from sessions where token_hash = $1", [sha256(token)]);
  }
}

export async function getViewer(request) {
  const token = readCookie(request);
  if (!token) return null;
  const rows = await sql(
    `select s.id as session_id, s.expires_at, m.id, m.family_id, m.slug, m.name, m.email, m.role, m.color, m.child, f.name as family_name, f.code as family_code
     from sessions s
     join members m on m.id = s.member_id
     join families f on f.id = m.family_id
     where s.token_hash = $1
     limit 1`,
    [sha256(token)],
  );
  const row = rows[0];
  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    await sql("delete from sessions where id = $1", [row.session_id]);
    return null;
  }
  return {
    sessionId: row.session_id,
    id: row.id,
    familyId: row.family_id,
    slug: row.slug,
    name: row.name,
    email: row.email,
    role: row.role,
    color: row.color,
    child: row.child,
    familyName: row.family_name,
    familyCode: row.family_code,
  };
}

export async function requireViewer(request) {
  const viewer = await getViewer(request);
  if (!viewer) return { error: json({ error: "Devi accedere." }, 401) };
  return { viewer };
}

export function publicMember(row) {
  return {
    id: row.slug,
    memberId: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    t: row.color,
    child: row.child,
  };
}

export async function authenticate(email, password) {
  const rows = await sql(
    "select id, family_id, slug, name, email, password_hash, role, color, child from members where lower(email) = lower($1) limit 1",
    [email.trim()],
  );
  const row = rows[0];
  if (!row) return null;
  const ok = await verifyPassword(password, row.password_hash);
  if (!ok) return null;
  return row;
}

export { hashPassword, sessionCookie, clearSessionCookie };
