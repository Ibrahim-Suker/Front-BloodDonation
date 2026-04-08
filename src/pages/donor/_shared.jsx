// src/pages/donor/_shared.jsx
// ─── مشترك بين كل صفحات الـ Donor ───────────────────────────

import { useAuth } from '../../context/AuthContext';

export const API = import.meta.env.VITE_API_URL ?? 'https://localhost:7085';

// ── authFetch — fetch مع Authorization header تلقائي ──────────
export function useAuthFetch() {
  const { user, logout } = useAuth();

  return async (endpoint, options = {}) => {
    const res = await fetch(`${API}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user?.token}`,
        ...options.headers,
      },
    });
    // لو الـ token انتهى → logout
    if (res.status === 401) { logout(); return null; }
    return res;
  };
}

// ── Badge component ────────────────────────────────────────────
export function Badge({ cls, label }) {
  return <span className={`dash-badge ${cls}`}>{label}</span>;
}

// ── StatCard ──────────────────────────────────────────────────
export function StatCard({ icon, value, label, sub, subType }) {
  return (
    <div className="dash-stat-card">
      <div className="dsc-icon">{icon}</div>
      <div className="dsc-val">{value ?? '—'}</div>
      <div className="dsc-label">{label}</div>
      {sub && (
        <div className={`dsc-sub ${subType === 'up' ? 'up' : subType === 'down' ? 'down' : ''}`}>
          {sub}
        </div>
      )}
    </div>
  );
}

// ── PageHead ──────────────────────────────────────────────────
export function PageHead({ title, sub, api, children }) {
  return (
    <div className="dash-page-head">
      <div>
        <h1 className="dash-page-title">{title}</h1>
        {sub  && <p className="dash-page-sub">{sub}</p>}
        {api  && <code className="dash-api-tag">{api}</code>}
      </div>
      {children && <div className="dash-page-actions">{children}</div>}
    </div>
  );
}

// ── Card ──────────────────────────────────────────────────────
export function Card({ title, api, children, style }) {
  return (
    <div className="dash-card" style={style}>
      {title && (
        <div className="dash-card-head">
          <span className="dash-card-title">{title}</span>
          {api && <code className="dash-api-tag">{api}</code>}
        </div>
      )}
      {children}
    </div>
  );
}

