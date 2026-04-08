// src/pages/admin/AdminNotifBlood.jsx
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const API = import.meta.env.VITE_API_URL ?? 'https://localhost:7085';

// BloodType enum — 0=A+ 1=A- 2=B+ 3=B- 4=AB+ 5=AB- 6=O+ 7=O-
const BLOOD_TYPES = [
  { value: 0, label: 'A+' },
  { value: 1, label: 'A-' },
  { value: 2, label: 'B+' },
  { value: 3, label: 'B-' },
  { value: 4, label: 'AB+' },
  { value: 5, label: 'AB-' },
  { value: 6, label: 'O+' },
  { value: 7, label: 'O-' },
];

export default function AdminNotifBlood() {
  const { user, logout } = useAuth();

  const [bloodType, setBloodType] = useState(null);  // رقم 0-7
  const [message,   setMessage]   = useState('');
  const [sending,   setSending]   = useState(false);
  const [toast,     setToast]     = useState('');

  const af = async (endpoint, options = {}) => {
    const res = await fetch(`${API}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user?.token}`,
        ...options.headers,
      },
    });
    if (res.status === 401) { logout(); return null; }
    return res;
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleSend = async (e) => {
    e.preventDefault();
    if (bloodType === null)  { showToast('⚠️ اختر فصيلة الدم');   return; }
    if (!message.trim())     { showToast('⚠️ أدخل نص الرسالة'); return; }
    setSending(true);
    try {
      const res = await af('/api/AdminNotification/bloodtype', {
        method: 'POST',
        body:   JSON.stringify({ bloodType, message: message.trim() }),
      });
      if (res?.ok || res?.status === 204) {
        const label = BLOOD_TYPES.find(b => b.value === bloodType)?.label;
        showToast(`✅ تم إرسال الإشعار لأصحاب فصيلة ${label}`);
        setMessage('');
        setBloodType(null);
      } else {
        showToast('⚠️ فشل الإرسال');
      }
    } catch { showToast('⚠️ فشل الاتصال بالسيرفر'); }
    finally { setSending(false); }
  };

  return (
    <div className="pg">
      {toast && <div className="toast">{toast}</div>}

      <div className="pg-head">
        <h1>🩸 إشعار بفصيلة دم</h1>
        <p>إرسال رسالة لجميع أصحاب فصيلة دم معينة</p>
      </div>

      <div style={{ maxWidth:520 }}>
        <div className="tcard" style={{ padding:'1.6rem' }}>

          <div style={{ display:'flex', alignItems:'flex-start', gap:'.8rem', marginBottom:'1.3rem', padding:'.8rem 1rem', background:'rgba(200,16,46,.07)', border:'1px solid var(--bor)', borderRadius:10 }}>
            <span style={{ fontSize:'1.4rem', flexShrink:0 }}>🚨</span>
            <div style={{ fontSize:'.82rem', color:'var(--muted)', lineHeight:1.6 }}>
              مفيد جداً للطلبات العاجلة — يصل الإشعار لجميع <strong style={{ color:'var(--txt)' }}>المتبرعين</strong> بالفصيلة المحددة فوراً
            </div>
          </div>

          <form onSubmit={handleSend}>

            {/* Blood type picker */}
            <div className="fg">
              <label className="fl">فصيلة الدم</label>
              <div style={{ display:'flex', flexWrap:'wrap', gap:'.4rem' }}>
                {BLOOD_TYPES.map(b => (
                  <button
                    key={b.value}
                    type="button"
                    onClick={() => setBloodType(b.value)}
                    style={{
                      background:   bloodType === b.value ? 'rgba(200,16,46,.18)' : 'none',
                      border:       `1px solid ${bloodType === b.value ? 'var(--r)' : 'var(--bor2)'}`,
                      borderRadius: 8,
                      padding:      '.35rem .8rem',
                      cursor:       'pointer',
                      fontWeight:   900,
                      fontSize:     '.85rem',
                      color:        bloodType === b.value ? 'var(--rg)' : 'var(--muted)',
                      transition:   '.15s',
                      fontFamily:   'Cairo,sans-serif',
                    }}
                  >
                    {b.label}
                  </button>
                ))}
              </div>
              {bloodType !== null && (
                <div style={{ marginTop:'.5rem', fontSize:'.75rem', color:'var(--rg)', fontWeight:700 }}>
                  ✓ فصيلة {BLOOD_TYPES.find(b => b.value === bloodType)?.label} مختارة
                  <span style={{ color:'var(--muted)', fontWeight:400, marginRight:'.4rem' }}>
                    (enum value: {bloodType})
                  </span>
                </div>
              )}
            </div>

            {/* Message */}
            <div className="fg">
              <label className="fl">نص الرسالة</label>
              <textarea
                className="fi"
                rows={4}
                placeholder={`مثال: 🚨 طلب عاجل لفصيلة ${BLOOD_TYPES.find(b => b.value === bloodType)?.label ?? 'الدم'} في مستشفى القاهرة التخصصي — يُرجى التواصل فوراً`}
                value={message}
                onChange={e => setMessage(e.target.value)}
                style={{ resize:'vertical' }}
              />
            </div>

            <button className="btn-p submit" type="submit" disabled={sending || bloodType === null || !message.trim()}>
              {sending ? 'جاري الإرسال...' : '🩸 إرسال للفصيلة'}
            </button>

            <p style={{ fontSize:'.68rem', color:'var(--muted)', marginTop:'.7rem', fontFamily:'monospace', textAlign:'center' }}>
              POST /api/AdminNotification/bloodtype
            </p>
            <p style={{ fontSize:'.68rem', color:'var(--muted)', textAlign:'center', fontFamily:'monospace' }}>
              body: {'{ "bloodType": 0, "message": "..." }'}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}