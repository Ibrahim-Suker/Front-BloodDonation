// src/pages/admin/_shared.jsx
// ─── مشترك بين كل صفحات الـ Admin ────────────────────────────

export {
  DASH_CSS, StatCard, PageHead, Card,
  Table, Badge, Spinner, Empty, BarChart,
  useAuthFetch,
} from '../donor/_shared';

// ── API endpoints — بالضبط زي ما في الـ Scalar ───────────────
export const A = {
  // Dashboard
  dashboard:              '/api/AdminDashboard',

  // Users
  users:                  '/api/AdminUsers',
  disableUser:   (id) => `/api/AdminUsers/${id}/disable`,
  enableUser:    (id) => `/api/AdminUsers/${id}/enable`,
  changeRole:             '/api/AdminUsers/change-role',
  deleteUser:    (id) => `/api/AdminUsers/${id}`,

  // Donations
  donations:              '/api/AdminDonations',
  approveDon:    (id) => `/api/AdminDonations/${id}/approve`,
  rejectDon:     (id) => `/api/AdminDonations/${id}/reject`,

  // Blood Requests
  requests:               '/api/AdminBloodRequests',
  updateReqStatus:(id) => `/api/AdminBloodRequests/${id}/status`,
  deleteReq:     (id) => `/api/AdminBloodRequests/${id}`,

  // Campaigns
  // GET  → /api/Campaigns      (مفيش GET على AdminCampaigns في الـ Scalar)
  // POST → /api/AdminCampaigns
  campaignsList:          '/api/Campaigns',
  campaigns:              '/api/AdminCampaigns',
  updateCamp:    (id) => `/api/AdminCampaigns/${id}`,
  deleteCamp:    (id) => `/api/AdminCampaigns/${id}`,
  toggleCamp:    (id) => `/api/AdminCampaigns/${id}/toggle`,

  // Blog
  blog:                   '/api/AdminBlog/api/admin/blog',
  updateBlog:    (id) => `/api/AdminBlog/api/admin/blog/${id}`,
  deleteBlog:    (id) => `/api/AdminBlog/api/admin/blog/${id}`,
  deleteComment: (id) => `/api/AdminBlog/api/admin/comments/${id}`,

  // Notifications
  notifGlobal:            '/api/AdminNotification/global',
  notifUser:              '/api/AdminNotification/user',
  notifBloodType:         '/api/AdminNotification/bloodtype',
};

// ── Enums ─────────────────────────────────────────────────────
export const ROLE_ENUM   = { Admin:0, Donor:1, Receiver:2 };
export const ROLE_LABEL  = { 0:'أدمن', 1:'متبرع', 2:'محتاج دم' };
export const ROLE_CLS    = { 0:'b-p', 1:'b-b', 2:'b-y' };

export const BLOOD_LABEL = { 0:'A+',1:'A-',2:'B+',3:'B-',4:'AB+',5:'AB-',6:'O+',7:'O-' };
export const BLOOD_ENUM  = { 'A+':0,'A-':1,'B+':2,'B-':3,'AB+':4,'AB-':5,'O+':6,'O-':7 };
export const BLOOD_ARR   = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

export const REQ_STATUS  = {
  0:{ label:'معلّق',  cls:'b-y' },
  1:{ label:'معتمد',  cls:'b-g' },
  2:{ label:'مرفوض', cls:'b-r' },
  3:{ label:'مكتمل', cls:'b-b' },
};

export const DON_STATUS  = {
  0:{ label:'معلّق',  cls:'b-y' },
  1:{ label:'مقبول',  cls:'b-g' },
  2:{ label:'مرفوض', cls:'b-r' },
};

export const DON_TYPE    = { 0:'دم كامل', 1:'بلازما' };

export const ok = (msg='هل أنت متأكد؟') => window.confirm(msg);