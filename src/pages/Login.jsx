import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [form,    setForm]    = useState({ email: '', password: '' });
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.email.trim()) {
      setError('من فضلك أدخل البريد الإلكتروني');
      return;
    }
    if (!form.password.trim()) {
      setError('من فضلك أدخل كلمة المرور');
      return;
    }
    if (form.password.length < 8) {
      setError('كلمة المرور لازم تكون 8 أحرف على الأقل');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post('/api/auth/login', form);
      const role = login(res.data.token); // ← عادي مش async
      if (role === 'Admin')         navigate('/admin');
      else if (role === 'Donor')    navigate('/donor');
      else if (role === 'Receiver') navigate('/receiver');
    } catch (err) {
      const msg = err.response?.data?.message ?? '';
      if (msg.includes('disabled'))
        setError('هذا الحساب معطّل — تواصل مع الإدارة');
      else if (msg.includes('Invalid') || msg.includes('password'))
        setError('البريد الإلكتروني أو كلمة المرور غلط');
      else if (msg.includes('not found') || msg.includes('email'))
        setError('هذا البريد الإلكتروني غير مسجّل');
      else
        setError('حدث خطأ — حاول مرة أخرى');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 56px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div className="form-wrap" style={{ width: '100%' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '.5rem' }}>🩸</div>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: '1.8rem', fontWeight: 800 }}>تسجيل الدخول</h1>
          <p style={{ color: 'var(--muted)', fontSize: '.85rem', marginTop: '.4rem' }}>أهلاً بعودتك في DamPlus</p>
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
              <input className="fi" type="email" placeholder="example@email.com"
                value={form.email} onChange={set('email')} required />
            </div>
            <div className="fg">
              <label className="fl">كلمة المرور</label>
              <input className="fi" type="password" placeholder="••••••••"
                value={form.password} onChange={set('password')} required />
            </div>

            <div style={{ textAlign: 'left', marginTop: '-.4rem', marginBottom: '.8rem' }}>
              <Link to="/forgot-password"
                style={{ color: 'var(--muted)', fontSize: '.78rem', textDecoration: 'none' }}
                onMouseEnter={e => e.target.style.color = 'var(--rg)'}
                onMouseLeave={e => e.target.style.color = 'var(--muted)'}>
                نسيت كلمة المرور؟
              </Link>
            </div>

            <button className="btn-p submit" type="submit" disabled={loading}>
              {loading ? 'جاري الدخول...' : 'تسجيل الدخول →'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.2rem', fontSize: '.82rem', color: 'var(--muted)' }}>
            مش عندك حساب؟{' '}
            <Link to="/register" style={{ color: 'var(--rg)', fontWeight: 700, textDecoration: 'none' }}>سجّل الآن</Link>
          </div>
        </div>
      </div>
    </div>
  );
}