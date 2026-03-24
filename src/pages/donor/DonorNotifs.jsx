import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function DonorNotifs() {
  const [notifs,  setNotifs]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/api/notifications/my')
      .then(r => setNotifs(r.data))
      .finally(() => setLoading(false));
  }, []);

  const markRead = async (id) => {
    await api.put(`/api/notifications/${id}/read`).catch(() => {});
    setNotifs(p => p.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const markAllRead = async () => {
    const unread = notifs.filter(n => !n.isRead);
    await Promise.all(unread.map(n => api.put(`/api/notifications/${n.id}/read`).catch(() => {})));
    setNotifs(p => p.map(n => ({ ...n, isRead: true })));
  };

  const unreadCount = notifs.filter(n => !n.isRead).length;

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="pg">
      <div className="pg-head">
        <h1>🔔 إشعاراتي</h1>
        <p>{unreadCount > 0 ? `${unreadCount} إشعارات غير مقروءة` : 'كل الإشعارات مقروءة'}</p>
      </div>

      <div style={{ maxWidth: 650 }}>
        {/* Header row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <span style={{ fontSize: '.82rem', color: 'var(--muted)' }}>
            إجمالي: {notifs.length} إشعار
          </span>
          {unreadCount > 0 && (
            <button className="ab" onClick={markAllRead}>
              ✓ تعيين الكل كمقروء
            </button>
          )}
        </div>

        {/* Notifications */}
        {notifs.length === 0 ? (
          <div className="empty"><div className="empty-ico">🔔</div>لا توجد إشعارات بعد</div>
        ) : (
          <div className="tcard">
            {notifs.map(n => (
              <div
                key={n.id}
                className="notif"
                style={{ background: !n.isRead ? 'rgba(200,16,46,.04)' : 'transparent' }}
              >
                <div className={`ndot ${n.isRead ? 'read' : ''}`} />
                <div style={{ flex: 1 }}>
                  <div className="ntext">{n.message}</div>
                  <div className="ntime">{new Date(n.createdAt).toLocaleDateString('ar-EG')}</div>
                </div>
                {!n.isRead && (
                  <button className="ab" onClick={() => markRead(n.id)}>قراءة</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
