import { sql } from "./db.js";
import { addDaysISO, asISODate, familyCode, newId, slugFromName, todayRome } from "./crypto.js";

const DATA_V = 3;

const DEFAULT_CATS = [
  { id: "alimentari", name: "Alimentari", icon: "cart", t: 1, kind: "out" },
  { id: "trasporti", name: "Trasporti", icon: "car", t: 0, kind: "out" },
  { id: "casa", name: "Casa", icon: "home", t: 2, kind: "out" },
  { id: "altro", name: "Altro", icon: "dots", t: 3, kind: "out" },
  { id: "salute", name: "Salute", icon: "heart", t: 6, kind: "out" },
  { id: "svago", name: "Svago", icon: "sparkle", t: 5, kind: "out" },
  { id: "scuola", name: "Scuola", icon: "book", t: 8, kind: "out" },
  { id: "stipendio", name: "Stipendio", icon: "wallet", t: 4, kind: "in" },
  { id: "rimborso", name: "Altre entrate", icon: "gift", t: 9, kind: "in" },
];

function clone(o) {
  return JSON.parse(JSON.stringify(o));
}

export function emptyFamilyPayload({ slug, name, email, role, familyName, color = 0 }) {
  const today = todayRome();
  return {
    v: DATA_V,
    members: [{ id: slug, name, role, t: color, child: false, email }],
    invites: [],
    cats: DEFAULT_CATS,
    accounts: [
      { id: "comune", name: "Conto comune", type: "bank", init: 0, ref: today, liquid: true, vis: "family" },
      { id: "p_" + slug, name: "Conto personale " + name, type: "bank", init: 0, ref: today, liquid: true, vis: "me", owner: slug },
    ],
    mov: [],
    bills: [],
    occ: [],
    budgets: {},
    history: [],
    goals: [],
    events: [],
    tasks: [],
    lists: [],
    docs: [],
    notifs: [],
    trash: [],
    sessions: [],
    settings: {
      family: familyName,
      currency: "EUR",
      locale: "it-IT",
      week: "Lunedì",
      retention: 30,
      alerts: { a: 80, b: 100 },
      notif: { event: true, task: true, bill: true, budget: true, doc: true, lead: "1d", quietOn: true, quietFrom: "22:00", quietTo: "07:00", push: "none" },
      cal: { google: "off", apple: "off" },
    },
    csvSample: [],
  };
}

function isPrivateOther(item, slug) {
  return item && item.vis === "me" && item.owner && item.owner !== slug;
}

const ITEM_KEYS = ["mov", "events", "tasks", "lists", "docs", "accounts", "trash", "goals", "bills", "occ"];
const PRIVATE_KEYS = ["mov", "events", "tasks", "lists", "docs", "accounts", "trash", "goals"];

function itemOwner(item) {
  if (!item || typeof item !== "object") return null;
  if (typeof item.owner === "string" && item.owner) return item.owner;
  return null;
}

function canUpdateItem(item, slug, role) {
  if (!item || typeof item !== "object") return false;
  const owner = itemOwner(item);
  // «Solo io» is never writable by another member, including admins.
  if (item.vis === "me") return owner === slug;
  if (owner === slug || role === "admin") return true;
  // Unowned shared household rows may be edited in place by any member.
  return !owner;
}

function canDeleteItem(item, slug, role) {
  if (!item || typeof item !== "object") return false;
  const owner = itemOwner(item);
  if (item.vis === "me") return owner === slug;
  if (role === "admin") return true;
  return owner === slug;
}

function canCreateItem(item, slug, role) {
  if (!item || typeof item !== "object" || !item.id) return false;
  if (item.vis === "me") return itemOwner(item) === slug;
  const owner = itemOwner(item);
  if (!owner || owner === slug) return true;
  return role === "admin";
}

function normalizeIncoming(item, slug, role, existing) {
  const next = clone(item);
  if (next.vis === "me") {
    next.owner = slug;
    return next;
  }
  if (existing) {
    const prevOwner = itemOwner(existing);
    if (prevOwner && role !== "admin") next.owner = prevOwner;
    else if (!next.owner && prevOwner) next.owner = prevOwner;
  } else if (!next.owner) {
    next.owner = slug;
  } else if (next.owner !== slug && role !== "admin") {
    next.owner = slug;
  }
  return next;
}

function indexById(list) {
  const map = new Map();
  if (!Array.isArray(list)) return map;
  for (const item of list) {
    if (item && item.id != null) map.set(String(item.id), item);
  }
  return map;
}

