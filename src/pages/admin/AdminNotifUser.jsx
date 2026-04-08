// src/pages/admin/AdminNotifUser.jsx
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const API = import.meta.env.VITE_API_URL ?? 'https://localhost:7085';

const ROLE_LABEL = { 0:'أدمن', 1:'متبرع', 2:'محتاج دم' };

export default function AdminNotifUser() {
  const { user, logout } = useAuth();

  const [users,    setUsers]   = useState([]);
  const [loading,  setLoading] = useState(true);
  const [userId,   setUserId]  = useState('');
  const [message,  setMessage] = useState('');
  const [sending,  setSending] = useState(false);
  const [toast,    setToast]   = useState('');
  const [search,   setSearch]  = useState('');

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

  // ── GET /api/AdminUsers ────────────────────────────────────
  useEffect(() => {
    af('/api/AdminUsers')
      .then(r => r?.ok ? r.json() : [])
      .then(d => setUsers(d ?? []))
      .finally(() => setLoading(false));
  }, []);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!userId)          { showToast('⚠️ اختر المستخدم');   return; }
    if (!message.trim())  { showToast('⚠️ أدخل نص الرسالة'); return; }
    setSending(true);
    try {
      const res = await af('/api/AdminNotification/user', {
        method: 'POST',
        body:   JSON.stringify({ userId, message: message.trim() }),
      });
      if (res?.ok || res?.status === 204) {
        const selected = users.find(u => u.id === userId);
        showToast(`✅ تم إرسال الإشعار لـ ${selected?.fullName ?? 'المستخدم'}`);
        setMessage('');
        setUserId('');
        setSearch('');
      } else {
        showToast('⚠️ فشل الإرسال');
      }
    } catch { showToast('⚠️ فشل الاتصال بالسيرفر'); }
    finally { setSending(false); }
  };

  const filteredUsers = search.trim()
    ? users.filter(u =>
        u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase())
      )
    : users;

  const selectedUser = users.find(u => u.id === userId);

  return (
    <div className="pg">
      {toast && <div className="toast">{toast}</div>}

      <div className="pg-head">
        <h1>👤 إشعار لمستخدم</h1>
        <p>إرسال رسالة شخصية لمستخدم محدد</p>
      </div>

      <div style={{ maxWidth:520 }}>
        <div className="tcard" style={{ padding:'1.6rem' }}>

          <form onSubmit={handleSend}>

            {/* User picker */}
            <div className="fg">
              <label className="fl">اختر المستخدم</label>
              <input
                className="fi"
                placeholder="🔍 ابحث بالاسم أو البريد..."
                value={search}
                onChange={e => { setSearch(e.target.value); setUserId(''); }}
                style={{ marginBottom:'.5rem' }}
              />
              {loading && <div style={{ fontSize:'.78rem', color:'var(--muted)' }}>جاري التحميل...</div>}
              {!loading && search && (
                <div style={{ background:'var(--sur2)', border:'1px solid var(--bor2)', borderRadius:8, maxHeight:200, overflowY:'auto' }}>
                  {filteredUsers.length === 0
                    ? <div style={{ padding:'.8rem', fontSize:'.8rem', color:'var(--muted)', textAlign:'center' }}>لا توجد نتائج</div>
                    : filteredUsers.slice(0, 8).map(u => (
                        <div
                          key={u.id}
                          onClick={() => { setUserId(u.id); setSearch(u.fullName ?? ''); }}
                          style={{
                            padding:'.65rem 1rem', cursor:'pointer', fontSize:'.83rem',
                            borderBottom:'1px solid var(--bor2)',
                            background: userId === u.id ? 'rgba(200,16,46,.08)' : 'none',
                            transition:'.15s',
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = 'var(--sur)'}
                          onMouseLeave={e => e.currentTarget.style.background = userId === u.id ? 'rgba(200,16,46,.08)' : 'none'}
                        >
                          <div style={{ fontWeight:700 }}>{u.fullName}</div>
                          <div style={{ fontSize:'.72rem', color:'var(--muted)', direction:'ltr' }}>
                            {u.email} · {ROLE_LABEL[u.role] ?? u.role}
                          </div>
                        </div>
                      ))
                  }
                </div>
              )}
              {/* selected user preview */}
              {selectedUser && (
                <div style={{ marginTop:'.5rem', padding:'.6rem .9rem', background:'rgba(200,16,46,.08)', border:'1px solid var(--bor)', borderRadius:8, fontSize:'.82rem', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <div>
                    <strong>{selectedUser.fullName}</strong>
                    <span style={{ color:'var(--muted)', marginRight:'.5rem', fontSize:'.75rem' }}>· {ROLE_LABEL[selectedUser.role] ?? selectedUser.role}</span>
                  </div>
                  <button type="button" className="ab rd" style={{ fontSize:'.7rem' }}
                    onClick={() => { setUserId(''); setSearch(''); }}>✕</button>
                </div>
              )}
            </div>

            {/* Message */}
            <div className="fg">
              <label className="fl">نص الرسالة</label>
              <textarea
                className="fi"
                rows={4}
                placeholder="مثال: تم قبول تبرعك الأخير. شكراً لك جزيل الشكر! 🩸"
                value={message}
                onChange={e => setMessage(e.target.value)}
                style={{ resize:'vertical' }}
              />
            </div>

            <button className="btn-p submit" type="submit" disabled={sending || !userId || !message.trim()}>
              {sending ? 'جاري الإرسال...' : '📨 إرسال للمستخدم'}
            </button>

            <p style={{ fontSize:'.68rem', color:'var(--muted)', marginTop:'.7rem', fontFamily:'monospace', textAlign:'center' }}>
              POST /api/AdminNotification/user
            </p>
            <p style={{ fontSize:'.68rem', color:'var(--muted)', textAlign:'center', fontFamily:'monospace' }}>
              body: {'{ "userId": "...", "message": "..." }'}
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}