// src/components/Sidebar.jsx
import { Link, useLocation } from 'react-router-dom';
import { useAuth, ROLE_ICONS, ROLE_LABELS, BLOOD_TYPES } from '../context/AuthContext';

// ── الصفحات اللي مفيهاش sidebar ──────────────────────────────
const NO_SIDEBAR = ['/', '/login', '/register', '/campaigns', '/blog'];

// ── SbLink — لينك مع active state تلقائي ─────────────────────
function SbLink({ to, icon, label, badge }) {
  const { pathname } = useLocation();

  // active لو نفس المسار أو فرع منه (بس مش '/')
  const active =
    pathname === to ||
    (to !== '/' && pathname.startsWith(to) && to.split('/').length > 2);

  return (
    <Link to={to} className={`sb-link${active ? ' on' : ''}`}>
      <span className="sb-ico">{icon}</span>
      <span className="sb-lbl">{label}</span>
      {badge ? <span className="sb-badge">{badge}</span> : null}
    </Link>
  );
}

// ── Divider label ─────────────────────────────────────────────
function SbTitle({ children }) {
  return <div className="sb-title">{children}</div>;
}

// ── Separator line ────────────────────────────────────────────
function SbSep() {
  return <div className="sb-sep" />;
}

// ─────────────────────────────────────────────────────────────
export default function Sidebar({ notifCount = 0, sidebarOpen = false }) {
  const { user }     = useAuth();
  const { pathname } = useLocation();

  // إخفاء كامل في الصفحات دي
  if (
    !user ||
    NO_SIDEBAR.includes(pathname) ||
    pathname.startsWith('/blog/')
  ) return null;

  return (
    <>
      <aside className={`sidebar${sidebarOpen ? ' mobile-open' : ''}`}>

        {/* ══ USER INFO ══════════════════════════════════ */}
        <div className="sb-user">
          <div className="sb-user-av">
            {user.profilePicture
              ? <img src={user.profilePicture} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:'50%' }} />
              : ROLE_ICONS[user.role]
            }
          </div>
          <div className="sb-user-info">
            <div className="sb-user-name">{user.fullName}</div>
            <div className="sb-user-sub">
              {ROLE_LABELS[user.role]} · {BLOOD_TYPES[user.bloodType] ?? '—'}
            </div>
          </div>
        </div>

        <SbSep />

        {/* ══ DONOR ════════════════════════════════════ */}
        {user.role === 'Donor' && (
          <nav className="sb-nav">
            <SbTitle>رئيسي</SbTitle>
            <SbLink to="/donor"            icon="📊" label="الرئيسية"       />
            <SbLink to="/donor/donate"     icon="🩸" label="تبرع جديد"      />
            <SbLink to="/donor/history"    icon="📋" label="سجل التبرعات"   />

            <SbSep />
            <SbTitle>حسابي</SbTitle>
            <SbLink to="/donor/notifs"     icon="🔔" label="إشعاراتي"       badge={notifCount || null} />
            <SbLink to="/profile"          icon="👤" label="ملفي الشخصي"    />

            <SbSep />
            <SbTitle>استكشف</SbTitle>
            <SbLink to="/campaigns"        icon="📍" label="الحملات"         />
            <SbLink to="/blog"             icon="📰" label="المدونة"         />
            <SbLink to="/info/blood"       icon="📖" label="عن التبرع بالدم" />
            <SbLink to="/info/plasma"      icon="💉" label="عن البلازما"     />
            <SbLink to="/info/blood-types" icon="🧬" label="فصائل الدم"      />
            <SbLink to="/games"            icon="🎮" label="العب واتعلم"     />
          </nav>
        )}

        {/* ══ RECEIVER ══════════════════════════════════ */}
        {user.role === 'Receiver' && (
          <nav className="sb-nav">
            <SbTitle>رئيسي</SbTitle>
            <SbLink to="/receiver"          icon="📊" label="الرئيسية"     />
            <SbLink to="/receiver/request"  icon="➕" label="طلب دم جديد"  />
            <SbLink to="/receiver/requests" icon="📋" label="طلباتي"       />

            <SbSep />
            <SbTitle>حسابي</SbTitle>
            <SbLink to="/receiver/notifs"   icon="🔔" label="إشعاراتي"     badge={notifCount || null} />
            <SbLink to="/profile"           icon="👤" label="ملفي الشخصي"  />

            <SbSep />
            <SbTitle>استكشف</SbTitle>
            <SbLink to="/campaigns"         icon="📍" label="الحملات"      />
            <SbLink to="/blog"              icon="📰" label="المدونة"      />
          </nav>
        )}

        {/* ══ ADMIN ═════════════════════════════════════ */}
        {user.role === 'Admin' && (
          <nav className="sb-nav">
            <SbTitle>لوحة التحكم</SbTitle>
            <SbLink to="/admin"                 icon="📊" label="الإحصائيات"   />

            <SbSep />
            <SbTitle>إدارة</SbTitle>
            <SbLink to="/admin/users"           icon="👥" label="المستخدمون"  />
            <SbLink to="/admin/donations"       icon="🩸" label="التبرعات"    />
            <SbLink to="/admin/requests"        icon="🆘" label="طلبات الدم"  />
            <SbLink to="/admin/campaigns"       icon="📍" label="الحملات"     />
            <SbLink to="/admin/blog"            icon="📰" label="المدونة"     />
            <SbLink to="/admin/comments"        icon="💬" label="التعليقات"   />

            <SbSep />
            <SbTitle>إشعارات</SbTitle>
            <SbLink to="/admin/notifs/global"   icon="🌍" label="إشعار عام"      />
            <SbLink to="/admin/notifs/user"     icon="👤" label="إشعار لمستخدم" />
            <SbLink to="/admin/notifs/blood"    icon="🩸" label="إشعار بفصيلة"  />
          </nav>
        )}

      </aside>

      {/* ══ CSS — كله هنا ══════════════════════════════════════ */}
      <style>{`
        /* ── Sidebar container ─────────────────────────── */
        .sidebar {
          position: fixed;
          top: 56px;           /* تحت الـ topbar مباشرة     */
          right: 0;
          width: 220px;
          height: calc(100vh - 56px);   /* باقي الشاشة كامل */
          background: #0E0E18;
          border-left: 1px solid rgba(255,255,255,.07);
          z-index: 100;
          display: flex;
          flex-direction: column;
          overflow-y: auto;
          overflow-x: hidden;
          padding: .75rem 0 1.5rem;

          /* scroll خفيف */
          scrollbar-width: thin;
          scrollbar-color: rgba(255,255,255,.08) transparent;
        }
        .sidebar::-webkit-scrollbar       { width: 3px; }
        .sidebar::-webkit-scrollbar-thumb { background: rgba(255,255,255,.08); border-radius: 3px; }

        /* ── User block ────────────────────────────────── */
        .sb-user {
          display: flex;
          align-items: center;
          gap: .7rem;
          padding: .5rem .9rem .85rem;
        }
        .sb-user-av {
          width: 36px; height: 36px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg, #C8102E, #8B000F);
          display: flex; align-items: center; justify-content: center;
          font-size: 1.1rem; overflow: hidden;
        }
        .sb-user-name {
          font-size: .83rem;
          font-weight: 800;
          color: #EDEAF5;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .sb-user-sub {
          font-size: .68rem;
          color: #7874A0;
          white-space: nowrap;
        }

        /* ── Separator ─────────────────────────────────── */
        .sb-sep {
          height: 1px;
          background: rgba(255,255,255,.07);
          margin: .4rem .75rem;
        }

        /* ── Nav wrapper ───────────────────────────────── */
        .sb-nav { display: flex; flex-direction: column; padding: 0 .45rem; }

        /* ── Section title ─────────────────────────────── */
        .sb-title {
          font-size: .6rem;
          font-weight: 700;
          color: #504C6A;
          letter-spacing: 2px;
          text-transform: uppercase;
          padding: .55rem .6rem .2rem;
        }

        /* ── Link ──────────────────────────────────────── */
        .sb-link {
          display: flex;
          align-items: center;
          gap: .65rem;
          padding: .52rem .7rem;
          border-radius: 9px;
          text-decoration: none;
          font-family: 'Cairo', sans-serif;
          font-size: .83rem;
          color: #7874A0;
          transition: background .15s, color .15s;
          white-space: nowrap;
          overflow: hidden;
        }
        .sb-link:hover {
          background: rgba(255,255,255,.05);
          color: #EDEAF5;
        }
        .sb-link.on {
          background: rgba(200,16,46,.12);
          color: #E8203A;
          font-weight: 700;
        }

        .sb-ico {
          font-size: 1rem;
          min-width: 18px;
          text-align: center;
          flex-shrink: 0;
        }
        .sb-lbl { flex: 1; overflow: hidden; text-overflow: ellipsis; }

        /* ── Badge (إشعارات) ────────────────────────────── */
        .sb-badge {
          margin-right: auto;
          background: #C8102E;
          border-radius: 50px;
          padding: .08rem .45rem;
          font-size: .65rem;
          color: #fff;
          font-weight: 700;
          flex-shrink: 0;
        }

        /* ── Responsive ────────────────────────────────── */
        @media (max-width: 768px) {
          .sidebar {
            /* على موبايل: ينزلق من الجانب */
            transform: translateX(110%);
            transition: transform .28s ease;
            box-shadow: -6px 0 28px rgba(0,0,0,.5);
            width: 240px;
          }
          .sidebar.mobile-open {
            transform: translateX(0);
          }
        }

        @media (min-width: 769px) {
          .sidebar { transition: none; }
        }
      `}</style>
    </>
  );
}