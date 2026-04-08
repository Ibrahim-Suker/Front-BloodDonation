import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { AUTH_CSS } from './Login';

const API = import.meta.env.VITE_API_URL ?? 'https://localhost:7085';

const BLOOD_TYPES = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

// BloodType enum — يطابق الـ backend
const BLOOD_ENUM = { 'A+':0,'A-':1,'B+':2,'B-':3,'AB+':4,'AB-':5,'O+':6,'O-':7 };

// UserRole enum — 0=Admin, 1=Donor, 2=Receiver
const ROLE_ENUM = { 'Donor': 1, 'Receiver': 2 };

const ROLES = [
  { value:'Donor',    ico:'🩸', label:'متبرع',    desc:'أريد التبرع بدمي'    },
  { value:'Receiver', ico:'🆘', label:'محتاج دم', desc:'أحتاج للحصول على دم' },
];

// ASP.NET Identity defaults: min 6 + uppercase + lowercase + digit + special char
function validatePassword(pw) {
  if (pw.length < 8)              return 'كلمة المرور على الأقل 8 أحرف';
  if (!/[A-Z]/.test(pw))         return 'يجب أن تحتوي على حرف كبير (A-Z)';
  if (!/[a-z]/.test(pw))         return 'يجب أن تحتوي على حرف صغير (a-z)';
  if (!/[0-9]/.test(pw))         return 'يجب أن تحتوي على رقم';
  if (!/[^A-Za-z0-9]/.test(pw)) return 'يجب أن تحتوي على رمز خاص مثل @ # $ !';
  return null;
}