// ── Table ─────────────────────────────────────────────────────
export function Table({ cols, rows, empty = 'لا توجد بيانات' }) {
  return (
    <div className="dash-table-wrap">
      <table className="dash-table">
        <thead>
          <tr>{cols.map((c, i) => <th key={i}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0
            ? <tr><td colSpan={cols.length} className="dash-empty">{empty}</td></tr>
            : rows
          }
        </tbody>
      </table>
    </div>
  );
}

// ── Spinner ───────────────────────────────────────────────────
export function Spinner() {
  return (
    <div className="dash-spinner-wrap">
      <div className="dash-spinner" />
    </div>
  );
}

// ── Empty state ───────────────────────────────────────────────
export function Empty({ icon = '📭', text }) {
  return (
    <div className="dash-empty-state">
      <div className="des-icon">{icon}</div>
      <div className="des-text">{text}</div>
    </div>
  );
}

// ── Mini bar chart ────────────────────────────────────────────
export function BarChart({ data }) {
  const max = Math.max(...data.map(d => d.val), 1);
  return (
    <div className="mini-chart">
      {data.map((d, i) => (
        <div key={i} className="mc-col">
          <div className="mc-val">{d.val}</div>
          <div className="mc-bar-wrap">
            <div className="mc-bar" style={{ height: `${(d.val / max) * 100}%` }} />
          </div>
          <div className="mc-label">{d.label}</div>
        </div>
      ))}
    </div>
  );
}

// ── SHARED CSS ────────────────────────────────────────────────
export const DASH_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Syne:wght@700;800&display=swap');

.dash-root {
  --r:#C8102E; --rd:#8B000F; --rg:#FF2040;
  --bg:#080810; --bg2:#0E0E18; --bg3:#141420;
  --sur:#1A1A26; --sur2:#20202C;
  --bor:rgba(200,16,46,.22); --bor2:rgba(255,255,255,.07);
  --txt:#EDEAF5; --muted:#7874A0; --hint:#504C6A;
  --green-bg:rgba(34,197,94,.1); --green-bor:rgba(34,197,94,.25); --green-txt:#4ade80;
  --red-bg:rgba(239,68,68,.1);   --red-bor:rgba(239,68,68,.25);   --red-txt:#f87171;
  --warn-bg:rgba(245,158,11,.1); --warn-bor:rgba(245,158,11,.25); --warn-txt:#fbbf24;
  --blue-bg:rgba(59,130,246,.1); --blue-bor:rgba(59,130,246,.25); --blue-txt:#60a5fa;
  --radius:10px; --radius-lg:14px;
  font-family:'Cairo',sans-serif;
  color: var(--txt);
  min-height: 100vh;
  padding: 1.8rem;
}

/* ── Page head ── */
.dash-page-head {
  display:flex; align-items:flex-start; justify-content:space-between;
  flex-wrap:wrap; gap:1rem; margin-bottom:1.8rem;
}
.dash-page-title { font-family:'Syne',sans-serif; font-size:1.55rem; font-weight:800; margin-bottom:.2rem; }
.dash-page-sub   { font-size:.82rem; color:var(--muted); }
.dash-page-actions { display:flex; gap:.5rem; flex-wrap:wrap; align-items:center; }
.dash-api-tag {
  display:inline-block; font-family:monospace; font-size:.68rem;
  background:var(--sur); border:1px solid var(--bor2);
  border-radius:5px; padding:.15rem .5rem; color:var(--muted);
  margin-top:.35rem;
}

/* ── Stat cards ── */
.dash-stat-grid {
  display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr));
  gap:.9rem; margin-bottom:1.6rem;
}
.dash-stat-card {
  background:var(--sur); border:1px solid var(--bor2);
  border-radius:var(--radius-lg); padding:1.1rem 1.2rem;
  position:relative; overflow:hidden; transition:.2s;
}
.dash-stat-card:hover { border-color:var(--bor); transform:translateY(-2px); }
.dash-stat-card::after {
  content:''; position:absolute; bottom:0; left:0; right:0; height:2px;
  background:linear-gradient(90deg,var(--rd),var(--r)); opacity:.45;
}
.dsc-icon  { font-size:1.35rem; margin-bottom:.45rem; }
.dsc-val   { font-family:'Syne',sans-serif; font-size:1.8rem; font-weight:900; color:var(--rg); line-height:1; }
.dsc-label { font-size:.72rem; color:var(--muted); margin-top:.2rem; }
.dsc-sub   { font-size:.68rem; margin-top:.35rem; padding:.12rem .45rem; border-radius:50px; display:inline-block; }
.dsc-sub.up   { background:var(--green-bg); color:var(--green-txt); }
.dsc-sub.down { background:var(--red-bg);   color:var(--red-txt);   }

/* ── Grid layouts ── */
.dash-grid-2 { display:grid; grid-template-columns:repeat(auto-fit,minmax(300px,1fr)); gap:1.1rem; margin-bottom:1.3rem; }
.dash-grid-3 { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:1.1rem; margin-bottom:1.3rem; }

/* ── Card ── */
.dash-card {
  background:var(--sur); border:1px solid var(--bor2);
  border-radius:var(--radius-lg); overflow:hidden;
  margin-bottom:1.1rem;
}
.dash-card-head {
  display:flex; align-items:center; justify-content:space-between;
  padding:.85rem 1.2rem; border-bottom:1px solid var(--bor2);
}
.dash-card-title { font-size:.9rem; font-weight:700; }

