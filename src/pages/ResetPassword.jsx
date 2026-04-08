// src/pages/ResetPassword.jsx
import { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AUTH_CSS } from './Login';

export default function ResetPassword() {
  const [params]  = useSearchParams();
  const navigate  = useNavigate();
  const token     = params.get('token') ?? '';
  const email     = params.get('email') ?? '';

  const [form,    setForm]    = useState({ newPassword:'', confirm:'' });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState(false);

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.newPassword.length < 8)      { setError('كلمة المرور 8 أحرف على الأقل'); return; }
    if (!/[A-Z]/.test(form.newPassword))  { setError('يجب أن تحتوي على حرف كبير'); return; }
    if (!/[0-9]/.test(form.newPassword))  { setError('يجب أن تحتوي على رقم'); return; }
    if (form.newPassword !== form.confirm) { setError('كلمتا المرور غير متطابقتين'); return; }
    setLoading(true);
    try {
      await api.post('/api/auth/reset-password', {
        email, token, newPassword: form.newPassword,
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setError(err?.response?.data?.message ?? '⚠️ الرابط منتهي الصلاحية أو غير صحيح');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-root" dir="rtl">
      <div className="auth-bg" /><div className="auth-glow" /><div className="auth-grid" />

      <div style={{ background:'var(--bg2)', border:'1px solid var(--bor2)', borderRadius:18, padding:'2.4rem', maxWidth:420, width:'100%', position:'relative', animation:'authFade .4s ease' }}>
        <Link to="/" className="auth-logo" style={{ marginBottom:'1.5rem' }}>
          <svg width="20" height="24" viewBox="0 0 40 48" fill="none">
            <path d="M20 2C20 2 4 20 4 30C4 39.4 11.2 46 20 46C28.8 46 36 39.4 36 30C36 20 20 2 20 2Z" fill="url(#lgrp)"/>
            <defs><linearGradient id="lgrp" x1="20" y1="2" x2="20" y2="46"><stop stopColor="#FF2244"/><stop offset="1" stopColor="#8B000F"/></linearGradient></defs>
          </svg>
          DamPlus
        </Link>

        {success ? (
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:'2.5rem', marginBottom:'.8rem' }}>✅</div>
            <h2 style={{ fontSize:'1.2rem', fontWeight:800, marginBottom:'.5rem' }}>تم بنجاح!</h2>
            <p style={{ fontSize:'.85rem', color:'var(--muted)' }}>سيتم تحويلك لتسجيل الدخول...</p>
          </div>
        ) : (
          <>
            <div style={{ marginBottom:'1.3rem' }}>
              <h2 className="af-title">إعادة تعيين كلمة المرور</h2>
              {email && (
                <p style={{ fontSize:'.82rem', color:'var(--muted)', marginTop:'.4rem' }}>
                  لحساب: <strong style={{ color:'var(--txt)' }}>{email}</strong>
                </p>
              )}
            </div>
            <form onSubmit={handleSubmit}>
              <div className="fg">
                <label className="fl">كلمة المرور الجديدة</label>
                <input className="fi" type="password" value={form.newPassword}
                  onChange={set('newPassword')} placeholder="NewP@ss1" dir="ltr" autoFocus />
                <div style={{ display:'flex', gap:'.3rem .7rem', flexWrap:'wrap', marginTop:'.35rem' }}>
                  {[
                    { ok: form.newPassword.length >= 8,        label:'8 أحرف' },
                    { ok: /[A-Z]/.test(form.newPassword),      label:'حرف كبير' },
                    { ok: /[0-9]/.test(form.newPassword),      label:'رقم' },
                    { ok: form.newPassword === form.confirm && form.confirm !== '', label:'متطابقة' },
                  ].map((r, i) => (
                    <span key={i} style={{ fontSize:'.68rem', color: r.ok ? '#4ade80' : 'var(--hint)', transition:'.2s' }}>
                      {r.ok ? '✓' : '·'} {r.label}
                    </span>
                  ))}
                </div>
              </div>
              <div className="fg">
                <label className="fl">تأكيد كلمة المرور</label>
                <input className="fi" type="password" value={form.confirm}
                  onChange={set('confirm')} placeholder="••••••••" dir="ltr" />
              </div>
              {error && <div className="af-error">⚠️ {error}</div>}
              <button className="af-submit" type="submit" disabled={loading}>
                {loading
                  ? <><span className="af-spinner" /> جاري الحفظ...</>
                  : 'تعيين كلمة المرور الجديدة ✓'
                }
              </button>
            </form>
          </>
        )}
      </div>
      <style>{AUTH_CSS}</style>
    </div>
  );
}