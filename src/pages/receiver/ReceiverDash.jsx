// src/pages/receiver/ReceiverDash.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, BLOOD_TYPES, REQUEST_STATUS } from '../../context/AuthContext';
import { useAuthFetch, StatCard, PageHead, Card, Table, Badge, Spinner, DASH_CSS } from '../donor/_shared';

export default function ReceiverDash() {
  const { user }  = useAuth();
  const authFetch = useAuthFetch();

  const [requests, setRequests] = useState([]);
  const [notifs,   setNotifs]   = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      authFetch('/api/receiver/my-requests'),
      authFetch('/api/notifications/my'),
    ]).then(async ([rRes, nRes]) => {
      if (rRes?.ok) setRequests(await rRes.json());
      if (nRes?.ok) setNotifs(await nRes.json());
    }).finally(() => setLoading(false));
  }, []);

  const total     = requests.length;
  const pending   = requests.filter(r => r.status === 0).length;
  const approved  = requests.filter(r => r.status === 1).length;
  const completed = requests.filter(r => r.status === 3).length;
  const urgent    = requests.filter(r => r.isUrgent && r.status === 0).length;
  const unread    = notifs.filter(n => !n.isRead).length;

  if (loading) return <div className="dash-root"><Spinner /></div>;

  return (
    <div className="dash-root" dir="rtl">
      <PageHead
        title={`مرحباً، ${user?.fullName?.split(' ')[0]} 👋`}
        sub={`فصيلة دمك: ${BLOOD_TYPES[user?.bloodType] ?? '—'}`}
      >
        <Link to="/receiver/request" className="btn-p" style={{ textDecoration:'none' }}>
          ➕ طلب دم جديد
        </Link>
      </PageHead>

      {/* Stats */}
      <div className="dash-stat-grid">
        <StatCard icon="📝" value={total}     label="إجمالي الطلبات" />
        <StatCard icon="⏳" value={pending}   label="قيد المعالجة" />
        <StatCard icon="✅" value={approved}  label="معتمدة" />
        <StatCard icon="🏁" value={completed} label="مكتملة" />
        <StatCard icon="🚨" value={urgent}    label="طلبات عاجلة نشطة"
          sub={urgent > 0 ? 'تحتاج متابعة' : undefined} subType="down" />
        <StatCard icon="🔔" value={unread}    label="إشعارات غير مقروءة" />
      </div>

      <div className="dash-grid-2">

        {/* آخر الطلبات */}
        <Card title="📋 آخر الطلبات" >
          {requests.length === 0
            ? <p style={{ padding:'1.5rem', textAlign:'center', color:'var(--muted)', fontSize:'.83rem' }}>
                لا توجد طلبات — <Link to="/receiver/request" style={{ color:'var(--rg)' }}>أرسل طلباً الآن</Link>
              </p>
            : (
              <Table
                cols={['فصيلة الدم', 'المستشفى', 'عاجل', 'الحالة']}
                rows={requests.slice(0, 4).map(r => (
                  <tr key={r.id}>
                    <td><span className="blood-tag">{BLOOD_TYPES[r.bloodType] ?? '—'}</span></td>
                    <td style={{ fontSize:'.82rem' }}>{r.hospitalName}</td>
                    <td>
                      {r.isUrgent
                        ? <span className="dash-badge b-r">🚨 عاجل</span>
                        : <span style={{ color:'var(--hint)', fontSize:'.75rem' }}>—</span>}
                    </td>
                    <td><Badge {...(REQUEST_STATUS[r.status] ?? { cls:'b-y', label:'—' })} /></td>
                  </tr>
                ))}
              />
            )
          }
          {requests.length > 4 && (
            <div style={{ padding:'.7rem 1.1rem', borderTop:'1px solid var(--bor2)' }}>
              <Link to="/receiver/requests" style={{ fontSize:'.78rem', color:'var(--rg)', textDecoration:'none' }}>
                عرض كل الطلبات ({requests.length}) ←
              </Link>
            </div>
          )}
        </Card>

        {/* إشعارات */}
        <Card title="🔔 آخر الإشعارات" >
          {notifs.length === 0
            ? <p style={{ padding:'1.5rem', textAlign:'center', color:'var(--muted)', fontSize:'.83rem' }}>لا توجد إشعارات</p>
            : notifs.slice(0, 4).map(n => (
                <div key={n.id} className={`notif-item ${!n.isRead ? 'unread' : ''}`}>
                  <div className={`notif-dot ${!n.isRead ? 'unread' : 'read'}`} />
                  <div style={{ flex:1 }}>
                    <div className="notif-text">{n.message}</div>
                    <div className="notif-time">
                      {new Date(n.createdAt).toLocaleDateString('ar-EG', { day:'numeric', month:'long' })}
                    </div>
                  </div>
                </div>
              ))
          }
          {notifs.length > 4 && (
            <div style={{ padding:'.6rem 1.1rem', borderTop:'1px solid var(--bor2)' }}>
              <Link to="/receiver/notifs" style={{ fontSize:'.78rem', color:'var(--rg)', textDecoration:'none' }}>
                عرض كل الإشعارات ←
              </Link>
            </div>
          )}
        </Card>

      </div>

      <style>{DASH_CSS}</style>
    </div>
  );
}