// src/pages/ForgotPassword.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { AUTH_CSS } from './Login';

export default function ForgotPassword() {
  const [email,   setEmail]   = useState('');
  const [sent,    setSent]    = useState(false);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.includes('@')) { setError('أدخل بريداً إلكترونياً صحيحاً'); return; }
    setLoading(true);
    setError('');
    try {
      await api.post('/api/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      setError(err?.response?.data?.message ?? '⚠️ فشل الإرسال');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-root" dir="rtl">
      <div className="auth-bg" /><div className="auth-glow" /><div className="auth-grid" />

      <div style={{ background:'var(--bg2)', border:'1px solid var(--bor2)', borderRadius:18, padding:'2.4rem', maxWidth:420, width:'100%', position:'relative', animation:'authFade .4s ease' }}>
        <Link to="/" className="auth-logo" style={{ justifyContent:'center', display:'flex', marginBottom:'1.5rem' }}>
          <svg width="20" height="24" viewBox="0 0 40 48" fill="none">
            <path d="M20 2C20 2 4 20 4 30C4 39.4 11.2 46 20 46C28.8 46 36 39.4 36 30C36 20 20 2 20 2Z" fill="url(#lgfp)"/>
            <defs><linearGradient id="lgfp" x1="20" y1="2" x2="20" y2="46"><stop stopColor="#FF2244"/><stop offset="1" stopColor="#8B000F"/></linearGradient></defs>
          </svg>
          DamPlus
        </Link>

        {sent ? (
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:'2.5rem', marginBottom:'.8rem' }}>📧</div>
            <h2 style={{ fontSize:'1.2rem', fontWeight:800, marginBottom:'.5rem' }}>تم الإرسال!</h2>
            <p style={{ fontSize:'.85rem', color:'var(--muted)', lineHeight:1.7, marginBottom:'1.5rem' }}>
              تم إرسال رابط إعادة التعيين إلى<br />
              <strong style={{ color:'var(--txt)' }}>{email}</strong><br />
              تحقق من بريدك الوارد
            </p>
            <Link to="/login" className="btn-p" style={{ textDecoration:'none', display:'inline-block', padding:'.65rem 1.5rem' }}>
              العودة لتسجيل الدخول
            </Link>
          </div>
        ) : (
          <>
            <div style={{ textAlign:'center', marginBottom:'1.5rem' }}>
              <div style={{ fontSize:'2rem', marginBottom:'.5rem' }}>🔑</div>
              <h2 className="af-title">نسيت كلمة المرور؟</h2>
              <p style={{ fontSize:'.82rem', color:'var(--muted)', marginTop:'.4rem' }}>
                أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة التعيين
              </p>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="fg">
                <label className="fl">البريد الإلكتروني</label>
                <input className="fi" type="email" value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com" dir="ltr" autoFocus />
              </div>
              {error && <div className="af-error">⚠️ {error}</div>}
              <button className="af-submit" type="submit" disabled={loading}>
                {loading ? <><span className="af-spinner" /> جاري الإرسال...</> : 'إرسال رابط إعادة التعيين'}
              </button>
            </form>
            <p style={{ textAlign:'center', fontSize:'.8rem', color:'var(--muted)' }}>
              تذكرت كلمة المرور؟{' '}
              <Link to="/login" style={{ color:'var(--rg)', textDecoration:'none', fontWeight:700 }}>سجّل دخولك</Link>
            </p>
          </>
        )}
      </div>
      <style>{AUTH_CSS}</style>
    </div>
  );
}