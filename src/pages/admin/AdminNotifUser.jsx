import { useState } from 'react';
import api from '../../services/api';

export default function AdminNotifUser() {
  const [users,   setUsers]   = useState([]);
  const [userId,  setUserId]  = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetched, setFetched] = useState(false);
  const [toast,   setToast]   = useState('');

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const loadUsers = () => {
    if (fetched) return;
    api.get('/api/AdminUsers').then(r => { setUsers(r.data); setFetched(true); }).catch(() => {});
  };

  const handleSend = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
await api.post('/api/AdminNotification/user', { userId, message });
      showToast('✅ تم إرسال الإشعار للمستخدم!');
      setMessage('');
    } catch {
      showToast('⚠️ حدث خطأ أثناء الإرسال');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pg">
      {toast && <div className="toast">{toast}</div>}
      <div className="pg-head">
        <h1>👤 إشعار لمستخدم</h1>
        <p>إرسال رسالة شخصية لمستخدم محدد</p>
      </div>
      <div className="form-wrap">
        <div className="form-card">
          <div className="form-card-title">👤 Send to User</div>
          <form onSubmit={handleSend}>
            <div className="fg">
              <label className="fl">اختر المستخدم</label>
              <select className="fs" value={userId} onChange={e => setUserId(e.target.value)} onFocus={loadUsers} required>
                <option value="">— اختر المستخدم —</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.fullName} — {u.email}</option>
                ))}
              </select>
            </div>
            <div className="fg">
              <label className="fl">الرسالة</label>
              <textarea className="fi" rows={3} placeholder="رسالة شخصية..." value={message} onChange={e => setMessage(e.target.value)} required />
            </div>
            <button className="btn-p submit" type="submit" disabled={loading || !userId || !message.trim()}>
              {loading ? 'جاري الإرسال...' : 'إرسال للمستخدم 👤'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}