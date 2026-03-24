import { useEffect, useState } from 'react';
import api from '../../services/api';

export default function AdminComments() {
  const [posts,   setPosts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast,   setToast]   = useState('');

  useEffect(() => {
    api.get('/api/blog').then(r => setPosts(r.data)).finally(() => setLoading(false));
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2200); };

  const del = async (commentId, postId) => {
    await api.delete(`/api/AdminBlog/api/admin/comments/${commentId}`).catch(() => {});
    setPosts(p => p.map(post =>
      post.id === postId
        ? { ...post, comments: post.comments.filter(c => c.id !== commentId) }
        : post
    ));
    showToast('🗑️ تم حذف التعليق');
  };

  // flatten all comments
  const allComments = posts.flatMap(post =>
    (post.comments ?? []).map(c => ({ ...c, postTitle: post.title, postId: post.id }))
  );

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="pg">
      {toast && <div className="toast">{toast}</div>}

      <div className="pg-head">
        <h1>💬 إدارة التعليقات</h1>
        <p>مراجعة وحذف التعليقات على المدونة</p>
      </div>

      <div className="tcard">
        <div className="tcard-hd">
          <span className="ttitle">كل التعليقات ({allComments.length})</span>
        </div>
        {allComments.length === 0
          ? <div className="empty"><div className="empty-ico">💬</div>لا توجد تعليقات بعد</div>
          : (
            <table>
              <thead>
                <tr><th>#</th><th>المقالة</th><th>المستخدم</th><th>التعليق</th><th>التاريخ</th><th>إجراء</th></tr>
              </thead>
              <tbody>
                {allComments.map((c, i) => (
                  <tr key={c.id}>
                    <td style={{ color: 'var(--muted)' }}>{i + 1}</td>
                    <td style={{ fontSize: '.78rem', color: 'var(--muted)', maxWidth: 140 }}>{c.postTitle}</td>
                    <td style={{ fontWeight: 600, fontSize: '.82rem' }}>{c.userName}</td>
                    <td style={{ fontSize: '.82rem', maxWidth: 250 }}>{c.content}</td>
                    <td style={{ color: 'var(--muted)', fontSize: '.72rem' }}>{new Date(c.createdAt).toLocaleDateString('ar-EG')}</td>
                    <td><button className="ab rd" onClick={() => del(c.id, c.postId)}>حذف</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        }
      </div>
    </div>
  );
}
