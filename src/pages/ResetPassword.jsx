import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';

export default function ResetPassword() {
  const [searchParams]  = useSearchParams();
  const navigate        = useNavigate();
  const [form, setForm] = useState({ newPassword: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState('');

  const email = searchParams.get('email') ?? '';
  const token = searchParams.get('token') ?? '';

  useEffect(() => {
    if (!email || !token) {
      setError('رابط غير صالح — اطلب رابطاً جديداً');
    }
  }, []);

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.newPassword.length < 8) {
      setError('كلمة المرور لازم تكون 8 أحرف على الأقل');
      return;
    }
    if (!/[A-Z]/.test(form.newPassword)) {
      setError('كلمة المرور لازم تحتوي على حرف كبير على الأقل');
      return;
    }
    if (!/[0-9]/.test(form.newPassword)) {
      setError('كلمة المرور لازم تحتوي على رقم على الأقل');
      return;
    }
    if (form.newPassword !== form.confirm) {
      setError('كلمتا المرور غير متطابقتين');
      return;
    }

    setLoading(true);
    try {
      await api.post('/api/auth/reset-password', {
        email,
        token,
        newPassword: form.newPassword,
      });
      setSuccess(true);
      setTimeout(() => navigate('/login'), 3000);
    } catch (err) {
      const msg = err.response?.data?.message ?? '';
      if (msg.includes('Invalid token') || msg.includes('token'))
        setError('الرابط منتهي الصلاحية — اطلب رابطاً جديداً من صفحة نسيت كلمة المرور');
      else
        setError(msg || 'حدث خطأ — حاول مرة أخرى');
    } finally {
      setLoading(false);
    }
  };

  // ── Success Screen ─────────────────────────────
  if (success) {
    return (
      <div style={{ minHeight: 'calc(100vh - 56px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
        <div style={{ textAlign: 'center', maxWidth: 420 }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
          <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: '1.6rem', fontWeight: 800, marginBottom: '.6rem' }}>
            تم تغيير كلمة المرور!
          </h2>
          <p style={{ color: 'var(--muted)', fontSize: '.88rem', lineHeight: 1.8, marginBottom: '1.5rem' }}>
            كلمة مرورك اتغيّرت بنجاح — جاري تحويلك لصفحة تسجيل الدخول...
          </p>
          <Link to="/login" className="btn-p" style={{ display: 'inline-block' }}>
            تسجيل الدخول الآن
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
          <div style={{ fontSize: '2.5rem', marginBottom: '.5rem' }}>🔐</div>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: '1.8rem', fontWeight: 800 }}>
            إعادة تعيين كلمة المرور
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '.85rem', marginTop: '.4rem' }}>
            أدخل كلمة مرور جديدة لحسابك
          </p>
        </div>

        <div className="form-card">
          {error && (
            <div style={{ background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.3)', borderRadius: 8, padding: '.7rem 1rem', marginBottom: '1rem', color: '#f87171', fontSize: '.83rem' }}>
              ⚠️ {error}
              {error.includes('منتهي') && (
                <div style={{ marginTop: '.5rem' }}>
                  <Link to="/forgot-password" style={{ color: '#f87171', fontWeight: 700 }}>
                    اطلب رابطاً جديداً ←
                  </Link>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="fg">
              <label className="fl">كلمة المرور الجديدة</label>
              <input
                className="fi"
                type="password"
                placeholder="8 أحرف على الأقل + حرف كبير + رقم"
                value={form.newPassword}
                onChange={set('newPassword')}
                required
              />
            </div>
            <div className="fg">
              <label className="fl">تأكيد كلمة المرور</label>
              <input
                className="fi"
                type="password"
                placeholder="أعد كتابة كلمة المرور"
                value={form.confirm}
                onChange={set('confirm')}
                required
              />
            </div>

            {/* Password strength hints */}
            <div style={{ background: 'var(--bg3)', borderRadius: 8, padding: '.7rem 1rem', marginBottom: '1rem', fontSize: '.75rem' }}>
              <div style={{ color: form.newPassword.length >= 8 ? '#4ade80' : 'var(--muted)', marginBottom: '.2rem' }}>
                {form.newPassword.length >= 8 ? '✅' : '○'} 8 أحرف على الأقل
              </div>
              <div style={{ color: /[A-Z]/.test(form.newPassword) ? '#4ade80' : 'var(--muted)', marginBottom: '.2rem' }}>
                {/[A-Z]/.test(form.newPassword) ? '✅' : '○'} حرف كبير على الأقل
              </div>
              <div style={{ color: /[0-9]/.test(form.newPassword) ? '#4ade80' : 'var(--muted)' }}>
                {/[0-9]/.test(form.newPassword) ? '✅' : '○'} رقم على الأقل
              </div>
            </div>

            <button className="btn-p submit" type="submit" disabled={loading || !!error && error.includes('غير صالح')}>
              {loading ? 'جاري الحفظ...' : 'حفظ كلمة المرور الجديدة ✓'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}