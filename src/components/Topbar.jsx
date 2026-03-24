import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, ROLE_LABELS, ROLE_ICONS } from '../context/AuthContext';

export default function Topbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const is = (path) => pathname === path ? 'tb-btn on' : 'tb-btn';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="topbar">
      {/* Logo */}
      <Link to="/" className="tb-logo">
        DamPlus <sub>نظام التبرع بالدم</sub>
      </Link>

      {/* Nav Links */}
      <nav className="tb-nav">
        {!user && (
          <>
            <Link to="/"          className={is('/')}>الرئيسية</Link>
            <Link to="/campaigns" className={is('/campaigns')}>الحملات</Link>
            <Link to="/blog"      className={is('/blog')}>المدونة</Link>
          </>
        )}

        {user && (
          <>
            <Link to="/campaigns" className={is('/campaigns')}>الحملات</Link>
            <Link to="/blog"      className={is('/blog')}>المدونة</Link>

            {user.role === 'Donor' && (
              <Link to="/donor" className={pathname.startsWith('/donor') ? 'tb-btn on' : 'tb-btn'}>
                لوحتي
              </Link>
            )}
            {user.role === 'Receiver' && (
              <Link to="/receiver" className={pathname.startsWith('/receiver') ? 'tb-btn on' : 'tb-btn'}>
                لوحتي
              </Link>
            )}
            {user.role === 'Admin' && (
              <Link to="/admin" className={pathname.startsWith('/admin') ? 'tb-btn on' : 'tb-btn'}>
                الأدمن
              </Link>
            )}
          </>
        )}
      </nav>

      {/* Right side */}
      <div className="tb-right">
        {!user ? (
          <>
            <Link to="/login"    className="btn-g">تسجيل الدخول</Link>
            <Link to="/register" className="btn-p">انضم الآن</Link>
          </>
        ) : (
          <>
            <Link to="/profile" className="tb-user">
              <div className="tb-avatar">
                {user.profilePicture
                  ? <img src={user.profilePicture} alt="" />
                  : ROLE_ICONS[user.role]
                }
              </div>
              <div>
                <div className="tb-uname">{user.fullName}</div>
                <div className="tb-role">{ROLE_LABELS[user.role]}</div>
              </div>
            </Link>
            <button className="btn-g" onClick={handleLogout}>خروج</button>
          </>
        )}
      </div>
    </header>
  );
}
