import { useState } from 'react';
import api from '../../services/api';

export default function AdminNotifGlobal() {
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast,   setToast]   = useState('');

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleSend = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
await api.post('/api/AdminNotification/global', { message });
      showToast('✅ تم إرسال الإشعار لجميع المستخدمين!');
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
        <h1>🌍 إشعار عام</h1>
        <p>إرسال رسالة لجميع المستخدمين المسجّلين</p>
      </div>
      <div className="form-wrap">
        <div className="form-card">
          <div className="form-card-title">🌍 Send Global Notification</div>
          <form onSubmit={handleSend}>
            <div className="fg">
              <label className="fl">الرسالة</label>
              <textarea className="fi" rows={4}
                placeholder="مثال: شكراً لكم على مشاركتكم في حملة رمضان 🙏"
                value={message} onChange={e => setMessage(e.target.value)} required />
            </div>
            <button className="btn-p submit" type="submit" disabled={loading || !message.trim()}>
              {loading ? 'جاري الإرسال...' : 'إرسال للجميع 🌍'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}