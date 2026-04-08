import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// نفس الـ port المستخدم في AuthContext
const API = import.meta.env.VITE_API_URL ?? 'https://localhost:7085';

export default function Login() {
  const { login } = useAuth();
  const navigate   = useNavigate();

  const [form,    setForm]    = useState({ email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw,  setShowPw]  = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email || !form.password) {
      setError('من فضلك أدخل البريد الإلكتروني وكلمة المرور');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API}/api/auth/login`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ email: form.email, password: form.password }),
      });

      const data = await res.json();

      if (!res.ok) {
        // الـ backend بيرجع { message: '...' } أو string
        setError(data?.message ?? 'البريد أو كلمة المرور غلط');
        return;
      }

      // AuthContext.login بيستقبل الـ token كـ string مباشرة
      // الـ backend بيرجع { token: '...' }
      const role = login(data.token);

      // redirect حسب الـ role اللي رجع من jwtDecode جوه AuthContext
      if      (role === 'Admin')    navigate('/admin',    { replace: true });
      else if (role === 'Donor')    navigate('/donor',    { replace: true });
      else if (role === 'Receiver') navigate('/receiver', { replace: true });
      else                          navigate('/',         { replace: true });

    } catch {
      setError('حصلت مشكلة في الاتصال بالسيرفر');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-root" dir="rtl">

      {/* ── BG ── */}
      <div className="auth-bg"      aria-hidden />
      <div className="auth-glow"    aria-hidden />
      <div className="auth-grid"    aria-hidden />

      <div className="auth-wrap">

        {/* ── Visual panel ── */}
        <div className="auth-visual">
          <div className="av-drop">
            <svg viewBox="0 0 80 96" fill="none" className="av-svg">
              <path d="M40 4C40 4 8 40 8 60C8 78.8 22.4 92 40 92C57.6 92 72 78.8 72 60C72 40 40 4 40 4Z"
                fill="url(#avGrad)" />
              <defs>
                <linearGradient id="avGrad" x1="40" y1="4" x2="40" y2="92" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FF2244" />
                  <stop offset="100%" stopColor="#5C0010" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h2 className="av-title">أهلاً بك من جديد</h2>
          <p className="av-sub">سجّل دخولك وتابع رحلة التبرع بالدم</p>
          <div className="av-bullets">
            {[
              'تابع تبرعاتك وطلباتك',
              'استقبل إشعارات فورية لفصيلة دمك',
              'اكتشف أقرب حملات التبرع',
            ].map((b, i) => (
              <div key={i} className="av-bullet">
                <span className="av-check">✓</span>
                {b}
              </div>
            ))}
          </div>
          <div className="av-bottom">
            ما عندكش حساب؟{' '}
            <Link to="/register" className="av-link">سجّل الآن</Link>
          </div>
        </div>

        {/* ── Form panel ── */}
        <div className="auth-form-panel">
          <Link to="/" className="auth-logo">
            <svg width="20" height="24" viewBox="0 0 40 48" fill="none">
              <path d="M20 2C20 2 4 20 4 30C4 39.4 11.2 46 20 46C28.8 46 36 39.4 36 30C36 20 20 2 20 2Z" fill="url(#lg)" />
              <defs><linearGradient id="lg" x1="20" y1="2" x2="20" y2="46"><stop stopColor="#FF2244"/><stop offset="1" stopColor="#8B000F"/></linearGradient></defs>
            </svg>
            DamPlus
          </Link>

          <h1 className="af-title">تسجيل الدخول</h1>
        

          <form onSubmit={handleSubmit} noValidate>

            {/* Email */}
            <div className="fg">
              <label className="fl">البريد الإلكتروني</label>
              <input
                className="fi"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                autoComplete="email"
                autoFocus
                dir="ltr"
              />
            </div>

            {/* Password */}
            <div className="fg">
              <label className="fl">
                كلمة المرور
                <Link to="/forgot-password" className="fl-link">نسيت كلمة المرور؟</Link>
              </label>
              <div className="fi-wrap">
                <input
                  className="fi"
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  autoComplete="current-password"
                  dir="ltr"
                />
                <button
                  type="button"
                  className="fi-eye"
                  onClick={() => setShowPw(p => !p)}
                  aria-label={showPw ? 'إخفاء' : 'إظهار'}
                >
                  {showPw ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="af-error" role="alert">
                ⚠️ {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="af-submit"
              disabled={loading}
            >
              {loading ? <span className="af-spinner" /> : null}
              {loading ? 'جاري الدخول...' : 'تسجيل الدخول'}
            </button>

          </form>

          <p className="af-switch">
            ما عندكش حساب؟{' '}
            <Link to="/register" className="af-switch-link">سجّل الآن مجاناً</Link>
          </p>
        </div>

      </div>

      <style>{AUTH_CSS}</style>
    </div>
  );
}

// ─── SHARED CSS (used by Login + Register) ────────────────────
export const AUTH_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&family=Syne:wght@700;800&display=swap');

.auth-root {
  --r:#C8102E; --rd:#8B000F; --rg:#FF2040;
  --bg:#080810; --bg2:#0E0E18; --bg3:#141420;
  --sur:#1A1A26; --sur2:#20202C;
  --bor:rgba(200,16,46,.22); --bor2:rgba(255,255,255,.07);
  --txt:#EDEAF5; --muted:#7874A0; --hint:#504C6A;
  --green:rgba(34,197,94,.1); --green-bor:rgba(34,197,94,.3); --green-txt:#4ade80;
  --red-bg:rgba(239,68,68,.08); --red-bor:rgba(239,68,68,.25); --red-txt:#f87171;
  --radius:10px; --radius-lg:16px;
  min-height: 100vh;
  background: var(--bg);
  color: var(--txt);
  font-family: 'Cairo', sans-serif;
  display: flex; align-items: center; justify-content: center;
  padding: 1.5rem;
  position: relative; overflow: hidden;
}

/* BG effects */
.auth-bg {
  position:fixed; inset:0;
  background: radial-gradient(ellipse 60% 60% at 70% 30%, rgba(200,16,46,.1), transparent 65%),
              radial-gradient(ellipse 40% 50% at 20% 80%, rgba(200,16,46,.06), transparent 60%);
  pointer-events:none;
}
.auth-glow {
  position:fixed; top:-20%; right:-10%;
  width:50vw; height:50vw; border-radius:50%;
  background:radial-gradient(circle, rgba(200,16,46,.1), transparent 65%);
  pointer-events:none;
  animation: authGlow 6s ease-in-out infinite;
}
@keyframes authGlow { 0%,100%{opacity:.6;transform:scale(1)} 50%{opacity:1;transform:scale(1.06)} }
.auth-grid {
  position:fixed; inset:0;
  background-image:
    linear-gradient(rgba(200,16,46,.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(200,16,46,.03) 1px, transparent 1px);
  background-size: 50px 50px;
  pointer-events:none;
}

/* Main wrapper */
.auth-wrap {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  max-width: 860px; width: 100%;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid var(--bor2);
  box-shadow: 0 24px 80px rgba(0,0,0,.6);
  animation: authFade .4s ease;
}
@keyframes authFade { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }

/* Visual panel */
.auth-visual {
  background: linear-gradient(145deg, #140008, #0A0018, #100008);
  padding: 3rem 2rem;
  display: flex; flex-direction: column; justify-content: center;
  position: relative; overflow: hidden;
  border-left: 1px solid var(--bor2);
}
.auth-visual::before {
  content:''; position:absolute; top:-40px; right:-40px;
  width:220px; height:220px; border-radius:50%;
  background:radial-gradient(circle, rgba(200,16,46,.22), transparent 70%);
}
.av-drop { margin-bottom: 1.6rem; }
.av-svg { width:70px; height:84px; filter: drop-shadow(0 0 20px rgba(200,16,46,.4)); animation: dropBob 3s ease-in-out infinite; }
@keyframes dropBob { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
.av-title { font-family:'Syne',sans-serif; font-size:1.55rem; font-weight:800; margin-bottom:.6rem; }
.av-sub { font-size:.82rem; color:var(--muted); line-height:1.7; margin-bottom:1.6rem; }
.av-bullets { display:flex; flex-direction:column; gap:.65rem; margin-bottom:2rem; }
.av-bullet { display:flex; align-items:center; gap:.6rem; font-size:.82rem; color:rgba(237,234,245,.7); }
.av-check {
  width:18px; height:18px; border-radius:50%;
  background:rgba(200,16,46,.2); border:1px solid var(--bor);
  display:flex; align-items:center; justify-content:center;
  font-size:.65rem; color:var(--rg); flex-shrink:0;
}
.av-bottom { font-size:.78rem; color:var(--muted); margin-top:auto; }
.av-link { color:var(--rg); text-decoration:none; font-weight:700; }
.av-link:hover { text-decoration:underline; }

/* Form panel */
.auth-form-panel {
  background: var(--bg2);
  padding: 2.8rem 2.4rem;
  display: flex; flex-direction: column; justify-content: center;
}
.auth-logo {
  display:inline-flex; align-items:center; gap:.5rem;
  font-family:'Syne',sans-serif; font-size:1.1rem; font-weight:800;
  color:var(--rg); text-decoration:none; margin-bottom:1.8rem;
}
.af-title { font-family:'Syne',sans-serif; font-size:1.5rem; font-weight:800; margin-bottom:.3rem; }
.af-sub { margin-bottom:1.6rem; }
.af-endpoint {
  font-family:monospace; font-size:.72rem;
  background:var(--sur); border:1px solid var(--bor2);
  border-radius:5px; padding:.18rem .55rem; color:var(--muted);
}

/* Form fields */
.fg { margin-bottom:1.1rem; }
.fl {
  display:flex; justify-content:space-between; align-items:center;
  font-size:.76rem; color:var(--muted); font-weight:700;
  margin-bottom:.38rem; text-transform:uppercase; letter-spacing:.5px;
}
.fl-link { font-size:.72rem; color:var(--rg); text-decoration:none; font-weight:400; text-transform:none; letter-spacing:0; }
.fl-link:hover { text-decoration:underline; }
.fi {
  width:100%; background:var(--sur); border:1px solid var(--bor2);
  border-radius:var(--radius); padding:.68rem 1rem;
  font-family:'Cairo',sans-serif; font-size:.9rem; color:var(--txt);
  transition:.2s; outline:none;
}
.fi:focus { border-color:var(--r); box-shadow:0 0 0 3px rgba(200,16,46,.1); }
.fi::placeholder { color:var(--hint); }
.fi-wrap { position:relative; }
.fi-wrap .fi { padding-left:2.5rem; }
.fi-eye {
  position:absolute; left:.7rem; top:50%; transform:translateY(-50%);
  background:none; border:none; cursor:pointer; font-size:.95rem; padding:0; line-height:1;
}
select.fi { cursor:pointer; }

/* Error */
.af-error {
  background:var(--red-bg); border:1px solid var(--red-bor);
  border-radius:var(--radius); padding:.65rem .9rem;
  font-size:.82rem; color:var(--red-txt);
  margin-bottom:1rem; animation:authFade .2s ease;
}

/* Success */
.af-success {
  background:var(--green); border:1px solid var(--green-bor);
  border-radius:var(--radius); padding:.65rem .9rem;
  font-size:.82rem; color:var(--green-txt);
  margin-bottom:1rem; animation:authFade .2s ease;
}

/* Submit btn */
.af-submit {
  width:100%; background:linear-gradient(135deg,var(--r),var(--rd));
  border:none; border-radius:var(--radius); padding:.78rem;
  font-family:'Cairo',sans-serif; font-size:.95rem; font-weight:700;
  color:#fff; cursor:pointer; transition:.25s;
  box-shadow:0 4px 22px rgba(200,16,46,.35);
  display:flex; align-items:center; justify-content:center; gap:.5rem;
  margin-bottom:1.1rem;
}
.af-submit:hover:not(:disabled) { transform:translateY(-1px); box-shadow:0 7px 28px rgba(200,16,46,.5); }
.af-submit:disabled { opacity:.6; cursor:not-allowed; }

/* Spinner */
.af-spinner {
  width:16px; height:16px; border-radius:50%;
  border:2px solid rgba(255,255,255,.3);
  border-top-color:#fff;
  animation:spin .7s linear infinite;
}
@keyframes spin { to{transform:rotate(360deg)} }

/* Switch */
.af-switch { text-align:center; font-size:.8rem; color:var(--muted); }
.af-switch-link { color:var(--rg); text-decoration:none; font-weight:700; }
.af-switch-link:hover { text-decoration:underline; }

/* Divider */
.af-divider { display:flex; align-items:center; gap:.8rem; margin:1rem 0; }
.af-divider::before,.af-divider::after { content:''; flex:1; height:1px; background:var(--bor2); }
.af-divider span { font-size:.72rem; color:var(--hint); }

/* blood picker */
.blood-picker { display:flex; flex-wrap:wrap; gap:.4rem; }
.bp-opt {
  background:none; border:1px solid var(--bor2); border-radius:7px;
  padding:.28rem .7rem; font-size:.8rem; font-weight:900; color:var(--muted);
  cursor:pointer; transition:.15s; font-family:'Cairo',sans-serif;
}
.bp-opt:hover { border-color:var(--bor); color:var(--txt); }
.bp-opt.on { background:rgba(200,16,46,.15); border-color:var(--r); color:var(--rg); }

/* role selector */
.role-opts { display:grid; grid-template-columns:1fr 1fr; gap:.5rem; }
.role-opt {
  background:var(--sur); border:1px solid var(--bor2); border-radius:var(--radius);
  padding:.7rem .5rem; text-align:center; cursor:pointer; transition:.2s;
}
.role-opt:hover { border-color:var(--bor); }
.role-opt.on { background:rgba(200,16,46,.1); border-color:var(--r); }
.role-opt-ico  { font-size:1.3rem; margin-bottom:.25rem; }
.role-opt-lbl  { font-size:.78rem; font-weight:700; }
.role-opt-desc { font-size:.66rem; color:var(--muted); margin-top:.1rem; }

/* Responsive */
@media (max-width: 640px) {
  .auth-wrap { grid-template-columns:1fr; max-width:440px; }
  .auth-visual { display:none; }
  .auth-form-panel { padding:2rem 1.6rem; }
}
`;