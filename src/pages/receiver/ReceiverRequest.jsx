import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth, BLOOD_TYPES, BLOOD_TYPE_OPTIONS } from '../../context/AuthContext';

export default function ReceiverRequest() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    bloodType:    user?.bloodType ?? 0,
    quantity:     1,
    hospitalName: '',
    city:         '',
    isUrgent:     false,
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
      await api.post('/api/receiver/request', form);
      setSuccess(true);
      setTimeout(() => navigate('/receiver/requests'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'حدث خطأ أثناء الإرسال');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="pg" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🆘</div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '.5rem' }}>تم إرسال الطلب!</h2>
          <p style={{ color: 'var(--muted)', fontSize: '.88rem' }}>
            {form.isUrgent
              ? 'تم إرسال إشعار عاجل لجميع المتبرعين المتوافقين'
              : 'سيُراجَع طلبك من قِبل الإدارة قريباً'}
          </p>
          <div style={{ marginTop: '1rem', color: 'var(--muted)', fontSize: '.8rem' }}>جارٍ التحويل لطلباتي...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="pg">
      <div className="form-wrap">
        <div className="pg-head">
          <h1>➕ طلب دم جديد</h1>
          <p>أرسل طلبك للإدارة — سيتم مراجعته في أقل من 24 ساعة</p>
        </div>

        <div className="form-card">
          <div className="form-card-title">🆘 بيانات الطلب</div>

          {error && (
            <div style={{ background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.3)', borderRadius: 8, padding: '.7rem 1rem', marginBottom: '1rem', color: '#f87171', fontSize: '.83rem' }}>
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* فصيلة الدم */}
            <div className="fg">
              <label className="fl">فصيلة الدم المطلوبة</label>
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

            {/* الكمية */}
            <div className="fg">
              <label className="fl">الكمية المطلوبة (وحدة)</label>
              <input
                className="fi"
                type="number"
                min={1} max={10}
                value={form.quantity}
                onChange={setNum('quantity')}
                required
              />
            </div>

            {/* المستشفى والمدينة */}
            <div className="fgrid">
              <div className="fg">
                <label className="fl">اسم المستشفى</label>
                <input className="fi" placeholder="مستشفى الدمرداش" value={form.hospitalName} onChange={set('hospitalName')} required />
              </div>
              <div className="fg">
                <label className="fl">المدينة</label>
                <input className="fi" placeholder="القاهرة" value={form.city} onChange={set('city')} required />
              </div>
            </div>

            {/* عاجل */}
            <div className="fg">
              <label className="fl" style={{ display: 'flex', alignItems: 'center', gap: '.6rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.isUrgent}
                  onChange={e => setForm(p => ({ ...p, isUrgent: e.target.checked }))}
                  style={{ accentColor: 'var(--r)', width: 15, height: 15 }}
                />
                🚨 طلب عاجل — سيُرسل إشعار فوري لجميع المتبرعين المتوافقين
              </label>
            </div>

            {/* تنبيه فصيلة */}
            <div style={{ background: 'rgba(200,16,46,.07)', border: '1px solid var(--bor)', borderRadius: 9, padding: '.8rem 1rem', marginBottom: '1.1rem', fontSize: '.78rem', color: 'var(--acc)' }}>
              💡 فصيلة <strong>{BLOOD_TYPES[form.bloodType]}</strong> المطلوبة — تأكد من الفصيلة الصحيحة مع طبيبك قبل الإرسال
            </div>

            <button className="btn-p submit" type="submit" disabled={loading}>
              {loading ? 'جاري الإرسال...' : 'إرسال الطلب 🆘'}
            </button>
          </form>
        </div>

        {/* Info */}
        <div style={{ marginTop: '1rem', background: 'var(--sur)', border: '1px solid var(--bor2)', borderRadius: 10, padding: '1rem' }}>
          <div style={{ fontWeight: 700, fontSize: '.82rem', marginBottom: '.6rem' }}>📋 ماذا يحدث بعد الإرسال؟</div>
          {[
            'يصل طلبك لفريق الإدارة فوراً',
            form.isUrgent ? 'يُرسل إشعار عاجل لكل المتبرعين من نفس الفصيلة' : 'تتم المراجعة في أقل من 24 ساعة',
            'يصلك إشعار بتحديث حالة الطلب',
          ].map((t, i) => (
            <div key={i} style={{ fontSize: '.78rem', color: 'var(--muted)', marginBottom: '.3rem' }}>✅ {t}</div>
          ))}
        </div>
      </div>
    </div>
  );
}
