import { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Topbar  from './components/Topbar';
import Sidebar from './components/Sidebar';

// ─── Pages ───────────────────────────────────────────────────
import Home              from './pages/Home';
import Login             from './pages/Login';
import Register          from './pages/Register';
import ForgotPassword    from './pages/ForgotPassword';
import ResetPassword     from './pages/ResetPassword';
import Campaigns         from './pages/Campaigns';
import Blog              from './pages/Blog';
import BlogPost          from './pages/BlogPost';
import Profile           from './pages/Profile';
import BloodDonationInfo from './pages/BloodDonationInfo';
import PlasmaInfo        from './pages/PlasmaInfo';
import BloodTypesGuide   from './pages/BloodTypesGuide';
import Games             from './pages/Games';

import DonorDash        from './pages/donor/DonorDash';
import DonorDonate      from './pages/donor/DonorDonate';
import DonorHistory     from './pages/donor/DonorHistory';
import DonorNotifs      from './pages/donor/DonorNotifs';

import ReceiverDash     from './pages/receiver/ReceiverDash';
import ReceiverRequest  from './pages/receiver/ReceiverRequest';
import ReceiverRequests from './pages/receiver/ReceiverRequests';
import ReceiverNotifs   from './pages/receiver/ReceiverNotifs';

import AdminDash        from './pages/admin/AdminDash';
import AdminUsers       from './pages/admin/AdminUsers';
import AdminDonations   from './pages/admin/AdminDonations';
import AdminRequests    from './pages/admin/AdminRequests';
import AdminCampaigns   from './pages/admin/AdminCampaigns';
import AdminBlog        from './pages/admin/AdminBlog';
import AdminComments    from './pages/admin/AdminComments';
import AdminNotifGlobal from './pages/admin/AdminNotifGlobal';
import AdminNotifUser   from './pages/admin/AdminNotifUser';
import AdminNotifBlood  from './pages/admin/AdminNotifBlood';

// ─── الصفحات اللي مفيهاش sidebar ─────────────────────────────
const NO_SIDEBAR = ['/', '/login', '/register', '/campaigns', '/blog'];

// ─── PrivateRoute ─────────────────────────────────────────────
function PrivateRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

// ─── Layout ───────────────────────────────────────────────────
function Layout() {
  const { user }     = useAuth();
  const { pathname } = useLocation();

  // هل الصفحة دي فيها sidebar؟
  const hasSidebar =
    !!user &&
    !NO_SIDEBAR.includes(pathname) &&
    !pathname.startsWith('/blog/');

  // desktop: مفتوح افتراضياً — موبايل: مغلق
  const [open, setOpen] = useState(() => window.innerWidth >= 769);

  const toggle = useCallback(() => setOpen(o => !o), []);
  const close  = useCallback(() => setOpen(false), []);

  // موبايل: أغلق لما تتنقل
  useEffect(() => {
    if (window.innerWidth < 769) close();
  }, [pathname]);

  // موبايل: أغلق لما تضغط برة الـ sidebar
  useEffect(() => {
    if (!open || !hasSidebar || window.innerWidth >= 769) return;
    const fn = (e) => {
      const sb  = document.querySelector('.sidebar');
      const btn = document.querySelector('.tb-hamburger');
      if (sb && !sb.contains(e.target) && btn && !btn.contains(e.target)) close();
    };
    document.addEventListener('mousedown', fn);
    return () => document.removeEventListener('mousedown', fn);
  }, [open, hasSidebar]);

  // عرض الـ sidebar للـ desktop فقط (موبايل بيطلع فوق المحتوى)
  const isMobile  = window.innerWidth < 769;
  const sidebarW  = hasSidebar && !isMobile ? 220 : 0;

  return (
    <div id="app" dir="rtl" style={{ minHeight:'100vh', background:'#080810' }}>

      {/* ── Topbar ── */}
      <Topbar
        onToggleSidebar={toggle}
        sidebarOpen={open}
      />

      {/* ── Overlay — موبايل فقط لما الـ sidebar مفتوح ── */}
      {hasSidebar && open && isMobile && (
        <div
          onClick={close}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,.6)',
            zIndex: 99,
            backdropFilter: 'blur(2px)',
          }}
        />
      )}

      {/* ── Sidebar ── */}
      {hasSidebar && (
        <div
          className={open ? 'mobile-open' : ''}
          style={{ display: 'contents' }}
        >
          <Sidebar notifCount={0} sidebarOpen={open} />
        </div>
      )}

      {/* ── Main content ── */}
      <main style={{
        paddingTop:  56,
        marginRight: sidebarW,
        minHeight:   '100vh',
        width:       `calc(100% - ${sidebarW}px)`,
        boxSizing:   'border-box',
        transition:  'margin-right .25s ease, width .25s ease',
      }}>
        <Routes>

          {/* ── Public ── */}
          <Route path="/"                 element={<Home />} />
          <Route path="/login"            element={<Login />} />
          <Route path="/register"         element={<Register />} />
          <Route path="/forgot-password"  element={<ForgotPassword />} />
          <Route path="/reset-password"   element={<ResetPassword />} />
          <Route path="/campaigns"        element={<Campaigns />} />
          <Route path="/blog"             element={<Blog />} />
          <Route path="/blog/:id"         element={<BlogPost />} />
          <Route path="/info/blood"       element={<BloodDonationInfo />} />
          <Route path="/info/plasma"      element={<PlasmaInfo />} />
          <Route path="/info/blood-types" element={<BloodTypesGuide />} />
          <Route path="/games"            element={<Games />} />

          {/* ── All roles ── */}
          <Route path="/profile" element={
            <PrivateRoute><Profile /></PrivateRoute>
          } />

          {/* ── Donor ── */}
          <Route path="/donor"         element={<PrivateRoute roles={['Donor']}><DonorDash /></PrivateRoute>} />
          <Route path="/donor/donate"  element={<PrivateRoute roles={['Donor']}><DonorDonate /></PrivateRoute>} />
          <Route path="/donor/history" element={<PrivateRoute roles={['Donor']}><DonorHistory /></PrivateRoute>} />
          <Route path="/donor/notifs"  element={<PrivateRoute roles={['Donor']}><DonorNotifs /></PrivateRoute>} />

          {/* ── Receiver ── */}
          <Route path="/receiver"          element={<PrivateRoute roles={['Receiver']}><ReceiverDash /></PrivateRoute>} />
          <Route path="/receiver/request"  element={<PrivateRoute roles={['Receiver']}><ReceiverRequest /></PrivateRoute>} />
          <Route path="/receiver/requests" element={<PrivateRoute roles={['Receiver']}><ReceiverRequests /></PrivateRoute>} />
          <Route path="/receiver/notifs"   element={<PrivateRoute roles={['Receiver']}><ReceiverNotifs /></PrivateRoute>} />

          {/* ── Admin ── */}
          <Route path="/admin"               element={<PrivateRoute roles={['Admin']}><AdminDash /></PrivateRoute>} />
          <Route path="/admin/users"         element={<PrivateRoute roles={['Admin']}><AdminUsers /></PrivateRoute>} />
          <Route path="/admin/donations"     element={<PrivateRoute roles={['Admin']}><AdminDonations /></PrivateRoute>} />
          <Route path="/admin/requests"      element={<PrivateRoute roles={['Admin']}><AdminRequests /></PrivateRoute>} />
          <Route path="/admin/campaigns"     element={<PrivateRoute roles={['Admin']}><AdminCampaigns /></PrivateRoute>} />
          <Route path="/admin/blog"          element={<PrivateRoute roles={['Admin']}><AdminBlog /></PrivateRoute>} />
          <Route path="/admin/comments"      element={<PrivateRoute roles={['Admin']}><AdminComments /></PrivateRoute>} />
          <Route path="/admin/notifs/global" element={<PrivateRoute roles={['Admin']}><AdminNotifGlobal /></PrivateRoute>} />
          <Route path="/admin/notifs/user"   element={<PrivateRoute roles={['Admin']}><AdminNotifUser /></PrivateRoute>} />
          <Route path="/admin/notifs/blood"  element={<PrivateRoute roles={['Admin']}><AdminNotifBlood /></PrivateRoute>} />

          {/* ── 404 ── */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </main>

    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </AuthProvider>
  );
}