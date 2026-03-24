import { Link, useLocation } from 'react-router-dom';
import { useAuth, ROLE_ICONS, ROLE_LABELS, BLOOD_TYPES } from '../context/AuthContext';

function SbLink({ to, icon, label, badge }) {
  const { pathname } = useLocation();
  const active = pathname === to || (to !== '/' && pathname.startsWith(to) && to.split('/').length > 2);

  return (
    <Link to={to} className={`sb-link ${active ? 'on' : ''}`}>
      <span className="sb-ico">{icon}</span>
      {label}
      {badge && <span className="sb-badge">{badge}</span>}
    </Link>
  );
}

export default function Sidebar({ notifCount = 0 }) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  // لا تظهر الـ sidebar في الصفحات دي
  const noSidebar = ['/', '/login', '/register', '/campaigns', '/blog'];
  const isBlogPost = pathname.startsWith('/blog/');

  if (!user || noSidebar.includes(pathname) || isBlogPost) return null;

  return (
    <aside className="sidebar">
      {/* User info */}
      <div style={{ padding: '.5rem .8rem 1rem', borderBottom: '1px solid var(--bor2)', marginBottom: '.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '.7rem', padding: '.3rem .4rem' }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,var(--r),var(--rd))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.1rem', flexShrink: 0, overflow: 'hidden' }}>
            {user.profilePicture
              ? <img src={user.profilePicture} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : ROLE_ICONS[user.role]
            }
          </div>
          <div>
            <div style={{ fontSize: '.82rem', fontWeight: 800 }}>{user.fullName}</div>
            <div style={{ fontSize: '.68rem', color: 'var(--muted)' }}>
              {ROLE_LABELS[user.role]} · {BLOOD_TYPES[user.bloodType] ?? '—'}
            </div>
          </div>
        </div>
      </div>

      {/* ── Donor ── */}
      {user.role === 'Donor' && (
        <div className="sb-section">
          <div className="sb-label">رئيسي</div>
          <SbLink to="/donor"         icon="📊" label="الرئيسية" />
          <SbLink to="/donor/donate"  icon="🩸" label="تبرع جديد" />
          <SbLink to="/donor/history" icon="📋" label="سجل التبرعات" />
          <div className="sb-label" style={{ marginTop: '.5rem' }}>أخرى</div>
          <SbLink to="/donor/notifs"  icon="🔔" label="إشعاراتي" badge={notifCount || null} />
          <SbLink to="/campaigns"     icon="📍" label="الحملات" />
          <SbLink to="/blog"          icon="📰" label="المدونة" />
          <SbLink to="/profile"       icon="👤" label="ملفي الشخصي" />
          <SbLink to="/info/blood"       icon="📖" label="عن التبرع بالدم" />
<SbLink to="/info/plasma"      icon="💉" label="عن البلازما" />
<SbLink to="/info/blood-types" icon="🧬" label="فصائل الدم" />
<SbLink to="/games"            icon="🎮" label="العب واتعلم" />
          <div className="sb-sep" />
        </div>
      )}

      {/* ── Receiver ── */}
      {user.role === 'Receiver' && (
        <div className="sb-section">
          <div className="sb-label">رئيسي</div>
          <SbLink to="/receiver"          icon="📊" label="الرئيسية" />
          <SbLink to="/receiver/request"  icon="➕" label="طلب دم جديد" />
          <SbLink to="/receiver/requests" icon="📋" label="طلباتي" />
          <div className="sb-label" style={{ marginTop: '.5rem' }}>أخرى</div>
          <SbLink to="/receiver/notifs"   icon="🔔" label="إشعاراتي" badge={notifCount || null} />
          <SbLink to="/campaigns"         icon="📍" label="الحملات" />
          <SbLink to="/profile"           icon="👤" label="ملفي الشخصي" />
          <div className="sb-sep" />
        </div>
      )}

      {/* ── Admin ── */}
      {user.role === 'Admin' && (
        <div className="sb-section">
          <div className="sb-label">لوحة التحكم</div>
          <SbLink to="/admin"                    icon="📊" label="الإحصائيات" />
          <div className="sb-label" style={{ marginTop: '.5rem' }}>إدارة</div>
          <SbLink to="/admin/users"              icon="👥" label="المستخدمون" />
          <SbLink to="/admin/donations"          icon="🩸" label="التبرعات" />
          <SbLink to="/admin/requests"           icon="🆘" label="طلبات الدم" />
          <SbLink to="/admin/campaigns"          icon="📍" label="الحملات" />
          <SbLink to="/admin/blog"               icon="📰" label="المدونة" />
          <SbLink to="/admin/comments"           icon="💬" label="التعليقات" />
          <div className="sb-label" style={{ marginTop: '.5rem' }}>إشعارات</div>
          <SbLink to="/admin/notifs/global"      icon="🌍" label="إشعار عام" />
          <SbLink to="/admin/notifs/user"        icon="👤" label="إشعار لمستخدم" />
          <SbLink to="/admin/notifs/blood"       icon="🩸" label="إشعار بفصيلة" />
          <div className="sb-sep" />
        </div>
      )}
    </aside>
  );
}
