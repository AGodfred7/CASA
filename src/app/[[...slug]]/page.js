"use client";

import dynamic from "next/dynamic";

const CasaApp = dynamic(() => import("../../client/CasaApp.jsx"), {
  ssr: false,
  loading: () => (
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
  ),
});

export default function Page() {
  return <CasaApp />;
}
