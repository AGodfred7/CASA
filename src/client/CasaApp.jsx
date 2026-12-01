"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Component, emptyData } from "./engine.js";
import { compileTemplate } from "./runtime.jsx";
import { applyPath, wireHistory, pathFromState, THEME_KEY } from "./router.js";
import { templateHtml } from "./template.js";
import { api } from "./api.js";
import "./styles.css";

const renderTpl = compileTemplate(templateHtml);

function readTheme() {
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === "chiaro" || t === "scuro" || t === "sistema") return t;
  } catch {
    /* local only */
  }
  return "sistema";
}

function createApp({ user, data, version, startAuth, inviteInfo }) {
  const path = window.location.pathname;
  const onAuthRoute = /^\/(accesso|recupero|crea-famiglia|onboarding|invito)(\/|$)/.test(path);

  const app = new Component({
    persist: true,
    theme: readTheme(),
    user: user || "",
    startAuth: user && !onAuthRoute ? null : startAuth || "login",
    startRoute: "oggi",
    initialData: data || emptyData(),
    version: version || 1,
  });

  app._api = api;
  app._version = version || 1;
  app._inviteInfo = inviteInfo || null;

  app._onLogin = () => {};
  app._onLogout = () => {
    api.logout().catch(() => {});
  };
  app._beforeRf = () => {
    try {
      localStorage.setItem(THEME_KEY, app.S.theme);
    } catch {
      /* local only */
    }
  };
  app._onSave = async (payload, ver) => {
    const res = await api.putState(ver, payload);
    if (res.status === 409 && res.data && res.data.data) {
      app.D = res.data.data;
      app._version = res.data.version;
      app.toast("Qualcuno ha aggiornato i dati. Ho ricaricato la versione più recente.");
      app.rf();
      return res.data;
    }
    if (!res.ok) {
      app.toast(res.data.error || "Salvataggio non riuscito.");
      return null;
    }
    app._version = res.data.version;
    if (res.data.data) {
      app.D.members = res.data.data.members;
      app.D.invites = res.data.data.invites;
      if (res.data.data.settings) {
        app.D.settings = Object.assign({}, app.D.settings, res.data.data.settings);
      }
    }
    return res.data;
  };

  applyPath(app, path);
  if (user && !onAuthRoute) {
    app.S.auth = null;
    app.S.user = user;
  } else if (!user && !app.S.auth) {
    app.S.auth = "login";
  }
  if (inviteInfo) {
    app._inviteInfo = inviteInfo;
    if (inviteInfo.status === "expired") app.S.auth = "invite-expired";
    else if (inviteInfo.status === "revoked") app.S.auth = "invite-revoked";
    else if (inviteInfo.status === "pending") {
      app.S.auth = "invite";
      if (inviteInfo.email) app.S.authF.email = inviteInfo.email;
    } else app.S.auth = "invite-expired";
  }

  wireHistory(app);

  const next = pathFromState(app.S);
  if (window.location.pathname !== next) {
    window.history.replaceState({ casa: true }, "", next);
  }

  return app;
}

function CasaClient() {
  const [, setTick] = useState(0);
  const [boot, setBoot] = useState("loading");
  const appRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const path = window.location.pathname;
      const inviteMatch = path.match(/^\/invito\/([^/]+)/);
      let inviteInfo = null;
      if (inviteMatch) {
        const token = decodeURIComponent(inviteMatch[1]);
        const inv = await api.getInvite(token);
        inviteInfo = inv.ok
          ? { ...inv.data, token }
          : { status: inv.status === 410 ? "revoked" : "expired", token };
      }
      const me = await api.me();
      const user = me.ok && me.data.user ? me.data.user : null;
      let data = null;
      let version = 1;
      if (user && !inviteInfo) {
        const st = await api.getState();
        if (st.ok) {
          data = st.data.data;
          version = st.data.version;
        }
      }
      if (cancelled) return;
      const startAuth = inviteInfo
        ? "invite"
        : /^\/crea-famiglia/.test(path)
          ? "create"
          : /^\/recupero/.test(path)
            ? "forgot"
            : /^\/onboarding/.test(path)
              ? "onboard"
              : user
                ? null
                : "login";
      const app = createApp({ user, data, version, startAuth, inviteInfo });
      const prev = app._onUpdate;
      app._onUpdate = () => {
        if (typeof prev === "function") prev();
        setTick((n) => n + 1);
      };
      appRef.current = app;
      setBoot("ready");
    })().catch(() => {
      if (!cancelled) setBoot("error");
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const app = appRef.current;

  useEffect(() => {
    if (!app) return undefined;
    app.componentDidMount();
    return () => app.componentWillUnmount();
  }, [app]);

  useLayoutEffect(() => {
    if (app) app.componentDidUpdate();
  });

  if (boot === "loading") {
    return (
      <div className="app th-sys">
        <div className="shell">
          <div className="auth">
            <div className="acard">
              <h1>Casa</h1>
              <p>Caricamento…</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (boot === "error" || !app) {
    return (
      <div className="app th-sys">
        <div className="shell">
          <div className="auth">
            <div className="acard">
              <h1>Casa</h1>
              <p>Non riusciamo a raggiungere il server. Ricarica la pagina.</p>
              <button className="btn primary" type="button" onClick={() => window.location.reload()}>
                Riprova
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return renderTpl(app.renderVals());
}

export default function CasaApp() {
  return <CasaClient />;
}