function mergeItemArray(serverList, clientList, slug, role) {
  const serverMap = indexById(serverList);
  const clientMap = indexById(clientList);
  const out = [];
  const seen = new Set();

  for (const [id, serverItem] of serverMap) {
    seen.add(id);
    if (clientMap.has(id)) {
      if (canUpdateItem(serverItem, slug, role)) {
        out.push(normalizeIncoming(clientMap.get(id), slug, role, serverItem));
      } else {
        out.push(clone(serverItem));
      }
      continue;
    }
    if (canDeleteItem(serverItem, slug, role)) continue;
    out.push(clone(serverItem));
  }

  for (const [id, clientItem] of clientMap) {
    if (seen.has(id)) continue;
    if (!canCreateItem(clientItem, slug, role)) continue;
    out.push(normalizeIncoming(clientItem, slug, role, null));
  }

  return out;
}

function mergeNotifs(serverList, clientList, slug) {
  const others = Array.isArray(serverList)
    ? serverList.filter((n) => !Array.isArray(n.to) || !n.to.includes(slug))
    : [];
  const mine = Array.isArray(clientList)
    ? clientList.filter((n) => Array.isArray(n.to) && n.to.includes(slug))
    : [];
  return others.concat(mine);
}

export function filterPayload(payload, slug, role = "member") {
  const out = clone(payload || {});
  for (const key of PRIVATE_KEYS) {
    if (Array.isArray(out[key])) out[key] = out[key].filter((item) => !isPrivateOther(item, slug));
  }
  if (Array.isArray(out.notifs)) {
    out.notifs = out.notifs.filter((n) => Array.isArray(n.to) && n.to.includes(slug));
  }
  if (Array.isArray(out.invites) && role !== "admin") {
    out.invites = out.invites.map((invite) => {
      const safe = { ...invite };
      delete safe.token;
      delete safe.url;
      return safe;
    });
  }
  return out;
}

export function mergePayload(serverPayload, clientPayload, slug, role = "member") {
  const server = serverPayload && typeof serverPayload === "object" ? serverPayload : {};
  const client = clientPayload && typeof clientPayload === "object" ? clientPayload : {};
  const next = clone(server);
  next.v = DATA_V;

  for (const key of ITEM_KEYS) {
    next[key] = mergeItemArray(server[key], client[key], slug, role);
  }

  next.notifs = mergeNotifs(server.notifs, client.notifs, slug);

  // Auth and membership live in Postgres — never trust the client blob for these.
  // Invite tokens stay in the invites table only; do not persist secrets in family_state.
  next.members = Array.isArray(server.members) ? clone(server.members) : [];
  next.invites = [];
  next.sessions = Array.isArray(server.sessions) ? clone(server.sessions) : [];

  if (role === "admin") {
    if (client.cats && Array.isArray(client.cats)) next.cats = clone(client.cats);
    if (client.budgets && typeof client.budgets === "object") next.budgets = clone(client.budgets);
    if (client.history && Array.isArray(client.history)) next.history = clone(client.history);
    if (client.settings && typeof client.settings === "object") {
      next.settings = Object.assign({}, server.settings || {}, clone(client.settings));
    }
    if (Array.isArray(client.csvSample)) next.csvSample = clone(client.csvSample);
  } else {
    next.cats = Array.isArray(server.cats) ? clone(server.cats) : DEFAULT_CATS;
    next.budgets = server.budgets && typeof server.budgets === "object" ? clone(server.budgets) : {};
    next.history = Array.isArray(server.history) ? clone(server.history) : [];
    next.settings = server.settings && typeof server.settings === "object" ? clone(server.settings) : {};
    next.csvSample = Array.isArray(server.csvSample) ? clone(server.csvSample) : [];
  }

  return next;
}

export async function listMembers(familyId) {
  return sql(
    "select id, slug, name, email, role, color, child from members where family_id = $1 order by created_at asc",
    [familyId],
  );
}

export async function listInvites(familyId) {
  return sql(
    "select id, email, role, token, exp, status, created_at from invites where family_id = $1 order by created_at desc",
    [familyId],
  );
}

export function membersForClient(rows, payload) {
  const fromDb = rows.map((m) => ({
    id: m.slug,
    name: m.name,
    role: m.role,
    t: m.color,
    child: !!m.child,
    email: m.email,
  }));
  const slugs = new Set(fromDb.map((m) => m.id));
  const children = Array.isArray(payload && payload.members)
    ? payload.members.filter((m) => m && m.child && !slugs.has(m.id))
    : [];
  return fromDb.concat(children);
}