/* ── Table ── */
.dash-table-wrap { overflow-x:auto; }
.dash-table { width:100%; border-collapse:collapse; }
.dash-table th {
  padding:.65rem 1.1rem; text-align:right; font-size:.68rem;
  color:var(--muted); font-weight:700; letter-spacing:.5px;
  text-transform:uppercase; border-bottom:1px solid var(--bor2);
  background:var(--bg3); white-space:nowrap;
}
.dash-table td {
  padding:.78rem 1.1rem; font-size:.83rem;
  border-bottom:1px solid rgba(255,255,255,.03);
}
.dash-table tr:last-child td { border:none; }
.dash-table tr:hover td { background:rgba(255,255,255,.018); }
.dash-empty { text-align:center; padding:2rem; color:var(--hint); font-size:.85rem; }

/* ── Badges ── */
.dash-badge {
  display:inline-flex; align-items:center; padding:.18rem .65rem;
  border-radius:50px; font-size:.7rem; font-weight:700;
}
.b-g { background:var(--green-bg); color:var(--green-txt); border:1px solid var(--green-bor); }
.b-r { background:var(--red-bg);   color:var(--red-txt);   border:1px solid var(--red-bor);   }
.b-y { background:var(--warn-bg);  color:var(--warn-txt);  border:1px solid var(--warn-bor);  }
.b-b { background:var(--blue-bg);  color:var(--blue-txt);  border:1px solid var(--blue-bor);  }

/* ── Blood tag ── */
.blood-tag {
  display:inline-block; background:rgba(200,16,46,.15);
  border:1px solid rgba(200,16,46,.3); border-radius:6px;
  padding:.15rem .55rem; font-size:.72rem; font-weight:900; color:var(--rg);
}

/* ── Buttons ── */
.btn-p {
  background:linear-gradient(135deg,var(--r),var(--rd)); border:none;
  border-radius:var(--radius); padding:.55rem 1.3rem;
  font-family:'Cairo',sans-serif; font-size:.85rem; font-weight:700;
  color:#fff; cursor:pointer; transition:.2s;
  box-shadow:0 3px 16px rgba(200,16,46,.3);
  display:inline-flex; align-items:center; gap:.4rem;
}
.btn-p:hover { transform:translateY(-1px); box-shadow:0 5px 22px rgba(200,16,46,.5); }
.btn-p:disabled { opacity:.6; cursor:not-allowed; transform:none; }

.btn-g {
  background:none; border:1px solid var(--bor2); border-radius:var(--radius);
  padding:.55rem 1.3rem; font-family:'Cairo',sans-serif; font-size:.85rem;
  color:var(--muted); cursor:pointer; transition:.2s;
  display:inline-flex; align-items:center; gap:.4rem;
}
.btn-g:hover { border-color:var(--bor); color:var(--txt); }

.btn-sm {
  background:none; border:1px solid var(--bor2); border-radius:6px;
  padding:.22rem .6rem; font-family:'Cairo',sans-serif; font-size:.72rem;
  color:var(--muted); cursor:pointer; transition:.15s;
}
.btn-sm:hover           { border-color:var(--bor); color:var(--txt); }
.btn-sm.danger:hover    { border-color:var(--red-txt); color:var(--red-txt); }
.btn-sm.success:hover   { border-color:var(--green-txt); color:var(--green-txt); }

/* ── Forms ── */
.dash-form { max-width:560px; }
.fg { margin-bottom:1.1rem; }
.fl {
  display:flex; justify-content:space-between; align-items:center;
  font-size:.72rem; color:var(--muted); font-weight:700;
  margin-bottom:.38rem; text-transform:uppercase; letter-spacing:.5px;
}
.fi {
  width:100%; background:var(--sur2); border:1px solid var(--bor2);
  border-radius:var(--radius); padding:.65rem 1rem;
  font-family:'Cairo',sans-serif; font-size:.88rem; color:var(--txt);
  transition:.2s; outline:none;
}
.fi:focus { border-color:var(--r); box-shadow:0 0 0 3px rgba(200,16,46,.1); }
.fi::placeholder { color:var(--hint); }
.fi:disabled { opacity:.5; cursor:not-allowed; }
select.fi { cursor:pointer; }
.fgrid-2 { display:grid; grid-template-columns:1fr 1fr; gap:.8rem; }

