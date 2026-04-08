// src/pages/receiver/ReceiverRequest.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, BLOOD_TYPES } from '../../context/AuthContext';
import { useAuthFetch, PageHead, Card, DASH_CSS } from '../donor/_shared';

const BLOOD_LABELS = { 0:'A+',1:'A-',2:'B+',3:'B-',4:'AB+',5:'AB-',6:'O+',7:'O-' };

// compatibility hint
const COMPAT_NOTE = {
  'O-':  'O- يستقبل من: O- فقط',
  'O+':  'O+ يستقبل من: O+, O-',
  'A-':  'A- يستقبل من: A-, O-',
  'A+':  'A+ يستقبل من: A+, A-, O+, O-',
  'B-':  'B- يستقبل من: B-, O-',
  'B+':  'B+ يستقبل من: B+, B-, O+, O-',
  'AB-': 'AB- يستقبل من: AB-, A-, B-, O-',
  'AB+': 'AB+ يستقبل من: جميع الفصائل ✓',
};

export default function ReceiverRequest() {
  const { user }  = useAuth();
  const authFetch = useAuthFetch();
  const navigate  = useNavigate();

  const defaultBlood = user?.bloodType != null ? user.bloodType : 0;

  const [form, setForm] = useState({
    bloodType:    defaultBlood,
    quantity:     1,
    hospitalName: '',
    city:         '',
    isUrgent:     false,
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.hospitalName.trim()) { setError('أدخل اسم المستشفى'); return; }
    if (!form.city.trim())         { setError('أدخل المدينة'); return; }
    if (form.quantity < 1 || form.quantity > 10) { setError('الكمية بين 1 و 10 وحدات'); return; }

    setLoading(true);
    try {
      const res = await authFetch('/api/receiver/request', {
        method: 'POST',
        body: JSON.stringify({
          bloodType:    form.bloodType,
          quantity:     Number(form.quantity),
          hospitalName: form.hospitalName.trim(),
          city:         form.city.trim(),
          isUrgent:     form.isUrgent,
        }),
      });

      if (!res) return;
      const data = await res.json();

      if (!res.ok) {
        setError(data?.message ?? 'حصل خطأ أثناء إرسال الطلب');
        return;
      }

      setSuccess('✅ تم إرسال الطلب بنجاح — سيتم مراجعته من قِبل الإدارة');
      if (form.isUrgent) setSuccess(s => s + '\n📣 تم إرسال إشعار للمتبرعين المتوافقين');
      setTimeout(() => navigate('/receiver/requests'), 2200);

    } catch {
      setError('حصلت مشكلة في الاتصال بالسيرفر');
    } finally {
      setLoading(false);
    }
  };

  const selectedLabel = BLOOD_LABELS[form.bloodType];

  return (
    <div className="dash-root" dir="rtl">
      <PageHead
        title="➕ طلب دم جديد"
        sub="أرسل طلبك وسيصل إشعار فوري للمتبرعين المتوافقين لو كان عاجلاً"
      />

      <div className="dash-form">
        <form onSubmit={handleSubmit}>

          {/* فصيلة الدم */}
          <div className="fg">
            <label className="fl">فصيلة الدم المطلوبة</label>
            <div className="bp-wrap">
              {Object.entries(BLOOD_LABELS).map(([val, label]) => (
                <button
                  key={val} type="button"
                  className={`bp-opt ${form.bloodType === Number(val) ? 'on' : ''}`}
                  onClick={() => set('bloodType', Number(val))}
                >
                  {label}
                </button>
              ))}
            </div>
            {selectedLabel && (
              <p style={{ fontSize:'.75rem', color:'var(--muted)', marginTop:'.5rem' }}>
                💡 {COMPAT_NOTE[selectedLabel]}
              </p>
            )}
          </div>

          {/* الكمية */}
          <div className="fg">
            <label className="fl">الكمية المطلوبة (وحدة)</label>
            <input
              className="fi"
              type="number"
              min={1} max={10}
              value={form.quantity}
              onChange={e => set('quantity', e.target.value)}
            />
          </div>

          {/* المستشفى + المدينة */}
          <div className="fgrid-2">
            <div className="fg">
              <label className="fl">اسم المستشفى</label>
              <input
                className="fi"
                placeholder="مستشفى الدمرداش"
                value={form.hospitalName}
                onChange={e => set('hospitalName', e.target.value)}
              />
            </div>
            <div className="fg">
              <label className="fl">المدينة</label>
              <input
                className="fi"
                placeholder="القاهرة"
                value={form.city}
                onChange={e => set('city', e.target.value)}
              />
            </div>
          </div>

          {/* عاجل */}
          <div className="fg">
            <label style={{
              display:'flex', alignItems:'flex-start', gap:'.9rem',
              background: form.isUrgent ? 'rgba(239,68,68,.07)' : 'var(--sur2)',
              border: `1px solid ${form.isUrgent ? 'rgba(239,68,68,.3)' : 'var(--bor2)'}`,
              borderRadius:'var(--radius)', padding:'1rem', cursor:'pointer', transition:'.15s',
            }}>
              <input
                type="checkbox"
                checked={form.isUrgent}
                onChange={e => set('isUrgent', e.target.checked)}
                style={{ accentColor:'var(--r)', width:16, height:16, marginTop:'.2rem', flexShrink:0 }}
              />
              <div>
                <div style={{ fontWeight:700, marginBottom:'.2rem' }}>🚨 طلب عاجل</div>
                <div style={{ fontSize:'.78rem', color:'var(--muted)', lineHeight:1.6 }}>
                  سيُرسل إشعار فوري لجميع المتبرعين المتوافقين مع فصيلة الدم المطلوبة
                </div>
              </div>
            </label>
          </div>

          {/* ملخص */}
          <div style={{
            background:'var(--sur2)', border:'1px solid var(--bor2)',
            borderRadius:'var(--radius)', padding:'1rem', marginBottom:'1.1rem',
          }}>
            <div style={{ fontSize:'.72rem', color:'var(--muted)', marginBottom:'.5rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'.5px' }}>
              ملخص الطلب
            </div>
            <div style={{ display:'flex', gap:'1.5rem', flexWrap:'wrap', fontSize:'.85rem' }}>
              <div><span style={{ color:'var(--muted)' }}>الفصيلة: </span><span className="blood-tag">{selectedLabel}</span></div>
              <div><span style={{ color:'var(--muted)' }}>الكمية: </span>{form.quantity} وحدة</div>
              <div><span style={{ color:'var(--muted)' }}>المستشفى: </span>{form.hospitalName || '—'}</div>
              <div><span style={{ color:'var(--muted)' }}>المدينة: </span>{form.city || '—'}</div>
              <div>
                {form.isUrgent
                  ? <span className="dash-badge b-r">🚨 عاجل</span>
                  : <span style={{ color:'var(--hint)', fontSize:'.78rem' }}>غير عاجل</span>}
              </div>
            </div>
          </div>

          {error   && <div className="dash-alert error">⚠️ {error}</div>}
          {success && <div className="dash-alert success" style={{ whiteSpace:'pre-line' }}>{success}</div>}

          <button type="submit" className="btn-p" disabled={loading} style={{ width:'100%', justifyContent:'center', padding:'.78rem' }}>
            {loading ? <span className="dash-spinner" style={{ width:16, height:16, borderWidth:2 }} /> : '🆘'}
            {loading ? 'جاري الإرسال...' : 'إرسال الطلب'}
          </button>

        </form>
      </div>

      <style>{DASH_CSS}</style>
    </div>
  );
}