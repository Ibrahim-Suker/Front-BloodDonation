// src/pages/donor/DonorDash.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth, BLOOD_TYPES, DONATION_STATUS, DONATION_TYPE } from '../../context/AuthContext';
import {
  useAuthFetch, StatCard, PageHead, Card,
  Table, Badge, Spinner, BarChart, DASH_CSS,
} from './_shared';

// ── helper: فرق في الأيام ─────────────────────────────────────
function daysSince(dateStr) {
  if (!dateStr) return null;
  return Math.floor((Date.now() - new Date(dateStr)) / 86400000);
}

function daysUntilNextDonation(lastDate) {
  const days = daysSince(lastDate);
  if (days === null) return null;
  const remaining = 90 - days;
  return remaining > 0 ? remaining : 0;
}

export default function DonorDash() {
  const { user }    = useAuth();
  const authFetch   = useAuthFetch();

  const [donations, setDonations] = useState([]);
  const [notifs,    setNotifs]    = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([
      authFetch('/api/donor/history'),
      authFetch('/api/notifications/my'),
    ]).then(async ([dRes, nRes]) => {
      if (dRes?.ok) setDonations(await dRes.json());
      if (nRes?.ok) setNotifs(await nRes.json());
    }).finally(() => setLoading(false));
  }, []);

  // ── إحصائيات محسوبة ──────────────────────────────────────
  const total     = donations.length;
  const approved  = donations.filter(d => d.status === 1).length;
  const pending   = donations.filter(d => d.status === 0).length;
  const lastDate  = donations.find(d => d.status === 1)?.donationDate ?? null;
  const daysLeft  = daysUntilNextDonation(lastDate);
  const unread    = notifs.filter(n => !n.isRead).length;

  // ── chart data: آخر 6 أشهر ───────────────────────────────
  const chartData = (() => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d   = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const lbl = d.toLocaleDateString('ar-EG', { month: 'short' });
      const val = donations.filter(don => don.donationDate?.startsWith(key)).length;
      months.push({ label: lbl, val });
    }
    return months;
  })();

  if (loading) return <div className="dash-root"><Spinner /></div>;

  return (
    <div className="dash-root" dir="rtl">
      <PageHead
        title={`مرحباً، ${user?.fullName?.split(' ')[0]} 👋`}
        sub={`فصيلة دمك: ${BLOOD_TYPES[user?.bloodType] ?? '—'} — لوحة التحكم الرئيسية`}
      />

      {/* ── Stats ── */}
      <div className="dash-stat-grid">
        <StatCard icon="🩸" value={total}    label="إجمالي التبرعات" />
        <StatCard icon="✅" value={approved} label="تبرعات مقبولة" />
        <StatCard icon="⏳" value={pending}  label="قيد المراجعة" />
        <StatCard
          icon="📅"
          value={daysLeft !== null ? daysLeft : '—'}
          label="يوم للتبرع القادم"
          sub={daysLeft === 0 ? '✓ يمكنك التبرع الآن!' : undefined}
          subType="up"
        />
        <StatCard
          icon="🔔"
          value={unread}
          label="إشعارات غير مقروءة"
        />
      </div>

      {/* ── Charts + Notifs ── */}
      <div className="dash-grid-2">

        {/* Chart */}
        <Card title="📈 نشاط التبرع — آخر 6 أشهر">
          <div style={{ padding: '1rem' }}>
            {chartData.every(d => d.val === 0)
              ? <p style={{ textAlign:'center', color:'var(--muted)', fontSize:'.83rem', padding:'1.5rem 0' }}>لا توجد تبرعات بعد</p>
              : <BarChart data={chartData} />
            }
          </div>
        </Card>

        {/* Notifs preview */}
        <Card title="🔔 آخر الإشعارات">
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
              <Link to="/donor/notifs" style={{ fontSize:'.78rem', color:'var(--rg)', textDecoration:'none' }}>
                عرض كل الإشعارات ({notifs.length}) ←
              </Link>
            </div>
          )}
        </Card>

      </div>

      {/* ── Last donations table ── */}
      <Card title="📋 آخر التبرعات">
        <Table
          cols={['التاريخ', 'النوع', 'فصيلة الدم', 'الحالة']}
          empty="لم تقم بأي تبرع حتى الآن"
          rows={donations.slice(0, 5).map(d => (
            <tr key={d.id}>
              <td>{new Date(d.donationDate).toLocaleDateString('ar-EG', { day:'numeric', month:'long', year:'numeric' })}</td>
              <td>{DONATION_TYPE[d.type] ?? '—'}</td>
              <td><span className="blood-tag">{BLOOD_TYPES[d.bloodType] ?? '—'}</span></td>
              <td><Badge {...(DONATION_STATUS[d.status] ?? { cls:'b-y', label:'غير معروف' })} /></td>
            </tr>
          ))}
        />
        {donations.length > 5 && (
          <div style={{ padding:'.7rem 1.1rem', borderTop:'1px solid var(--bor2)' }}>
            <Link to="/donor/history" style={{ fontSize:'.78rem', color:'var(--rg)', textDecoration:'none' }}>
              عرض كل التبرعات ({donations.length}) ←
            </Link>
          </div>
        )}
      </Card>

      {/* CTA لو مفيش تبرعات */}
      {total === 0 && (
        <div style={{ textAlign:'center', marginTop:'1.5rem' }}>
          <Link to="/donor/donate" className="btn-p" style={{ textDecoration:'none', fontSize:'1rem', padding:'.75rem 2rem' }}>
            🩸 ابدأ أول تبرع الآن
          </Link>
        </div>
      )}

      <style>{DASH_CSS}</style>
    </div>
  );
}