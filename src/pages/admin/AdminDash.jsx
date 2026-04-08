// src/pages/admin/AdminDash.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  useAuthFetch, StatCard, PageHead, Card,
  Table, Badge, Spinner, BarChart, DASH_CSS,
} from './_shared';
import { A, DON_STATUS, REQ_STATUS, BLOOD_LABEL } from './_shared';

export default function AdminDash() {
  const authFetch = useAuthFetch();
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authFetch(A.dashboard)
      .then(r => r?.ok ? r.json() : null)
      .then(d => setStats(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="dash-root"><Spinner /></div>;

  // ── chart: توزيع فصائل الدم لو الـ API بيرجعه ─────────────
  const bloodChart = stats?.bloodTypeStats
    ? Object.entries(stats.bloodTypeStats).map(([k, v]) => ({
        label: BLOOD_LABEL[k] ?? k, val: v,
      }))
    : null;

  // ── chart: تبرعات آخر 6 أشهر ─────────────────────────────
  const donChart = stats?.monthlyDonations
    ? stats.monthlyDonations.map(m => ({ label: m.month, val: m.count }))
    : null;

  return (
    <div className="dash-root" dir="rtl">
      <PageHead
        title="📊 لوحة تحكم الأدمن"
        sub="نظرة عامة على كل النظام"
        api="GET /api/AdminDashboard"
      />

      {/* ── Stats grid ── */}
      <div className="dash-stat-grid">
        <StatCard icon="👥" value={stats?.totalUsers}      label="إجمالي المستخدمين" />
        <StatCard icon="🩸" value={stats?.totalDonors}     label="المتبرعون" />
        <StatCard icon="🏥" value={stats?.totalReceivers}  label="المحتاجون" />
        <StatCard icon="💉" value={stats?.totalDonations}  label="إجمالي التبرعات" />
        <StatCard
          icon="⏳"
          value={stats?.pendingDonations}
          label="تبرعات معلّقة"
          sub={stats?.pendingDonations > 0 ? 'تحتاج مراجعة' : undefined}
          subType="down"
        />
        <StatCard icon="🆘" value={stats?.totalRequests}   label="طلبات الدم" />
        <StatCard
          icon="🚨"
          value={stats?.urgentRequests}
          label="طلبات عاجلة"
          sub={stats?.urgentRequests > 0 ? 'عاجل' : undefined}
          subType="down"
        />
        <StatCard icon="📍" value={stats?.activeCampaigns} label="حملات نشطة" />
        <StatCard icon="📰" value={stats?.totalBlogPosts}  label="مقالات المدونة" />
      </div>

      {/* ── Charts ── */}
      <div className="dash-grid-2">
        {donChart && (
          <Card title="📈 التبرعات — آخر 6 أشهر">
            <div style={{ padding:'1rem' }}>
              <BarChart data={donChart} />
            </div>
          </Card>
        )}
        {bloodChart && (
          <Card title="🩸 توزيع فصائل الدم">
            <div style={{ padding:'1rem' }}>
              <BarChart data={bloodChart} />
            </div>
          </Card>
        )}
      </div>

      {/* ── Quick actions ── */}
      <div className="dash-grid-3" style={{ marginBottom:'1.3rem' }}>

        {/* معلّقون بانتظار الموافقة */}
        <Card title="⏳ تبرعات معلّقة">
          <div style={{ padding:'.6rem 1.1rem 1rem' }}>
            {stats?.pendingDonations > 0
              ? <p style={{ fontSize:'.85rem', color:'var(--muted)', marginBottom:'.8rem' }}>
                  {stats.pendingDonations} تبرع ينتظر مراجعتك
                </p>
              : <p style={{ fontSize:'.83rem', color:'var(--muted)' }}>لا توجد تبرعات معلّقة</p>
            }
            <Link to="/admin/donations" className="btn-p" style={{ textDecoration:'none', fontSize:'.82rem' }}>
              راجع التبرعات ←
            </Link>
          </div>
        </Card>

        {/* طلبات عاجلة */}
        <Card title="🚨 طلبات دم عاجلة">
          <div style={{ padding:'.6rem 1.1rem 1rem' }}>
            {stats?.urgentRequests > 0
              ? <p style={{ fontSize:'.85rem', color:'var(--red-txt)', marginBottom:'.8rem' }}>
                  {stats.urgentRequests} طلب عاجل نشط
                </p>
              : <p style={{ fontSize:'.83rem', color:'var(--muted)' }}>لا توجد طلبات عاجلة</p>
            }
            <Link to="/admin/requests" className="btn-p" style={{ textDecoration:'none', fontSize:'.82rem' }}>
              عرض الطلبات ←
            </Link>
          </div>
        </Card>

        {/* shortcuts */}
        <Card title="⚡ اختصارات">
          <div style={{ padding:'.6rem 1.1rem 1rem', display:'flex', flexDirection:'column', gap:'.45rem' }}>
            {[
              { to:'/admin/users',     label:'👥 إدارة المستخدمين'  },
              { to:'/admin/campaigns', label:'📍 إدارة الحملات'      },
              { to:'/admin/blog',      label:'📰 إدارة المدونة'      },
              { to:'/admin/notifs/global', label:'📣 إرسال إشعار عام' },
            ].map(l => (
              <Link key={l.to} to={l.to} style={{ fontSize:'.83rem', color:'var(--rg)', textDecoration:'none' }}>
                {l.label} ←
              </Link>
            ))}
          </div>
        </Card>

      </div>

      <style>{DASH_CSS}</style>
    </div>
  );
}