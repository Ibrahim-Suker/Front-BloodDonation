// src/pages/donor/DonorDonate.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, BLOOD_TYPES } from '../../context/AuthContext';
import { useAuthFetch, PageHead, Card, DASH_CSS } from './_shared';

// DonationType enum
const DONATION_TYPES = [
  { value: 0, label: 'دم كامل (Blood)',   icon: '🩸', desc: 'التبرع بالدم الكامل — يُستخدم في العمليات والطوارئ' },
  { value: 1, label: 'بلازما (Plasma)',   icon: '💉', desc: 'التبرع بالبلازما — يُستخدم لعلاج أمراض المناعة والحروق' },
];

const BLOOD_LABELS = { 0:'A+', 1:'A-', 2:'B+', 3:'B-', 4:'AB+', 5:'AB-', 6:'O+', 7:'O-' };
const BLOOD_ENUM   = { 'A+':0,'A-':1,'B+':2,'B-':3,'AB+':4,'AB-':5,'O+':6,'O-':7 };

export default function DonorDonate() {
  const { user }  = useAuth();
  const authFetch = useAuthFetch();
  const navigate  = useNavigate();

  const defaultBlood = user?.bloodType != null ? BLOOD_LABELS[user.bloodType] : '';

  const [form, setForm] = useState({
    donationType: 0,
    bloodType:    user?.bloodType ?? 0,
    donationDate: new Date().toISOString().split('T')[0],
  });
  const [selectedBloodLabel, setSelectedBloodLabel] = useState(defaultBlood);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [success, setSuccess] = useState('');

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.donationDate) { setError('من فضلك اختر تاريخ التبرع'); return; }

    // لا تبرع قبل اليوم
    if (new Date(form.donationDate) > new Date()) {
      setError('تاريخ التبرع لا يمكن أن يكون في المستقبل');
      return;
    }

    setLoading(true);
    try {
      const res = await authFetch('/api/donor/donate', {
        method: 'POST',
        body: JSON.stringify({
          bloodType:    form.bloodType,
          type:         form.donationType,
          donationDate: form.donationDate,
        }),
      });

      if (!res) return; // 401 handled

      const data = await res.json();

      if (!res.ok) {
        setError(data?.message ?? 'حصل خطأ أثناء تسجيل التبرع');
        return;
      }

      setSuccess('✅ تم تسجيل طلب التبرع بنجاح — في انتظار موافقة الإدارة');
      setTimeout(() => navigate('/donor/history'), 2000);

    } catch {
      setError('حصلت مشكلة في الاتصال بالسيرفر');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="dash-root" dir="rtl">
      <PageHead
        title="🩸 تسجيل تبرع جديد"
        sub="أدخل بيانات التبرع وسيتم مراجعتها من قِبل الإدارة"
      />

      <div className="dash-form">

        {/* نوع التبرع */}
        <Card title="نوع التبرع">
          <div style={{ padding:'1rem', display:'flex', flexDirection:'column', gap:'.6rem' }}>
            {DONATION_TYPES.map(t => (
              <label
                key={t.value}
                style={{
                  display:'flex', alignItems:'flex-start', gap:'.9rem',
                  background: form.donationType === t.value ? 'rgba(200,16,46,.08)' : 'var(--sur2)',
                  border: `1px solid ${form.donationType === t.value ? 'var(--bor)' : 'var(--bor2)'}`,
                  borderRadius:'var(--radius)', padding:'1rem',
                  cursor:'pointer', transition:'.15s',
                }}
              >
                <input
                  type="radio"
                  name="donationType"
                  value={t.value}
                  checked={form.donationType === t.value}
                  onChange={() => set('donationType', t.value)}
                  style={{ accentColor:'var(--r)', marginTop:'.2rem', flexShrink:0 }}
                />
                <div>
                  <div style={{ fontWeight:700, marginBottom:'.2rem' }}>
                    {t.icon} {t.label}
                  </div>
                  <div style={{ fontSize:'.78rem', color:'var(--muted)', lineHeight:1.6 }}>{t.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </Card>

        <form onSubmit={handleSubmit}>

          {/* فصيلة الدم */}
          <div className="fg" style={{ marginTop:'.5rem' }}>
            <label className="fl">فصيلة الدم</label>
            <div className="bp-wrap">
              {Object.entries(BLOOD_LABELS).map(([val, label]) => (
                <button
                  key={val} type="button"
                  className={`bp-opt ${form.bloodType === Number(val) ? 'on' : ''}`}
                  onClick={() => {
                    set('bloodType', Number(val));
                    setSelectedBloodLabel(label);
                  }}
                >
                  {label}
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
              max={new Date().toISOString().split('T')[0]}
              onChange={e => set('donationDate', e.target.value)}
            />
          </div>

          {/* ملاحظة */}
          <div style={{
            background:'rgba(245,158,11,.07)', border:'1px solid rgba(245,158,11,.2)',
            borderRadius:'var(--radius)', padding:'.8rem 1rem', marginBottom:'1.1rem',
            fontSize:'.78rem', color:'#fbbf24', lineHeight:1.7,
          }}>
            ⚠️ تأكد من صحة بياناتك قبل الإرسال — يجب أن تكون:
            <br />بصحة جيدة · وزنك فوق 50 كيلو · عمرك 18-65 سنة · لم تتبرع منذ 90 يوم على الأقل
          </div>

          {/* Alerts */}
          {error   && <div className="dash-alert error">⚠️ {error}</div>}
          {success && <div className="dash-alert success">{success}</div>}

          {/* ملخص */}
          <div style={{
            background:'var(--sur2)', border:'1px solid var(--bor2)',
            borderRadius:'var(--radius)', padding:'1rem', marginBottom:'1.1rem',
          }}>
            <div style={{ fontSize:'.72rem', color:'var(--muted)', marginBottom:'.5rem', fontWeight:700, textTransform:'uppercase', letterSpacing:'.5px' }}>
              ملخص الطلب
            </div>
            <div style={{ display:'flex', gap:'1.5rem', flexWrap:'wrap', fontSize:'.85rem' }}>
              <div>
                <span style={{ color:'var(--muted)' }}>النوع: </span>
                {DONATION_TYPES[form.donationType]?.icon} {DONATION_TYPES[form.donationType]?.label.split(' ')[0]}
              </div>
              <div>
                <span style={{ color:'var(--muted)' }}>الفصيلة: </span>
                <span className="blood-tag">{BLOOD_LABELS[form.bloodType]}</span>
              </div>
              <div>
                <span style={{ color:'var(--muted)' }}>التاريخ: </span>
                {form.donationDate
                  ? new Date(form.donationDate).toLocaleDateString('ar-EG', { day:'numeric', month:'long', year:'numeric' })
                  : '—'}
              </div>
            </div>
          </div>

          <button type="submit" className="btn-p" disabled={loading} style={{ width:'100%', justifyContent:'center', padding:'.78rem' }}>
            {loading ? <span className="dash-spinner" style={{ width:16, height:16, borderWidth:2 }} /> : '🩸'}
            {loading ? 'جاري الإرسال...' : 'إرسال طلب التبرع'}
          </button>

        </form>
      </div>

      <style>{DASH_CSS}</style>
    </div>
  );
}