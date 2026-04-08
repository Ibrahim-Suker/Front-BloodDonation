// src/pages/admin/AdminNotifGlobal.jsx
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const API = import.meta.env.VITE_API_URL ?? 'https://localhost:7085';

export default function AdminNotifGlobal() {
  const { user, logout } = useAuth();

  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [toast,   setToast]   = useState('');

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
    if (!message.trim()) { showToast('⚠️ أدخل نص الرسالة'); return; }
    setSending(true);
    try {
      const res = await af('/api/AdminNotification/global', {
        method: 'POST',
        body:   JSON.stringify({ message: message.trim() }),
      });
      if (res?.ok || res?.status === 204) {
        showToast('✅ تم إرسال الإشعار لجميع المستخدمين');
        setMessage('');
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
        <h1>🌍 إشعار عام</h1>
        <p>إرسال رسالة لجميع المستخدمين المسجّلين</p>
      </div>

      <div style={{ maxWidth:520 }}>
        <div className="tcard" style={{ padding:'1.6rem' }}>

          <div style={{ display:'flex', alignItems:'center', gap:'.8rem', marginBottom:'1.3rem', padding:'.8rem 1rem', background:'rgba(59,130,246,.07)', border:'1px solid rgba(59,130,246,.2)', borderRadius:10 }}>
            <span style={{ fontSize:'1.4rem' }}>🌍</span>
            <div style={{ fontSize:'.82rem', color:'var(--muted)', lineHeight:1.6 }}>
              سيصل هذا الإشعار لـ <strong style={{ color:'var(--txt)' }}>جميع المستخدمين</strong> — متبرعين ومحتاجين في نفس الوقت
            </div>
          </div>

          <form onSubmit={handleSend}>
            <div className="fg">
              <label className="fl">نص الرسالة</label>
              <textarea
                className="fi"
                rows={4}
                placeholder="مثال: شكراً لمشاركتكم في حملة رمضان! تبرعكم أنقذ 500 حياة هذا الشهر 🩸"
                value={message}
                onChange={e => setMessage(e.target.value)}
                style={{ resize:'vertical' }}
              />
              <div style={{ fontSize:'.72rem', color:'var(--muted)', marginTop:'.3rem', textAlign:'left', direction:'ltr' }}>
                {message.length} / 500
              </div>
            </div>

            <button className="btn-p submit" type="submit" disabled={sending || !message.trim()}>
              {sending ? 'جاري الإرسال...' : '📣 إرسال للجميع'}
            </button>

            <p style={{ fontSize:'.68rem', color:'var(--muted)', marginTop:'.7rem', fontFamily:'monospace', textAlign:'center' }}>
              POST /api/AdminNotification/global
            </p>
            <p style={{ fontSize:'.68rem', color:'var(--muted)', textAlign:'center', fontFamily:'monospace' }}>
              body: {'{ "message": "..." }'}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}