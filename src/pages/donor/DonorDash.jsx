import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { useAuth, BLOOD_TYPES, DONATION_STATUS, DONATION_TYPE } from '../../context/AuthContext';

const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

export default function DonorDash() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [notifs,    setNotifs]    = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/api/donor/history').then(r => setDonations(r.data)).catch(() => {}),
      api.get('/api/notifications/my').then(r => setNotifs(r.data)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  // ─── Stats ───────────────────────────────────
  const total    = donations.length;
  const approved = donations.filter(d => d.status === 1).length;
  const pending  = donations.filter(d => d.status === 0).length;

  // ─── Bar chart — last 6 months ───────────────
  const now = new Date();
  const barData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const count = donations.filter(don => {
      const dd = new Date(don.donationDate);
      return dd.getMonth() === d.getMonth() && dd.getFullYear() === d.getFullYear();
    }).length;
    return { label: MONTHS[d.getMonth()], count };
  });
  const maxBar = Math.max(...barData.map(b => b.count), 1);

  const markRead = async (id) => {
    await api.put(`/api/notifications/${id}/read`).catch(() => {});
    setNotifs(p => p.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="pg">
      {/* Header */}
      <div className="pg-head">
        <h1>📊 لوحة المتبرع</h1>
        <p>مرحباً {user?.fullName?.split(' ')[0]} 👋 — فصيلة دمك: <strong style={{ color: 'var(--rg)' }}>{BLOOD_TYPES[user?.bloodType]}</strong></p>
      </div>

      {/* Stat cards */}
      <div className="grid-4">
        <div className="scard">
          <div className="scard-ico">🩸</div>
          <div className="scard-val">{total}</div>
          <div className="scard-lbl">مرات التبرع</div>
        </div>
        <div className="scard">
          <div className="scard-ico">✅</div>
          <div className="scard-val" style={{ color: '#4ade80' }}>{approved}</div>
          <div className="scard-lbl">مقبولة</div>
        </div>
        <div className="scard">
          <div className="scard-ico">⏳</div>
          <div className="scard-val" style={{ color: '#fbbf24' }}>{pending}</div>
          <div className="scard-lbl">قيد المراجعة</div>
        </div>
        <div className="scard">
          <div className="scard-ico">📅</div>
          <div className="scard-val">90</div>
          <div className="scard-lbl">يوم للتبرع القادم</div>
        </div>
      </div>

      {/* Charts + Notifs */}
      <div className="grid-2">
        {/* Bar chart */}
        <div className="card">
          <div className="card-hd"><div className="card-title">📈 نشاط التبرع — آخر 6 أشهر</div></div>
          <div className="bar-chart">
            {barData.map(b => (
              <div key={b.label} className="bar-col">
                <div className="bar-val">{b.count}</div>
                <div className="bar-fill" style={{ height: `${(b.count / maxBar) * 100}%` }} />
                <div className="bar-label">{b.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Notifications */}
        <div className="card">
          <div className="card-hd">
            <div className="card-title">🔔 آخر الإشعارات</div>
            <Link to="/donor/notifs" className="ab">الكل</Link>
          </div>
          {notifs.length === 0 && (
            <div className="empty" style={{ padding: '1.5rem 0' }}><div className="empty-ico">🔔</div>لا توجد إشعارات</div>
          )}
          {notifs.slice(0, 4).map(n => (
            <div key={n.id} className="notif" style={{ background: !n.isRead ? 'rgba(200,16,46,.04)' : 'transparent' }}>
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
      </div>

      {/* Latest donations table */}
      <div className="tcard">
        <div className="tcard-hd">
          <span className="ttitle">📋 آخر التبرعات</span>
          <Link to="/donor/history" className="ab">عرض الكل</Link>
        </div>
        {donations.length === 0 ? (
          <div className="empty"><div className="empty-ico">📭</div>لا توجد تبرعات بعد</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>التاريخ</th>
                <th>النوع</th>
                <th>فصيلة الدم</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {donations.slice(0, 5).map(d => (
                <tr key={d.id}>
                  <td>{new Date(d.donationDate).toLocaleDateString('ar-EG')}</td>
                  <td>{DONATION_TYPE[d.type]}</td>
                  <td><span className="blood">{BLOOD_TYPES[d.bloodType]}</span></td>
                  <td><span className={`b ${DONATION_STATUS[d.status]?.cls}`}>{DONATION_STATUS[d.status]?.label}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* CTA */}
      <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
        <button className="cta" onClick={() => navigate('/donor/donate')}>🩸 تبرع جديد الآن</button>
      </div>
    </div>
  );
}