/* blood picker */
.bp-wrap { display:flex; flex-wrap:wrap; gap:.4rem; }
.bp-opt {
  background:none; border:1px solid var(--bor2); border-radius:7px;
  padding:.28rem .7rem; font-size:.8rem; font-weight:900; color:var(--muted);
  cursor:pointer; transition:.15s; font-family:'Cairo',sans-serif;
}
.bp-opt:hover { border-color:var(--bor); color:var(--txt); }
.bp-opt.on { background:rgba(200,16,46,.15); border-color:var(--r); color:var(--rg); }

/* ── Alert ── */
.dash-alert {
  border-radius:var(--radius); padding:.65rem .9rem;
  font-size:.83rem; margin-bottom:1rem; animation:dashFade .2s ease;
}
.dash-alert.error   { background:var(--red-bg);   border:1px solid var(--red-bor);   color:var(--red-txt);   }
.dash-alert.success { background:var(--green-bg); border:1px solid var(--green-bor); color:var(--green-txt); }
@keyframes dashFade { from{opacity:0;transform:translateY(-6px)} to{opacity:1;transform:translateY(0)} }

/* ── Spinner ── */
.dash-spinner-wrap { display:flex; justify-content:center; padding:3rem; }
.dash-spinner {
  width:32px; height:32px; border-radius:50%;
  border:2px solid var(--bor2); border-top-color:var(--r);
  animation:spin .7s linear infinite;
}
@keyframes spin { to{transform:rotate(360deg)} }

/* ── Empty state ── */
.dash-empty-state { text-align:center; padding:3rem 1rem; }
.des-icon { font-size:2.5rem; margin-bottom:.8rem; opacity:.5; }
.des-text { font-size:.85rem; color:var(--muted); }

/* ── Mini bar chart ── */
.mini-chart { display:flex; align-items:flex-end; gap:.5rem; height:110px; padding:.5rem 0; }
.mc-col { flex:1; display:flex; flex-direction:column; align-items:center; gap:.3rem; }
.mc-val { font-size:.62rem; color:var(--rg); font-weight:700; }
.mc-bar-wrap { flex:1; width:100%; display:flex; align-items:flex-end; }
.mc-bar { width:100%; border-radius:4px 4px 0 0; background:linear-gradient(to top,var(--rd),var(--r)); min-height:3px; transition:.4s; }
.mc-label { font-size:.6rem; color:var(--muted); text-align:center; }

/* ── Notif item ── */
.notif-item {
  display:flex; gap:.8rem; padding:.9rem 1.1rem;
  border-bottom:1px solid rgba(255,255,255,.03);
  align-items:flex-start; transition:.15s; cursor:pointer;
}
.notif-item:hover { background:rgba(255,255,255,.018); }
.notif-item:last-child { border:none; }
.notif-item.unread { background:rgba(200,16,46,.04); }
.notif-dot { width:7px; height:7px; border-radius:50%; flex-shrink:0; margin-top:.38rem; }
.notif-dot.unread { background:var(--r); }
.notif-dot.read   { background:var(--muted); opacity:.4; }
.notif-text { font-size:.83rem; line-height:1.65; flex:1; }
.notif-time { font-size:.68rem; color:var(--muted); white-space:nowrap; }

/* ── Responsive ── */
@media (max-width:640px) {
  .dash-root { padding:1rem; }
  .dash-grid-2,.dash-grid-3 { grid-template-columns:1fr; }
  .fgrid-2 { grid-template-columns:1fr; }
  .dash-page-head { flex-direction:column; }
}
`;