import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth, BLOOD_TYPE_OPTIONS } from '../context/AuthContext';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '', email: '', password: '',
    phoneNumber: '', bloodType: 0, role: 1,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const setNum = (k) => (e) => setForm(p => ({ ...p, [k]: Number(e.target.value) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/auth/register', form);
      const role = login(res.data.token);
      if (role === 'Admin')    navigate('/admin');
      else if (role === 'Donor')    navigate('/donor');
      else if (role === 'Receiver') navigate('/receiver');
    } catch (err) {
      setError(err.response?.data?.message || 'حدث خطأ أثناء التسجيل');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: 'calc(100vh - 56px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem' }}>
      <div style={{ width: '100%', maxWidth: 560 }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ fontSize: '2.5rem', marginBottom: '.5rem' }}>❤️</div>
          <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: '1.8rem', fontWeight: 800 }}>إنشاء حساب جديد</h1>
          <p style={{ color: 'var(--muted)', fontSize: '.85rem', marginTop: '.4rem' }}>انضم لمجتمع DamPlus وأنقذ حياة</p>
        </div>

        <div className="form-card">
          {error && (
            <div style={{ background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.3)', borderRadius: 8, padding: '.7rem 1rem', marginBottom: '1rem', color: '#f87171', fontSize: '.83rem' }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="fg">
              <label className="fl">الاسم الكامل</label>
              <input className="fi" placeholder="أحمد محمد" value={form.fullName} onChange={set('fullName')} required />
            </div>

            <div className="fgrid">
              <div className="fg">
                <label className="fl">البريد الإلكتروني</label>
                <input className="fi" type="email" placeholder="example@email.com" value={form.email} onChange={set('email')} required />
              </div>
              <div className="fg">
                <label className="fl">رقم الهاتف</label>
                <input className="fi" placeholder="01012345678" value={form.phoneNumber} onChange={set('phoneNumber')} required />
              </div>
            </div>

            <div className="fg">
              <label className="fl">كلمة المرور</label>
              <input className="fi" type="password" placeholder="8 أحرف على الأقل + حرف كبير + رقم" value={form.password} onChange={set('password')} required />
            </div>

            <div className="fgrid">
              <div className="fg">
                <label className="fl">فصيلة الدم</label>
                <select className="fs" value={form.bloodType} onChange={setNum('bloodType')}>
                  {BLOOD_TYPE_OPTIONS.map(o => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </div>
              <div className="fg">
                <label className="fl">نوع الحساب</label>
                <select className="fs" value={form.role} onChange={setNum('role')}>
                  <option value={1}>🩸 متبرع</option>
                  <option value={2}>🏥 محتاج دم</option>
                </select>
              </div>
            </div>

            <button className="btn-p submit" type="submit" disabled={loading}>
              {loading ? 'جاري التسجيل...' : 'إنشاء الحساب →'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '1.2rem', fontSize: '.82rem', color: 'var(--muted)' }}>
            عندك حساب بالفعل؟{' '}
            <Link to="/login" style={{ color: 'var(--rg)', fontWeight: 700, textDecoration: 'none' }}>سجّل دخولك</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