export default function Register() {
  const { login }  = useAuth();
  const navigate   = useNavigate();

  const [step,    setStep]    = useState(1);
  const [form,    setForm]    = useState({
    fullName: '', email: '', password: '', confirm: '',
    phone: '', bloodType: '', role: 'Donor',
  });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [showPw,  setShowPw]  = useState(false);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  // ── Step 1 validation ─────────────────────────────────────
  const validateStep1 = () => {
    if (!form.fullName.trim())          return 'أدخل اسمك الكامل';
    if (!form.email.includes('@'))      return 'أدخل بريد إلكتروني صحيح';
    const pwErr = validatePassword(form.password);
    if (pwErr)                           return pwErr;
    if (form.password !== form.confirm) return 'كلمة المرور غير متطابقة';
    return null;
  };

  const goStep2 = () => {
    const err = validateStep1();
    if (err) { setError(err); return; }
    setError('');
    setStep(2);
  };

  // ── Submit ────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.bloodType) { setError('اختر فصيلة دمك'); return; }

    setLoading(true);
    try {
      const body = {
        fullName:    form.fullName.trim(),
        email:       form.email.trim(),
        password:    form.password,
        phoneNumber: form.phone.trim() || undefined,
        bloodType:   BLOOD_ENUM[form.bloodType],  // 0-7
        role:        ROLE_ENUM[form.role],         // 1=Donor, 2=Receiver
      };

      const res = await fetch(`${API}/api/auth/register`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        // ASP.NET Identity بيرجع Array<{ code, description }> أو { message }
        const msg = Array.isArray(data)
          ? data[0]?.description
          : data?.message ?? 'حصل خطأ أثناء التسجيل';
        setError(msg);
        return;
      }

      // AuthContext.login بيستقبل token string ويرجع الـ role
      const role = login(data.token);

      if      (role === 'Donor')    navigate('/donor',    { replace: true });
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

      <div className="auth-bg"   aria-hidden />
      <div className="auth-glow" aria-hidden />
      <div className="auth-grid" aria-hidden />

      <div className="auth-wrap">

        {/* ── Visual panel ── */}
        <div className="auth-visual">
          <div className="av-drop">
            <svg viewBox="0 0 80 96" fill="none" className="av-svg">
              <path d="M40 4C40 4 8 40 8 60C8 78.8 22.4 92 40 92C57.6 92 72 78.8 72 60C72 40 40 4 40 4Z"
                fill="url(#avGrad2)" />
              <defs>
                <linearGradient id="avGrad2" x1="40" y1="4" x2="40" y2="92" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FF2244" />
                  <stop offset="100%" stopColor="#5C0010" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h2 className="av-title">انضم لمجتمع المتبرعين</h2>
          <p className="av-sub">سجّل مجاناً وكن جزءاً من إنقاذ الأرواح</p>

          <div className="reg-steps">
            <div className={`reg-step ${step >= 1 ? 'done' : ''}`}>
              <div className="rs-circle">{step > 1 ? '✓' : '1'}</div>
              <span>البيانات الأساسية</span>
            </div>
            <div className="rs-line" />
            <div className={`reg-step ${step >= 2 ? 'done' : ''}`}>
              <div className="rs-circle">2</div>
              <span>فصيلة الدم والدور</span>
            </div>
          </div>

          <div className="av-bullets" style={{ marginTop:'1.5rem' }}>
            {[
              'تسجيل مجاني 100%',
              'إشعارات فورية لفصيلة دمك',
              'تتبع كامل للتبرعات والطلبات',
            ].map((b, i) => (
              <div key={i} className="av-bullet">
                <span className="av-check">✓</span>
                {b}
              </div>
            ))}
          </div>

          <div className="av-bottom">
            عندك حساب؟{' '}
            <Link to="/login" className="av-link">سجّل دخولك</Link>
          </div>
        </div>

        {/* ── Form panel ── */}
        <div className="auth-form-panel">
          <Link to="/" className="auth-logo">
            <svg width="20" height="24" viewBox="0 0 40 48" fill="none">
              <path d="M20 2C20 2 4 20 4 30C4 39.4 11.2 46 20 46C28.8 46 36 39.4 36 30C36 20 20 2 20 2Z" fill="url(#lg2)" />
              <defs><linearGradient id="lg2" x1="20" y1="2" x2="20" y2="46"><stop stopColor="#FF2244"/><stop offset="1" stopColor="#8B000F"/></linearGradient></defs>
            </svg>
            DamPlus
          </Link>

          <h1 className="af-title">إنشاء حساب جديد</h1>
          <p className="af-sub">
          </p>

          {/* ── STEP 1 ── */}
          {step === 1 && (
            <div>
              <div className="fg">
                <label className="fl">الاسم الكامل</label>
                <input
                  className="fi"
                  placeholder="أحمد محمد علي"
                  value={form.fullName}
                  onChange={e => set('fullName', e.target.value)}
                  autoFocus
                />
              </div>

              <div className="fg">
                <label className="fl">البريد الإلكتروني</label>
                <input
                  className="fi"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => set('email', e.target.value)}
                  dir="ltr"
                />
              </div>

              <div className="fg">
                <label className="fl">رقم الهاتف <span style={{ color:'var(--hint)', fontWeight:400 }}>(اختياري)</span></label>
                <input
                  className="fi"
                  type="tel"
                  placeholder="01xxxxxxxxx"
                  value={form.phone}
                  onChange={e => set('phone', e.target.value)}
                  dir="ltr"
                />
              </div>

              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'.7rem' }}>
                <div className="fg" style={{ marginBottom:0 }}>
                  <label className="fl">كلمة المرور</label>
                  <div className="fi-wrap">
                    <input
                      className="fi"
                      type={showPw ? 'text' : 'password'}
                      placeholder="P@ssw0rd1"
                      value={form.password}
                      onChange={e => set('password', e.target.value)}
                      dir="ltr"
                    />
                    <button type="button" className="fi-eye" onClick={() => setShowPw(p => !p)}>
                      {showPw ? '🙈' : '👁'}
                    </button>
                  </div>
                </div>
                <div className="fg" style={{ marginBottom:0 }}>
                  <label className="fl">تأكيد كلمة المرور</label>
                  <input
                    className="fi"
                    type="password"
                    placeholder="••••••••"
                    value={form.confirm}
                    onChange={e => set('confirm', e.target.value)}
                    dir="ltr"
                  />
                </div>
              </div>

              {/* password rules */}
              <div className="pw-rules">
                {[
                  { ok: form.password.length >= 8,               label: '8 أحرف على الأقل'       },
                  { ok: /[A-Z]/.test(form.password),             label: 'حرف كبير (A-Z)'          },
                  { ok: /[a-z]/.test(form.password),             label: 'حرف صغير (a-z)'          },
                  { ok: /[0-9]/.test(form.password),             label: 'رقم'                      },
                  { ok: /[^A-Za-z0-9]/.test(form.password),     label: 'رمز خاص @ # $ !'         },
                  { ok: form.password === form.confirm && form.confirm !== '', label: 'كلمتان متطابقتان' },
                ].map((r, i) => (
                  <span key={i} className={`pw-rule ${r.ok ? 'ok' : ''}`}>
                    {r.ok ? '✓' : '·'} {r.label}
                  </span>
                ))}
              </div>

              {error && <div className="af-error" role="alert">⚠️ {error}</div>}

              <button type="button" className="af-submit" onClick={goStep2} style={{ marginTop:'.4rem' }}>
                التالي ←
              </button>

              <p className="af-switch">
                عندك حساب؟{' '}
                <Link to="/login" className="af-switch-link">سجّل دخولك</Link>
              </p>
            </div>
          )}

          {/* ── STEP 2 ── */}
          {step === 2 && (
            <form onSubmit={handleSubmit} noValidate>

              <div className="fg">
                <label className="fl">فصيلة الدم</label>
                <div className="blood-picker">
                  {BLOOD_TYPES.map(t => (
                    <button
                      key={t} type="button"
                      className={`bp-opt ${form.bloodType === t ? 'on' : ''}`}
                      onClick={() => set('bloodType', t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="fg">
                <label className="fl">نوع حسابك</label>
                <div className="role-opts">
                  {ROLES.map(r => (
                    <div
                      key={r.value}
                      className={`role-opt ${form.role === r.value ? 'on' : ''}`}
                      onClick={() => set('role', r.value)}
                    >
                      <div className="role-opt-ico">{r.ico}</div>
                      <div className="role-opt-lbl">{r.label}</div>
                      <div className="role-opt-desc">{r.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {error && <div className="af-error" role="alert">⚠️ {error}</div>}

              <button type="submit" className="af-submit" disabled={loading}>
                {loading ? <span className="af-spinner" /> : null}
                {loading ? 'جاري التسجيل...' : 'إنشاء الحساب ✓'}
              </button>

              <button
                type="button"
                onClick={() => { setStep(1); setError(''); }}
                style={{
                  width:'100%', background:'none', border:'1px solid var(--bor2)',
                  borderRadius:'var(--radius)', padding:'.6rem',
                  color:'var(--muted)', cursor:'pointer', fontSize:'.82rem',
                  fontFamily:'Cairo,sans-serif', marginBottom:'1rem',
                }}
              >
                ← رجوع
              </button>

            </form>
          )}

        </div>
      </div>

      <style>{`
        ${AUTH_CSS}
        .reg-steps { display:flex; align-items:center; gap:.5rem; margin-top:1.8rem; }
        .reg-step  { display:flex; align-items:center; gap:.45rem; font-size:.75rem; color:var(--muted); }
        .reg-step.done { color:var(--rg); }
        .rs-circle {
          width:22px; height:22px; border-radius:50%;
          background:var(--sur); border:1px solid var(--bor2);
          display:flex; align-items:center; justify-content:center;
          font-size:.7rem; font-weight:700; flex-shrink:0;
        }
        .reg-step.done .rs-circle { background:rgba(200,16,46,.15); border-color:var(--r); color:var(--rg); }
        .rs-line { flex:1; height:1px; background:var(--bor2); }
        .pw-rules { display:flex; flex-wrap:wrap; gap:.35rem .8rem; margin:.6rem 0 1rem; }
        .pw-rule  { font-size:.68rem; color:var(--hint); transition:.2s; }
        .pw-rule.ok { color:var(--green-txt); }
      `}</style>

    </div>
  );
}