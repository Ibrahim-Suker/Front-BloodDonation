// src/pages/donor/DonorNotifs.jsx
import { useEffect, useState, useCallback } from 'react';
import { useAuthFetch, PageHead, Card, Spinner, Empty, DASH_CSS } from './_shared';

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr);
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 1)  return 'الآن';
  if (mins  < 60) return `منذ ${mins} دقيقة`;
  if (hours < 24) return `منذ ${hours} ساعة`;
  if (days  < 7)  return `منذ ${days} يوم`;
  return new Date(dateStr).toLocaleDateString('ar-EG', { day:'numeric', month:'long' });
}

export default function DonorNotifs() {
  const authFetch = useAuthFetch();

  const [notifs,  setNotifs]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(null); // id جاري تعيينه

  const load = useCallback(() => {
    authFetch('/api/notifications/my')
      .then(res => res?.ok ? res.json() : [])
      .then(data => setNotifs(data ?? []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const markRead = async (id) => {
    setMarking(id);
    const res = await authFetch(`/api/notifications/${id}/read`, { method: 'PUT' });
    if (res?.ok) {
      setNotifs(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    }
    setMarking(null);
  };

  const markAllRead = async () => {
    const unread = notifs.filter(n => !n.isRead);
    await Promise.all(unread.map(n =>
      authFetch(`/api/notifications/${n.id}/read`, { method: 'PUT' })
    ));
    setNotifs(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const unreadCount = notifs.filter(n => !n.isRead).length;

  if (loading) return <div className="dash-root"><Spinner /></div>;

  return (
    <div className="dash-root" dir="rtl">
      <PageHead
        title="🔔 إشعاراتي"
        sub={`${unreadCount} إشعار غير مقروء من أصل ${notifs.length}`}
      >
        {unreadCount > 0 && (
          <button className="btn-g" onClick={markAllRead} style={{ fontSize:'.82rem' }}>
            ✓ تعيين الكل كمقروء
          </button>
        )}
      </PageHead>

      {notifs.length === 0
        ? <Empty icon="🔔" text="لا توجد إشعارات حتى الآن" />
        : (
          <Card>
            {notifs.map(n => (
              <div
                key={n.id}
                className={`notif-item ${!n.isRead ? 'unread' : ''}`}
                onClick={() => !n.isRead && markRead(n.id)}
              >
                {/* dot */}
                <div className={`notif-dot ${!n.isRead ? 'unread' : 'read'}`} />

                {/* content */}
                <div style={{ flex:1, minWidth:0 }}>
                  <div className="notif-text">{n.message}</div>
                  <div style={{ display:'flex', alignItems:'center', gap:'.8rem', marginTop:'.3rem' }}>
                    <span className="notif-time">{timeAgo(n.createdAt)}</span>
                    {n.bloodType != null && (
                      <span className="blood-tag" style={{ fontSize:'.65rem' }}>
                        {['A+','A-','B+','B-','AB+','AB-','O+','O-'][n.bloodType] ?? '—'}
                      </span>
                    )}
                  </div>
                </div>

                {/* action */}
                {!n.isRead && (
                  <button
                    className="btn-sm success"
                    disabled={marking === n.id}
                    onClick={e => { e.stopPropagation(); markRead(n.id); }}
                    style={{ flexShrink:0 }}
                  >
                    {marking === n.id ? '...' : 'تعيين كمقروء'}
                  </button>
                )}
              </div>
            ))}
          </Card>
        )
      }

      <style>{DASH_CSS}</style>
    </div>
  );
}