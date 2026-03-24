import { useState } from 'react';
import api from '../../services/api';
import { BLOOD_TYPE_OPTIONS } from '../../context/AuthContext';

export default function AdminNotifBlood() {
  const [bloodType, setBloodType] = useState(0);
  const [message,   setMessage]   = useState('');
  const [loading,   setLoading]   = useState(false);
  const [toast,     setToast]     = useState('');

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };

  const handleSend = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
await api.post('/api/AdminNotification/bloodtype', { bloodType, message });
      showToast(`✅ تم إرسال الإشعار لأصحاب فصيلة ${BLOOD_TYPE_OPTIONS.find(o => o.value === bloodType)?.label}!`);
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
        <h1>🩸 إشعار بفصيلة دم</h1>
        <p>إرسال رسالة لكل أصحاب فصيلة دم معينة</p>
      </div>
      <div className="form-wrap">
        <div className="form-card">
          <div className="form-card-title">🩸 Send by Blood Type</div>
          <form onSubmit={handleSend}>
            <div className="fg">
              <label className="fl">فصيلة الدم</label>
              <div className="bt-pick">
                {BLOOD_TYPE_OPTIONS.map(o => (
                  <button key={o.value} type="button"
                    className={`bt-opt ${bloodType === o.value ? 'on' : ''}`}
                    onClick={() => setBloodType(o.value)}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="fg">
              <label className="fl">الرسالة</label>
              <textarea className="fi" rows={3}
                placeholder="مثال: 🚨 طلب عاجل لفصيلة A+ في مستشفى القاهرة"
                value={message} onChange={e => setMessage(e.target.value)} required />
            </div>
            <button className="btn-p submit" type="submit" disabled={loading || !message.trim()}>
              {loading ? 'جاري الإرسال...' : 'إرسال للفصيلة 🩸'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}