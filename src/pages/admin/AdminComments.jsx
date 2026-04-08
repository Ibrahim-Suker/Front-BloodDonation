// src/pages/admin/AdminComments.jsx
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';

const API = import.meta.env.VITE_API_URL ?? 'https://localhost:7085';

export default function AdminComments() {
  const { user, logout } = useAuth();

  const [posts,   setPosts]   = useState([]);   // كل المقالات + تعليقاتها
  const [loading, setLoading] = useState(true);
  const [toast,   setToast]   = useState('');
  const [busy,    setBusy]    = useState(null);
  const [search,  setSearch]  = useState('');

  const af = async (endpoint, options = {}) => {
    const res = await fetch(`${API}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${user?.token}`,
        ...options.headers,
      },
    });
    if (res.status === 401) { logout(); return null; }
    return res;
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2200); };

  // ── جيب كل المقالات مع تعليقاتها من GET /api/blog ──────────
  useEffect(() => {
    af('/api/blog')
      .then(r => r?.ok ? r.json() : [])
      .then(d => setPosts(d ?? []))
      .finally(() => setLoading(false));
  }, []);

  // ── DELETE /api/AdminBlog/api/admin/comments/{id} ──────────
  const delComment = async (postId, commentId) => {
    if (!confirm('هل تريد حذف هذا التعليق؟')) return;
    setBusy(commentId);
    const res = await af(`/api/AdminBlog/api/admin/comments/${commentId}`, { method: 'DELETE' });
    if (res?.ok || res?.status === 204) {
      setPosts(prev => prev.map(p =>
        p.id === postId
          ? { ...p, comments: (p.comments ?? []).filter(c => c.id !== commentId) }
          : p
      ));
      showToast('🗑️ تم حذف التعليق');
    } else {
      showToast('⚠️ فشل الحذف');
    }
    setBusy(null);
  };

  // ── flatten كل التعليقات في array واحد ─────────────────────
  const allComments = posts.flatMap(p =>
    (p.comments ?? []).map(c => ({ ...c, postTitle: p.title, postId: p.id }))
  );

  const filtered = search.trim()
    ? allComments.filter(c =>
        c.content?.toLowerCase().includes(search.toLowerCase()) ||
        c.userName?.toLowerCase().includes(search.toLowerCase()) ||
        c.postTitle?.toLowerCase().includes(search.toLowerCase())
      )
    : allComments;

  const totalComments = allComments.length;
  const totalPosts    = posts.length;

  if (loading) return <div className="pg" style={{ display:'flex', justifyContent:'center', padding:'3rem' }}><div className="spinner" /></div>;

  return (
    <div className="pg">
      {toast && <div className="toast">{toast}</div>}

      <div className="pg-head">
        <h1>💬 إدارة التعليقات</h1>
        <p>عرض وحذف تعليقات المدونة</p>
      </div>

      {/* stats */}
      <div style={{ display:'flex', gap:'1rem', marginBottom:'1.2rem', flexWrap:'wrap' }}>
        {[
          { val: totalPosts,    lbl: 'مقالة' },
          { val: totalComments, lbl: 'تعليق' },
        ].map((s, i) => (
          <div key={i} style={{ background:'var(--sur)', border:'1px solid var(--bor2)', borderRadius:12, padding:'1rem 1.4rem', textAlign:'center', minWidth:110 }}>
            <div style={{ fontSize:'1.8rem', fontWeight:900, color:'var(--rg)', lineHeight:1 }}>{s.val}</div>
            <div style={{ fontSize:'.72rem', color:'var(--muted)', marginTop:'.25rem' }}>{s.lbl}</div>
          </div>
        ))}
      </div>

      {/* search */}
      <div style={{ marginBottom:'1rem' }}>
        <input
          className="fi"
          placeholder="🔍 بحث في التعليقات أو المقالات..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ maxWidth:340 }}
        />
      </div>

      <div className="tcard">
        {filtered.length === 0
          ? <div className="empty"><div className="empty-ico">💬</div>
              {search ? 'لا توجد نتائج مطابقة' : 'لا توجد تعليقات بعد'}
            </div>
          : (
            <table>
              <thead>
                <tr>
                  <th>المستخدم</th>
                  <th>التعليق</th>
                  <th>المقالة</th>
                  <th>التاريخ</th>
                  <th>إجراء</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontWeight:700, fontSize:'.83rem', whiteSpace:'nowrap' }}>
                      {c.userName ?? c.user?.fullName ?? '—'}
                    </td>
                    <td style={{ fontSize:'.82rem', maxWidth:280 }}>
                      <div style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {c.content}
                      </div>
                    </td>
                    <td style={{ fontSize:'.75rem', color:'var(--muted)', maxWidth:180 }}>
                      <div style={{ overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                        {c.postTitle}
                      </div>
                    </td>
                    <td style={{ fontSize:'.73rem', color:'var(--muted)', whiteSpace:'nowrap' }}>
                      {c.createdAt ? new Date(c.createdAt).toLocaleDateString('ar-EG', { day:'numeric', month:'short', year:'numeric' }) : '—'}
                    </td>
                    <td>
                      <button
                        className="ab rd"
                        disabled={busy === c.id}
                        onClick={() => delComment(c.postId, c.id)}
                      >
                        {busy === c.id ? '...' : 'حذف'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        }
      </div>

      <p style={{ fontSize:'.68rem', color:'var(--muted)', marginTop:'.8rem', fontFamily:'monospace', textAlign:'center' }}>
        DELETE /api/AdminBlog/api/admin/comments/{'{id}'}
      </p>
    </div>
  );
}