export function invitesForClient(rows, origin, { includeSecrets = false } = {}) {
  const today = todayRome();
  return rows
    .filter((i) => i.status !== "accepted")
    .map((i) => {
      const base = {
        id: i.id,
        email: i.email,
        role: i.role,
        exp: asISODate(i.exp),
        status: asISODate(i.exp) < today && i.status === "pending" ? "expired" : i.status,
      };
      if (!includeSecrets) return base;
      return {
        ...base,
        token: i.token,
        url: origin ? `${origin}/invito/${encodeURIComponent(i.token)}` : "",
      };
    });
}

export async function hydratePayload(payload, familyId, origin, { role = "member" } = {}) {
  const [members, invites, family] = await Promise.all([
    listMembers(familyId),
    listInvites(familyId),
    sql("select name, code from families where id = $1", [familyId]),
  ]);
  const next = clone(payload || {});
  next.members = membersForClient(members, next);
  next.invites = invitesForClient(invites, origin, { includeSecrets: role === "admin" });
  next.settings = Object.assign({}, next.settings || {}, {
    family: family[0]?.name || next.settings?.family || "Famiglia",
    code: family[0]?.code,
  });
  return next;
}

export async function loadState(familyId) {
  const rows = await sql("select version, payload from family_state where family_id = $1", [familyId]);
  const row = rows[0];
  if (!row) return null;
  if (typeof row.payload === "string") {
    try {
      row.payload = JSON.parse(row.payload);
    } catch {
      row.payload = {};
    }
  }
  return row;
}

export async function saveState(familyId, version, payload) {
  await sql(
    "update family_state set version = $2, payload = $3, updated_at = now() where family_id = $1",
    [familyId, version, payload],
  );
}

export async function createFamily({ name, memberName, email, passwordHash }) {
  const familyId = newId();
  const memberId = newId();
  const slug = slugFromName(memberName);
  const code = familyCode();
  const payload = emptyFamilyPayload({
    slug,
    name: memberName,
    email,
    role: "admin",
    familyName: name,
    color: 0,
  });
  await sql("insert into families (id, name, code) values ($1, $2, $3)", [familyId, name, code]);
  await sql(
    "insert into members (id, family_id, slug, name, email, password_hash, role, color, child) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)",
    [memberId, familyId, slug, memberName, email.trim().toLowerCase(), passwordHash, "admin", 0, false],
  );
  await sql(
    "insert into family_state (family_id, version, payload) values ($1, 1, $2)",
    [familyId, payload],
  );
  return { familyId, memberId, slug, code };
}

export async function addMemberFromInvite({ invite, name, email, passwordHash }) {
  const memberId = newId();
  const slug = slugFromName(name);
  const members = await listMembers(invite.family_id);
  const color = members.length % 10;
  await sql(
    "insert into members (id, family_id, slug, name, email, password_hash, role, color, child) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)",
    [memberId, invite.family_id, slug, name, email.trim().toLowerCase(), passwordHash, invite.role, color, false],
  );
  await sql("update invites set status = 'accepted' where id = $1", [invite.id]);
  const state = await loadState(invite.family_id);
  if (state) {
    const payload = clone(state.payload);
    payload.members = payload.members || [];
    if (!payload.members.some((m) => m.id === slug)) {
      payload.members.push({ id: slug, name, role: invite.role, t: color, child: false, email: email.trim().toLowerCase() });
    }
    payload.accounts = payload.accounts || [];
    payload.accounts.push({
      id: "p_" + slug,
      name: "Conto personale " + name,
      type: "bank",
      init: 0,
      ref: todayRome(),
      liquid: true,
      vis: "me",
      owner: slug,
    });
    payload.notifs = payload.notifs || [];
    payload.notifs.unshift({
      id: "n" + newId().slice(0, 8),
      to: members.map((m) => m.slug),
      type: "sys",
      title: name + " è entrato in famiglia",
      text: "Invito accettato. I suoi elementi personali restano privati.",
      at: todayRome() + "T08:00",
      read: false,
      link: { k: "invite" },
    });
    payload.invites = (payload.invites || []).filter((i) => i.id !== invite.id);
    await saveState(invite.family_id, state.version + 1, payload);
  }
  return { memberId, slug, familyId: invite.family_id };
}

export async function createInvite({ familyId, email, role, days }) {
  const token = newId() + newId();
  const id = newId();
  const exp = addDaysISO(todayRome(), Math.min(30, Math.max(1, days || 7)));
  await sql(
    "insert into invites (id, family_id, email, role, token, exp, status) values ($1,$2,$3,$4,$5,$6,'pending')",
    [id, familyId, email.trim().toLowerCase(), role === "admin" ? "admin" : "member", token, exp],
  );
  return { id, token, exp, email: email.trim().toLowerCase(), role: role === "admin" ? "admin" : "member" };
}

export { DATA_V };
