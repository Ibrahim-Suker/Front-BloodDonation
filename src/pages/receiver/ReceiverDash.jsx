import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth, BLOOD_TYPES, REQUEST_STATUS } from '../../context/AuthContext';

export default function ReceiverDash() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [notifs,   setNotifs]   = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/api/receiver/my-requests').then(r => setRequests(r.data)).catch(() => {}),
      api.get('/api/notifications/my').then(r => setNotifs(r.data)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  const total     = requests.length;
  const completed = requests.filter(r => r.status === 3).length;
  const pending   = requests.filter(r => r.status === 0).length;
  const urgent    = requests.filter(r => r.isUrgent && r.status === 0).length;

  const markRead = async (id) => {
    await api.put(`/api/notifications/${id}/read`).catch(() => {});
    setNotifs(p => p.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="pg">
      <div className="pg-head">
        <h1>📊 لوحة المحتاج</h1>
        <p>مرحباً {user?.fullName?.split(' ')[0]} 👋 — فصيلة دمك: <strong style={{ color: 'var(--rg)' }}>{BLOOD_TYPES[user?.bloodType]}</strong></p>
      </div>

      {/* Stats */}
      <div className="grid-4">
        <div className="scard">
          <div className="scard-ico">📝</div>
          <div className="scard-val">{total}</div>
          <div className="scard-lbl">إجمالي الطلبات</div>
        </div>
        <div className="scard">
          <div className="scard-ico">✅</div>
          <div className="scard-val" style={{ color: '#4ade80' }}>{completed}</div>
          <div className="scard-lbl">مكتملة</div>
        </div>
        <div className="scard">
          <div className="scard-ico">⏳</div>
          <div className="scard-val" style={{ color: '#fbbf24' }}>{pending}</div>
          <div className="scard-lbl">معلّقة</div>
        </div>
        <div className="scard">
          <div className="scard-ico">🚨</div>
          <div className="scard-val" style={{ color: '#f87171' }}>{urgent}</div>
          <div className="scard-lbl">عاجل نشط</div>
        </div>
      </div>

      {/* Requests table + Notifs */}
      <div className="grid-2">
        {/* Latest requests */}
        <div className="card">
          <div className="card-hd">
            <div className="card-title">📋 آخر طلباتي</div>
            <Link to="/receiver/requests" className="ab">الكل</Link>
          </div>
          {requests.length === 0 ? (
            <div className="empty" style={{ padding: '1.5rem 0' }}><div className="empty-ico">📭</div>لا توجد طلبات بعد</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>فصيلة الدم</th>
                  <th>المستشفى</th>
                  <th>عاجل</th>
                  <th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {requests.slice(0, 4).map(r => (
                  <tr key={r.id}>
                    <td><span className="blood">{BLOOD_TYPES[r.bloodType]}</span></td>
                    <td style={{ fontSize: '.78rem' }}>{r.hospitalName}</td>
                    <td>{r.isUrgent ? <span className="b b-r">🚨 نعم</span> : '—'}</td>
                    <td><span className={`b ${REQUEST_STATUS[r.status]?.cls}`}>{REQUEST_STATUS[r.status]?.label}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Notifications */}
        <div className="card">
          <div className="card-hd">
            <div className="card-title">🔔 آخر الإشعارات</div>
            <Link to="/receiver/notifs" className="ab">الكل</Link>
          </div>
          {notifs.length === 0 ? (
            <div className="empty" style={{ padding: '1.5rem 0' }}><div className="empty-ico">🔔</div>لا توجد إشعارات</div>
          ) : notifs.slice(0, 4).map(n => (
            <div key={n.id} className="notif" style={{ background: !n.isRead ? 'rgba(200,16,46,.04)' : 'transparent' }}>
              <div className={`ndot ${n.isRead ? 'read' : ''}`} />
              <div style={{ flex: 1 }}>
                <div className="ntext">{n.message}</div>
                <div className="ntime">{new Date(n.createdAt).toLocaleDateString('ar-EG')}</div>
              </div>
              {!n.isRead && <button className="ab" onClick={() => markRead(n.id)}>قراءة</button>}
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
        <button className="cta" onClick={() => navigate('/receiver/request')}>➕ طلب دم جديد</button>
      </div>
    </div>
  );
}
