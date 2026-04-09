// import axios from 'axios';

// const api = axios.create({
//   baseURL: 'https://localhost:7085', // ← غيّر الـ PORT بتاع مشروعك
// });

// // بيبعت الـ Token تلقائياً مع كل request
// api.interceptors.request.use((config) => {
//   const token = localStorage.getItem('token');
//   if (token) {
//     config.headers.Authorization = `Bearer ${token}`;
//   }
//   return config;
// });

// // لو الـ token انتهى → روّح على Login
// // api.interceptors.response.use(
// //   (res) => res,
// //   (err) => {
// //     if (err.response?.status === 401) {
// //       localStorage.removeItem('token');
// //       localStorage.removeItem('user');
// //       window.location.href = '/login';
// //     }
// //     return Promise.reject(err);
// //   }
// // );

// api.interceptors.response.use(
//   (res) => res,
//   (err) => {
//     const url = err.config?.url ?? '';
//     const isAuthEndpoint = url.includes('/api/auth/');

//     if (err.response?.status === 401 && !isAuthEndpoint) {
//       localStorage.removeItem('token');
//       localStorage.removeItem('user');
//       window.location.href = '/login';
//     }
//     return Promise.reject(err);
//   }
// );

// export default api;



// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'https://localhost:7085',
  headers: { 'Content-Type': 'application/json' },
});

// ── Request interceptor — يضيف الـ token تلقائياً ────────────
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;

  // لو الـ body فورم داتا → امسح الـ Content-Type عشان
  // المتصفح يحطه مع الـ boundary تلقائياً
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }

  return config;
});

// ── Response interceptor — لو 401 → logout وروح للـ login ────
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;