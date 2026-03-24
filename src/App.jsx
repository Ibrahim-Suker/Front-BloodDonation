import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Topbar from './components/Topbar';
import Sidebar from './components/Sidebar';

// ─── Pages (هنعملهم واحدة واحدة) ───────────────
import Home           from './pages/Home';
import Login          from './pages/Login';
import Register       from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword  from './pages/ResetPassword';
import Campaigns      from './pages/Campaigns';
import Blog           from './pages/Blog';
import BlogPost       from './pages/BlogPost';
import Profile        from './pages/Profile';
import BloodDonationInfo from './pages/BloodDonationInfo';
import PlasmaInfo        from './pages/PlasmaInfo';
import BloodTypesGuide   from './pages/BloodTypesGuide';
import Games             from './pages/Games';

import DonorDash      from './pages/donor/DonorDash';
import DonorDonate    from './pages/donor/DonorDonate';
import DonorHistory   from './pages/donor/DonorHistory';
import DonorNotifs    from './pages/donor/DonorNotifs';

import ReceiverDash     from './pages/receiver/ReceiverDash';
import ReceiverRequest  from './pages/receiver/ReceiverRequest';
import ReceiverRequests from './pages/receiver/ReceiverRequests';
import ReceiverNotifs   from './pages/receiver/ReceiverNotifs';

import AdminDash     from './pages/admin/AdminDash';
import AdminUsers    from './pages/admin/AdminUsers';
import AdminDonations from './pages/admin/AdminDonations';
import AdminRequests from './pages/admin/AdminRequests';
import AdminCampaigns from './pages/admin/AdminCampaigns';
import AdminBlog     from './pages/admin/AdminBlog';
import AdminComments from './pages/admin/AdminComments';
import AdminNotifGlobal from './pages/admin/AdminNotifGlobal';
import AdminNotifUser   from './pages/admin/AdminNotifUser';
import AdminNotifBlood  from './pages/admin/AdminNotifBlood';

// ─── Route Guards ────────────────────────────────
function PrivateRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

// ─── Layout ──────────────────────────────────────
function Layout() {
  const { user } = useAuth();
  const { pathname } = useLocation();

  const noSidebar = ['/', '/login', '/register', '/campaigns', '/blog'];
  const isBlogPost = pathname.startsWith('/blog/');
  const hasSidebar = user && !noSidebar.includes(pathname) && !isBlogPost;

  return (
    <div id="app">
      <Topbar />
      <Sidebar />
      <main className={`content ${!hasSidebar ? 'full' : ''}`}>
        <Routes>
          {/* Public */}
          <Route path="/"          element={<Home />} />
          <Route path="/login"     element={<Login />} />
          <Route path="/register"  element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password"  element={<ResetPassword />} />
          <Route path="/campaigns" element={<Campaigns />} />
          <Route path="/blog"      element={<Blog />} />
          <Route path="/blog/:id"  element={<BlogPost />} />
          <Route path="/info/blood"       element={<BloodDonationInfo />} />
<Route path="/info/plasma"      element={<PlasmaInfo />} />
<Route path="/info/blood-types" element={<BloodTypesGuide />} />
<Route path="/games"            element={<Games />} />

          {/* All roles */}
          <Route path="/profile" element={
            <PrivateRoute><Profile /></PrivateRoute>
          } />

          {/* Donor */}
          <Route path="/donor" element={
            <PrivateRoute roles={['Donor']}><DonorDash /></PrivateRoute>
          } />
          <Route path="/donor/donate" element={
            <PrivateRoute roles={['Donor']}><DonorDonate /></PrivateRoute>
          } />
          <Route path="/donor/history" element={
            <PrivateRoute roles={['Donor']}><DonorHistory /></PrivateRoute>
          } />
          <Route path="/donor/notifs" element={
            <PrivateRoute roles={['Donor']}><DonorNotifs /></PrivateRoute>
          } />

          {/* Receiver */}
          <Route path="/receiver" element={
            <PrivateRoute roles={['Receiver']}><ReceiverDash /></PrivateRoute>
          } />
          <Route path="/receiver/request" element={
            <PrivateRoute roles={['Receiver']}><ReceiverRequest /></PrivateRoute>
          } />
          <Route path="/receiver/requests" element={
            <PrivateRoute roles={['Receiver']}><ReceiverRequests /></PrivateRoute>
          } />
          <Route path="/receiver/notifs" element={
            <PrivateRoute roles={['Receiver']}><ReceiverNotifs /></PrivateRoute>
          } />

          {/* Admin */}
          <Route path="/admin" element={
            <PrivateRoute roles={['Admin']}><AdminDash /></PrivateRoute>
          } />
          <Route path="/admin/users" element={
            <PrivateRoute roles={['Admin']}><AdminUsers /></PrivateRoute>
          } />
          <Route path="/admin/donations" element={
            <PrivateRoute roles={['Admin']}><AdminDonations /></PrivateRoute>
          } />
          <Route path="/admin/requests" element={
            <PrivateRoute roles={['Admin']}><AdminRequests /></PrivateRoute>
          } />
          <Route path="/admin/campaigns" element={
            <PrivateRoute roles={['Admin']}><AdminCampaigns /></PrivateRoute>
          } />
          <Route path="/admin/blog" element={
            <PrivateRoute roles={['Admin']}><AdminBlog /></PrivateRoute>
          } />
          <Route path="/admin/comments" element={
            <PrivateRoute roles={['Admin']}><AdminComments /></PrivateRoute>
          } />
          <Route path="/admin/notifs/global" element={
            <PrivateRoute roles={['Admin']}><AdminNotifGlobal /></PrivateRoute>
          } />
          <Route path="/admin/notifs/user" element={
            <PrivateRoute roles={['Admin']}><AdminNotifUser /></PrivateRoute>
          } />
          <Route path="/admin/notifs/blood" element={
            <PrivateRoute roles={['Admin']}><AdminNotifBlood /></PrivateRoute>
          } />

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

// ─── App ─────────────────────────────────────────
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </AuthProvider>
  );
}
