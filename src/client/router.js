const AUTH = {
  accesso: 'login',
  recupero: 'forgot',
  'crea-famiglia': 'create',
  onboarding: 'onboard'
};

const AUTH_PATH = {
  login: '/accesso',
  forgot: '/recupero',
  create: '/crea-famiglia',
  onboard: '/onboarding',
  invite: '/invito/valido',
  'invite-expired': '/invito/scaduto',
  'invite-revoked': '/invito/revocato'
};

const FIN = ['panoramica', 'movimenti', 'conti', 'budget', 'bollette', 'obiettivi', 'report'];
const CAL = ['mese', 'settimana', 'giorno', 'agenda'];
const LISTE = ['attivita', 'liste'];
const FAM = ['membri', 'documenti', 'impostazioni', 'cestino'];
const SETTINGS = [
  'profilo', 'famiglia', 'aspetto', 'formati', 'notifiche', 'categorie',
  'connessioni', 'esportazione', 'conservazione', 'sicurezza', 'app', 'demo'
];

export const SESSION_KEY = 'casa-session-v1';
export const THEME_KEY = 'casa-theme-v1';

export function readSession() {
  return null;
}

export function writeSession(user) {
  try { localStorage.setItem(SESSION_KEY, JSON.stringify({ user })); } catch (e) { /* demo */ }
}

export function clearSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch (e) { /* demo */ }
}

export function pathFromState(S) {
  if (S.auth) {
    if (S.auth === 'invite' && S.inviteToken && S.inviteToken !== 'valido') {
      return '/invito/' + encodeURIComponent(S.inviteToken);
    }
    return AUTH_PATH[S.auth] || '/accesso';
  }
  const r = S.route;
  if (r === 'oggi') return '/oggi';
  if (r === 'liste') {
    if (S.lst && S.lst.open) return '/liste/' + encodeURIComponent(S.lst.open);
    return '/liste/' + (S.sub.liste || 'attivita');
  }
  if (r === 'famiglia') {
    const sub = S.sub.famiglia || 'membri';
    if (sub === 'impostazioni' && S.fam && S.fam.page) {
      return '/famiglia/impostazioni/' + S.fam.page;
    }
    return '/famiglia/' + sub;
  }
  if (r === 'finanze') return '/finanze/' + (S.sub.finanze || 'panoramica');
  if (r === 'calendario') return '/calendario/' + (S.sub.calendario || 'mese');
  return '/' + r;
}

export function applyPath(app, pathname) {
  const S = app.S;
  let p = (pathname || '/').replace(/\/+$/, '') || '/';
  if (p === '/') p = S.user ? '/oggi' : '/accesso';
  const parts = p.split('/').filter(Boolean);

  S.inviteToken = null;

  if (parts[0] === 'accesso' || parts[0] === 'recupero' || parts[0] === 'crea-famiglia' || parts[0] === 'onboarding') {
    S.auth = AUTH[parts[0]];
    S.authErr = '';
    return;
  }
  if (parts[0] === 'invito') {
    const token = decodeURIComponent(parts[1] || 'valido');
    S.inviteToken = token;
    if (token === 'scaduto') S.auth = 'invite-expired';
    else if (token === 'revocato') S.auth = 'invite-revoked';
    else S.auth = 'invite';
    S.authErr = '';
    return;
  }

  S.auth = null;
  const area = parts[0] || 'oggi';
  if (area === 'oggi') {
    S.route = 'oggi';
    return;
  }
  if (area === 'finanze') {
    S.route = 'finanze';
    S.sub.finanze = FIN.includes(parts[1]) ? parts[1] : 'panoramica';
    return;
  }
  if (area === 'calendario') {
    S.route = 'calendario';
    S.sub.calendario = CAL.includes(parts[1]) ? parts[1] : 'mese';
    return;
  }
  if (area === 'liste') {
    S.route = 'liste';
    const second = parts[1];
    if (!second || LISTE.includes(second)) {
      S.sub.liste = LISTE.includes(second) ? second : 'attivita';
      S.lst.open = null;
    } else {
      S.sub.liste = 'liste';
      S.lst.open = decodeURIComponent(second);
    }
    return;
  }
  if (area === 'famiglia') {
    S.route = 'famiglia';
    const second = FAM.includes(parts[1]) ? parts[1] : 'membri';
    S.sub.famiglia = second;
    if (second === 'impostazioni' && SETTINGS.includes(parts[2])) S.fam.page = parts[2];
    else S.fam.page = null;
    return;
  }
  S.route = 'oggi';
}

export function wireHistory(app) {
  const origRf = app.rf.bind(app);
  const origGo = app.go.bind(app);
  const origSetSub = app.setSub.bind(app);
  const origBack = app.back.bind(app);

  app._skipUrl = false;
  app._pushNext = false;

  const sync = (mode) => {
    const next = pathFromState(app.S);
    const cur = window.location.pathname + (window.location.search || '');
    if (next === cur) return;
    if (mode === 'push') window.history.pushState({ casa: true }, '', next);
    else window.history.replaceState({ casa: true }, '', next);
  };

  app.rf = function rf() {
    origRf();
    if (app._skipUrl) return;
    sync(app._pushNext ? 'push' : 'replace');
    app._pushNext = false;
  };

  app.go = function go(route, sub) {
    app._pushNext = true;
    origGo(route, sub);
  };
  app.setSub = function setSub(route, sub) {
    app._pushNext = true;
    origSetSub(route, sub);
  };
  app.back = function back() {
    app._pushNext = true;
    origBack();
  };

  window.addEventListener('popstate', () => {
    app._skipUrl = true;
    applyPath(app, window.location.pathname);
    origRf();
    app._skipUrl = false;
  });

  return { sync };
}
