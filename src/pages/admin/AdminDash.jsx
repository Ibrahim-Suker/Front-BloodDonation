import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { BLOOD_TYPES, DONATION_STATUS, REQUEST_STATUS, ROLE_LABELS } from '../../context/AuthContext';

const MONTHS = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];

export default function AdminDash() {
  const navigate = useNavigate();
  const [stats,      setStats]      = useState(null);
  const [donations,  setDonations]  = useState([]);
  const [requests,   setRequests]   = useState([]);
  const [users,      setUsers]      = useState([]);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/api/AdminDashboard').then(r => setStats(r.data)).catch(() => {}),
      api.get('/api/AdminDonations').then(r => setDonations(r.data)).catch(() => {}),
      api.get('/api/AdminBloodRequests').then(r => setRequests(r.data)).catch(() => {}),
      api.get('/api/AdminUsers').then(r => setUsers(r.data)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, []);

  const approve = async (id) => {
    await api.put(`/api/AdminDonations/${id}/approve`).catch(() => {});
    setDonations(p => p.map(d => d.id === id ? { ...d, status: 1 } : d));
  };
  const reject = async (id) => {
    await api.put(`/api/AdminDonations/${id}/reject`).catch(() => {});
    setDonations(p => p.map(d => d.id === id ? { ...d, status: 2 } : d));
  };

  // bar chart — donations by month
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

  // blood type distribution
  const bloodDist = Object.entries(BLOOD_TYPES).map(([val, label]) => {
    const count = users.filter(u => u.bloodType === Number(val)).length;
    return { label, count };
  }).filter(b => b.count > 0).sort((a, b) => b.count - a.count).slice(0, 5);
  const maxBlood = Math.max(...bloodDist.map(b => b.count), 1);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  const pendingDonations = donations.filter(d => d.status === 0);
  const pendingRequests  = requests.filter(r => r.status === 0);

  return (
    <div className="pg">
      <div className="pg-head">
        <h1>📊 لوحة تحكم الأدمن</h1>
        <p>إحصائيات النظام الكاملة</p>
      </div>

      {/* ── Stats ── */}
      <div className="grid-4" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
        {[
          { ico: '👥', val: stats?.totalUsers,          lbl: 'المستخدمون',        sub: `متبرعون: ${stats?.totalDonors ?? 0}` },
          { ico: '🩸', val: stats?.totalDonations,      lbl: 'التبرعات',           sub: null },
          { ico: '🆘', val: stats?.totalBloodRequests,  lbl: 'طلبات الدم',         sub: `عاجل: ${stats?.urgentBloodRequests ?? 0}` },
          { ico: '⏳', val: stats?.pendingDonations,    lbl: 'بانتظار موافقة',     sub: null, subCls: 'scard-down' },
          { ico: '📍', val: stats?.activeCampaigns,     lbl: 'حملات نشطة',         sub: null },
          { ico: '📰', val: stats?.totalBlogPosts,      lbl: 'مقالات المدونة',     sub: null },
          { ico: '⏳', val: stats?.pendingBloodRequests, lbl: 'طلبات دم معلّقة',   sub: null },
          { ico: '🏥', val: stats?.totalReceivers,      lbl: 'المرضى',             sub: null },
        ].map((s, i) => (
          <div key={i} className="scard">
            <div className="scard-ico">{s.ico}</div>
            <div className="scard-val">{s.val ?? 0}</div>
            <div className="scard-lbl">{s.lbl}</div>
            {s.sub && <div className={`scard-sub ${s.subCls ?? 'scard-up'}`}>{s.sub}</div>}
          </div>
        ))}
      </div>

      {/* ── Charts ── */}
      <div className="grid-2">
        <div className="card">
          <div className="card-hd"><div className="card-title">📈 التبرعات — آخر 6 أشهر</div></div>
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
        <div className="card">
          <div className="card-hd"><div className="card-title">🩸 توزيع فصائل الدم</div></div>
          {bloodDist.length === 0
            ? <div className="empty" style={{ padding: '1rem 0' }}>لا توجد بيانات بعد</div>
            : bloodDist.map(b => (
              <div key={b.label} style={{ marginBottom: '.6rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.78rem', marginBottom: '.2rem' }}>
                  <span className="blood">{b.label}</span>
                  <span style={{ color: 'var(--muted)' }}>{Math.round((b.count / maxBlood) * 100)}%</span>
                </div>
                <div className="prg"><div className="prg-fill" style={{ width: `${(b.count / maxBlood) * 100}%` }} /></div>
              </div>
            ))
          }
        </div>
      </div>

      {/* ── Quick actions ── */}
      <div className="grid-3">
        {/* Pending donations */}
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/donations')}>
          <div style={{ fontSize: '.75rem', color: 'var(--muted)', marginBottom: '.5rem' }}>
            ⏳ بانتظار الموافقة على التبرع ({pendingDonations.length})
          </div>
          {pendingDonations.length === 0
            ? <div style={{ fontSize: '.8rem', color: 'var(--muted)', padding: '.5rem 0' }}>لا توجد طلبات معلّقة ✅</div>
            : pendingDonations.slice(0, 2).map(d => (
              <div key={d.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '.5rem 0', borderBottom: '1px solid var(--bor2)' }}>
                <div>
                  <div style={{ fontSize: '.82rem', fontWeight: 600 }}>{d.donorName}</div>
                  <div style={{ fontSize: '.7rem', color: 'var(--muted)' }}>
                    {BLOOD_TYPES[d.bloodType]} · {new Date(d.donationDate).toLocaleDateString('ar-EG')}
                  </div>
                </div>
                <div className="ab-row" onClick={e => e.stopPropagation()}>
                  <button className="ab gr" onClick={() => approve(d.id)}>✓ قبول</button>
                  <button className="ab rd" onClick={() => reject(d.id)}>✗ رفض</button>
                </div>
              </div>
            ))
          }
          <div style={{ fontSize: '.72rem', color: 'var(--r)', marginTop: '.6rem' }}>عرض الكل ←</div>
        </div>

        {/* Pending blood requests */}
        <div className="card" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin/requests')}>
          <div style={{ fontSize: '.75rem', color: 'var(--muted)', marginBottom: '.5rem' }}>
            🆘 طلبات الدم المعلّقة ({pendingRequests.length})
          </div>
          {pendingRequests.length === 0
            ? <div style={{ fontSize: '.8rem', color: 'var(--muted)', padding: '.5rem 0' }}>لا توجد طلبات معلّقة ✅</div>
            : pendingRequests.slice(0, 3).map(r => (
              <div key={r.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '.5rem 0', borderBottom: '1px solid var(--bor2)' }}>
                <div>
                  <div style={{ fontSize: '.82rem', fontWeight: 600 }}>{r.receiverName}</div>
                  <div style={{ fontSize: '.7rem', color: 'var(--muted)' }}>
                    <span className="blood" style={{ fontSize: '.68rem' }}>{BLOOD_TYPES[r.bloodType]}</span> · {r.hospitalName}
                  </div>
                </div>
                {r.isUrgent && <span className="b b-r">🚨 عاجل</span>}
              </div>
            ))
          }
          <div style={{ fontSize: '.72rem', color: 'var(--r)', marginTop: '.6rem' }}>عرض الكل ←</div>
        </div>

        {/* Latest users */}
        <div className="card">
          <div style={{ fontSize: '.75rem', color: 'var(--muted)', marginBottom: '.5rem' }}>👥 آخر المستخدمين</div>
          {users.slice(0, 4).map(u => (
            <div key={u.id} style={{ display: 'flex', alignItems: 'center', gap: '.6rem', padding: '.45rem 0', borderBottom: '1px solid var(--bor2)' }}>
              <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg,var(--r),var(--rd))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.8rem', flexShrink: 0 }}>👤</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '.8rem', fontWeight: 600 }}>{u.fullName}</div>
                <div style={{ fontSize: '.68rem', color: 'var(--muted)' }}>
                  {ROLE_LABELS[u.role]} · <span className="blood" style={{ fontSize: '.62rem' }}>{BLOOD_TYPES[u.bloodType]}</span>
                </div>
              </div>
              <span className={`b ${u.isActive ? 'b-g' : 'b-r'}`} style={{ fontSize: '.65rem' }}>
                {u.isActive ? 'نشط' : 'معطّل'}
              </span>
            </div>
          ))}
          <Link to="/admin/users" style={{ fontSize: '.72rem', color: 'var(--r)', marginTop: '.6rem', display: 'block', textDecoration: 'none' }}>عرض الكل ←</Link>
        </div>
      </div>
    </div>
  );
}
