import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function ForgotPassword() {
  const [email,   setEmail]   = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('من فضلك أدخل البريد الإلكتروني');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/auth/forgot-password', { email });
      setSuccess(true);
    } catch {
      setError('حدث خطأ — حاول مرة أخرى');
    } finally {
      setLoading(false);
    }
  };

  // ── Success Screen ─────────────────────────────
  if (success) {
    return (
      <div style={{ minHeight: 'calc(100vh - 56px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div style={{ textAlign: 'center', maxWidth: 420 }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📧</div>
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: '1.6rem', fontWeight: 800, marginBottom: '.6rem' }}>
            تم إرسال الرابط!
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '.88rem', lineHeight: 1.8, marginBottom: '1.5rem' }}>
            لو الإيميل <strong style={{ color: 'var(--txt)' }}>{email}</strong> مسجّل عندنا —
            هيوصلك رابط إعادة تعيين كلمة المرور دلوقتي.
            <br />افتح الإيميل واضغط على الرابط.
          </p>
          <div style={{ background: 'rgba(245,158,11,.08)', border: '1px solid rgba(245,158,11,.2)', borderRadius: 8, padding: '.8rem 1rem', marginBottom: '1.5rem', fontSize: '.8rem', color: '#fbbf24' }}>
            ⚠️ الرابط صالح لمدة ساعة واحدة فقط
          </div>
          <Link to="/login" className="btn-p" style={{ display: 'inline-block' }}>
            العودة لتسجيل الدخول
          </Link>
        </div>
      </div>
    );
  }

  // ── Form ───────────────────────────────────────
  return (
    <div style={{ minHeight: 'calc(100vh - 56px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div className="form-wrap" style={{ width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '.5rem' }}>🔑</div>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: '1.8rem', fontWeight: 800 }}>
            نسيت كلمة المرور؟
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '.85rem', marginTop: '.4rem' }}>
            أدخل إيميلك وهنبعتلك رابط إعادة التعيين
          </p>
        </div>

        <div className="form-card">
          {error && (
            <div style={{ background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.3)', borderRadius: 8, padding: '.7rem 1rem', marginBottom: '1rem', color: '#f87171', fontSize: '.83rem' }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="fg">
              <label className="fl">البريد الإلكتروني</label>
              <input
                className="fi"
                type="email"
                placeholder="example@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <button className="btn-p submit" type="submit" disabled={loading}>
              {loading ? 'جاري الإرسال...' : 'إرسال رابط إعادة التعيين 📧'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.2rem', fontSize: '.82rem', color: 'var(--muted)' }}>
            <Link to="/login" style={{ color: 'var(--rg)', fontWeight: 700, textDecoration: 'none' }}>
              ← العودة لتسجيل الدخول
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}