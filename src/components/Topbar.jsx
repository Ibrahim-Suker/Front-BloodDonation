// src/components/Topbar.jsx
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, ROLE_LABELS, ROLE_ICONS } from '../context/AuthContext';

const NO_SIDEBAR = ['/', '/login', '/register', '/campaigns', '/blog'];

export default function Topbar({ onToggleSidebar, sidebarOpen }) {
  const { user, logout } = useAuth();
  const { pathname }     = useLocation();
  const navigate         = useNavigate();

  const is = (p) => pathname === p;
  const sw = (p) => pathname.startsWith(p);

  const handleLogout = () => { logout(); navigate('/'); };

  const showHamburger =
    !!user &&
    !NO_SIDEBAR.includes(pathname) &&
    !pathname.startsWith('/blog/');

  return (
    <>
      <header className="topbar" dir="rtl">

        {/* ── يمين: hamburger + logo ── */}
        <div className="tb-side tb-side-right">
          {showHamburger && (
            <button
              className={`tb-hamburger${sidebarOpen ? ' open' : ''}`}
              onClick={onToggleSidebar}
              aria-label="القائمة"
            >
              <span /><span /><span />
            </button>
          )}
          <Link to="/" className="tb-logo">
            <span className="tb-logo-name">DamPlus</span>
            <span className="tb-logo-sub">نظام التبرع بالدم</span>
          </Link>
        </div>

        {/* ── وسط: nav ── */}
        <nav className="tb-nav">
          {!user && <>
            <Link to="/"          className={`tb-btn${is('/')          ? ' on' : ''}`}>الرئيسية</Link>
            <Link to="/campaigns" className={`tb-btn${is('/campaigns') ? ' on' : ''}`}>الحملات</Link>
            <Link to="/blog"      className={`tb-btn${is('/blog')      ? ' on' : ''}`}>المدونة</Link>
          </>}
          {user && <>
            <Link to="/campaigns" className={`tb-btn${is('/campaigns') ? ' on' : ''}`}>الحملات</Link>
            <Link to="/blog"      className={`tb-btn${is('/blog')      ? ' on' : ''}`}>المدونة</Link>
            {user.role === 'Donor'    && <Link to="/donor"    className={`tb-btn${sw('/donor')    ? ' on' : ''}`}>لوحتي</Link>}
            {user.role === 'Receiver' && <Link to="/receiver" className={`tb-btn${sw('/receiver') ? ' on' : ''}`}>لوحتي</Link>}
            {user.role === 'Admin'    && <Link to="/admin"    className={`tb-btn${sw('/admin')    ? ' on' : ''}`}>الأدمن</Link>}
          </>}
        </nav>

        {/* ── يسار: auth/user ── */}
        <div className="tb-side tb-side-left">
          {!user ? <>
            <Link to="/login"    className="tb-ghost">تسجيل الدخول</Link>
            <Link to="/register" className="tb-red">انضم الآن</Link>
          </> : <>
            <Link to="/profile" className="tb-user">
              <div className="tb-avatar">
                {user.profilePicture
                  ? <img src={user.profilePicture} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:'50%' }} />
                  : ROLE_ICONS[user.role]
                }
              </div>
              <div className="tb-user-txt">
                <span className="tb-uname">{user.fullName}</span>
                <span className="tb-role">{ROLE_LABELS[user.role]}</span>
              </div>
            </Link>
            <button className="tb-ghost" onClick={handleLogout}>خروج</button>
          </>}
        </div>

      </header>

      <style>{`
        /* ══════════════════════════════════
           TOPBAR
        ══════════════════════════════════ */
        .topbar {
          position: fixed; top: 0; left: 0; right: 0; z-index: 200;
          height: 56px;
          display: flex; align-items: center;
          background: rgba(8,8,16,.95);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,.07);
        }

        /* الـ trick: الجانبين flex:1 → الـ nav يبقى في المنتصف دايماً */
        .tb-side { flex: 1; display: flex; align-items: center; gap: .45rem; }
        .tb-side-right { justify-content: flex-start; padding-right: 1rem; }
        .tb-side-left  { justify-content: flex-end;   padding-left:  1rem; }

        /* ── Logo ── */
        .tb-logo {
          display: flex; flex-direction: column; line-height: 1;
          text-decoration: none; gap: .05rem;
        }
        .tb-logo-name {
          font-weight: 900; font-size: 1rem;
          color: #E8203A; white-space: nowrap;
        }
        .tb-logo-sub {
          font-size: .52rem; color: #504C6A;
          font-weight: 400; white-space: nowrap;
        }

        /* ── Hamburger ── */
        .tb-hamburger {
          display: flex; flex-direction: column; justify-content: center;
          gap: 5px; width: 32px; height: 32px; flex-shrink: 0;
          background: none; border: 1px solid rgba(255,255,255,.1);
          border-radius: 7px; cursor: pointer; padding: 6px 7px;
          transition: border-color .2s;
        }
        .tb-hamburger:hover { border-color: rgba(255,255,255,.22); }
        .tb-hamburger span {
          display: block; height: 1.5px; border-radius: 2px;
          background: #7874A0;
          transition: transform .25s, opacity .25s, background .2s;
        }
        .tb-hamburger.open span           { background: #E8203A; }
        .tb-hamburger.open span:nth-child(1) { transform: translateY(6.5px) rotate(45deg); }
        .tb-hamburger.open span:nth-child(2) { opacity: 0; }
        .tb-hamburger.open span:nth-child(3) { transform: translateY(-6.5px) rotate(-45deg); }

        /* ── Nav ── */
        .tb-nav { display: flex; align-items: center; gap: .1rem; flex-shrink: 0; }
        .tb-btn {
          padding: .38rem .85rem; border-radius: 8px;
          font-family: 'Cairo', sans-serif; font-size: .82rem;
          color: #7874A0; text-decoration: none; white-space: nowrap;
          transition: color .15s, background .15s;
        }
        .tb-btn:hover { color: #EDEAF5; background: rgba(255,255,255,.06); }
        .tb-btn.on    { color: #E8203A; background: rgba(200,16,46,.1);    }

        /* ── Buttons ── */
        .tb-ghost {
          padding: .35rem .85rem; border-radius: 8px;
          border: 1px solid rgba(255,255,255,.1); background: none;
          font-family: 'Cairo', sans-serif; font-size: .8rem;
          color: #EDEAF5; text-decoration: none; cursor: pointer;
          white-space: nowrap; transition: .2s;
        }
        .tb-ghost:hover { border-color: #C8102E; color: #E8203A; }

        .tb-red {
          padding: .35rem .9rem; border-radius: 8px; border: none;
          background: linear-gradient(135deg, #C8102E, #8B000F);
          font-family: 'Cairo', sans-serif; font-size: .8rem;
          color: #fff; text-decoration: none; cursor: pointer;
          white-space: nowrap; box-shadow: 0 0 14px rgba(200,16,46,.3);
          transition: .2s;
        }
        .tb-red:hover { transform: translateY(-1px); box-shadow: 0 4px 18px rgba(200,16,46,.5); }

        /* ── User pill ── */
        .tb-user {
          display: flex; align-items: center; gap: .48rem;
          background: rgba(255,255,255,.05);
          border: 1px solid rgba(255,255,255,.09);
          border-radius: 50px;
          padding: .22rem .75rem .22rem .28rem;
          text-decoration: none; transition: .15s;
          max-width: 180px; overflow: hidden;
        }
        .tb-user:hover { border-color: rgba(200,16,46,.3); }
        .tb-avatar {
          width: 26px; height: 26px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg, #C8102E, #8B000F);
          display: flex; align-items: center; justify-content: center;
          font-size: .82rem; overflow: hidden;
        }
        .tb-user-txt { display: flex; flex-direction: column; overflow: hidden; }
        .tb-uname {
          font-size: .74rem; font-weight: 700; color: #EDEAF5;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          line-height: 1.3;
        }
        .tb-role { font-size: .6rem; color: #7874A0; line-height: 1.3; }

        /* ── Responsive ── */
        @media (max-width: 640px) {
          .tb-nav         { display: none; }
          .tb-logo-sub    { display: none; }
          .tb-user-txt    { display: none; }
          .tb-user        { padding: .22rem .28rem; }
          .tb-side-right  { padding-right: .7rem; }
          .tb-side-left   { padding-left:  .7rem; }
        }
        @media (max-width: 360px) {
          .tb-ghost { display: none; }
        }
      `}</style>
    </>
  );
} 