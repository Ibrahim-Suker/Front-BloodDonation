import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth, BLOOD_TYPES, BLOOD_TYPE_OPTIONS } from '../../context/AuthContext';

export default function DonorDonate() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    bloodType:    user?.bloodType ?? 0,
    type:         0,
    donationDate: today,
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error,   setError]   = useState('');

  const set    = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const setNum = (k) => (e) => setForm(p => ({ ...p, [k]: Number(e.target.value) }));
  const setBT  = (v) => setForm(p => ({ ...p, bloodType: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/api/donor/donate', {
        bloodType:    form.bloodType,
        type:         form.type,
        donationDate: new Date(form.donationDate).toISOString(),
      });
      setSuccess(true);
      setTimeout(() => navigate('/donor/history'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'حدث خطأ أثناء الإرسال');
    } finally {
      setLoading(false);
    }
  };

  // ─── Success screen ────────────────────────────
  if (success) {
    return (
      <div className="pg" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🩸</div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '.5rem' }}>تم إرسال طلب التبرع!</h2>
          <p style={{ color: 'var(--muted)', fontSize: '.88rem' }}>في انتظار موافقة الإدارة — سيصلك إشعار قريباً</p>
          <div style={{ marginTop: '1rem', color: 'var(--muted)', fontSize: '.8rem' }}>جارٍ التحويل لسجل التبرعات...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="pg">
      <div className="form-wrap">
        {/* Header */}
        <div className="pg-head">
          <h1>🩸 تسجيل تبرع جديد</h1>
          <p>أدخل بيانات التبرع — سيُراجَع من قِبل الإدارة</p>
        </div>

        <div className="form-card">
          <div className="form-card-title">🩸 بيانات التبرع</div>

          {error && (
            <div style={{ background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.3)', borderRadius: 8, padding: '.7rem 1rem', marginBottom: '1rem', color: '#f87171', fontSize: '.83rem' }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* نوع التبرع */}
            <div className="fg">
              <label className="fl">نوع التبرع</label>
              <select className="fs" value={form.type} onChange={setNum('type')}>
                <option value={0}>🩸 دم كامل (Blood)</option>
                <option value={1}>💉 بلازما (Plasma)</option>
              </select>
            </div>

            {/* فصيلة الدم */}
            <div className="fg">
              <label className="fl">فصيلة الدم</label>
              <div className="bt-pick">
                {BLOOD_TYPE_OPTIONS.map(o => (
                  <button
                    key={o.value}
                    type="button"
                    className={`bt-opt ${form.bloodType === o.value ? 'on' : ''}`}
                    onClick={() => setBT(o.value)}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            {/* تاريخ التبرع */}
            <div className="fg">
              <label className="fl">تاريخ التبرع</label>
              <input
                className="fi"
                type="date"
                value={form.donationDate}
                max={today}
                onChange={set('donationDate')}
                required
              />
            </div>

            {/* تنبيه */}
            <div style={{ background: 'rgba(245,158,11,.07)', border: '1px solid rgba(245,158,11,.2)', borderRadius: 9, padding: '.8rem 1rem', marginBottom: '1.1rem', fontSize: '.78rem', color: '#fbbf24' }}>
              ⚠️ يجب أن تكون بصحة جيدة، عمرك بين 18-65 سنة، ووزنك أكثر من 50 كيلو
            </div>

            <button className="btn-p submit" type="submit" disabled={loading}>
              {loading ? 'جاري الإرسال...' : 'إرسال طلب التبرع 🩸'}
            </button>
          </form>
        </div>

        {/* Info box */}
        <div style={{ marginTop: '1rem', background: 'var(--sur)', border: '1px solid var(--bor2)', borderRadius: 10, padding: '1rem' }}>
          <div style={{ fontWeight: 700, fontSize: '.82rem', marginBottom: '.6rem' }}>📋 ماذا يحدث بعد الإرسال؟</div>
          {[
            'يصل طلبك لفريق الإدارة مباشرة',
            'تتم مراجعته في أقل من 24 ساعة',
            'يصلك إشعار بالقبول أو الرفض',
          ].map((t, i) => (
            <div key={i} style={{ fontSize: '.78rem', color: 'var(--muted)', marginBottom: '.3rem' }}>
              ✅ {t}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
