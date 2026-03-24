import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function BlogPost() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const [toast, setToast]     = useState('');

  useEffect(() => {
    api.get(`/api/blog/${id}`)
      .then(r => setPost(r.data))
      .catch(() => navigate('/blog'))
      .finally(() => setLoading(false));
  }, [id]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2000); };

  const sendComment = async () => {
    if (!comment.trim()) return;
    if (!user) { navigate('/login'); return; }
    setSending(true);
    try {
      await api.post('/api/blog/comment', { blogPostId: Number(id), content: comment });
      setComment('');
      // reload post to get new comment
      const r = await api.get(`/api/blog/${id}`);
      setPost(r.data);
      showToast('✅ تم إرسال التعليق!');
    } catch {
      showToast('⚠️ حدث خطأ');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;
  if (!post)   return null;

  return (
    <div className="pg" style={{ maxWidth: 760, margin: '0 auto' }}>
      {/* Toast */}
      {toast && <div className="toast">{toast}</div>}

      {/* Header */}
      <div className="pg-head">
        <h1>📝 {post.title}</h1>
        
      </div>

      {/* Image */}
      <div className="blog-detail-img">
        {post.imageUrl ? <img src={post.imageUrl} alt={post.title} /> : '📰'}
      </div>

      <div className="blog-content">
        {/* Meta */}
        <div style={{ fontSize: '.7rem', color: 'var(--r)', letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '.6rem' }}>
          مقالة
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '1rem', lineHeight: 1.4 }}>
          {post.title}
        </h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', paddingBottom: '1.2rem', borderBottom: '1px solid var(--bor2)', marginBottom: '1.5rem' }}>
          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,var(--r),var(--rd))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            ✍️
          </div>
          <div>
            <div style={{ fontSize: '.85rem', fontWeight: 700 }}>فريق DamPlus</div>
            <div style={{ fontSize: '.72rem', color: 'var(--muted)' }}>
              {new Date(post.createdAt).toLocaleDateString('ar-EG')}
            </div>
          </div>
        </div>

        {/* Content */}
        {post.content?.split('\n').map((para, i) => (
          para.trim() && <p key={i}>{para}</p>
        ))}

        <div className="div" />

        {/* Comments */}
        <h3 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '1rem' }}>
          التعليقات ({post.comments?.length ?? 0})
        </h3>

        {post.comments?.map(c => (
          <div key={c.id} className="comment-item">
            <div className="comment-meta">
              <span style={{ fontWeight: 700 }}>{c.userName}</span>
              <span style={{ color: 'var(--muted)' }}>{new Date(c.createdAt).toLocaleDateString('ar-EG')}</span>
            </div>
            <div className="comment-text">{c.content}</div>
          </div>
        ))}

        {post.comments?.length === 0 && (
          <div style={{ color: 'var(--muted)', fontSize: '.82rem', marginBottom: '1rem' }}>
            لا توجد تعليقات بعد — كن أول من يعلّق!
          </div>
        )}

        {/* Add comment */}
        <div style={{ display: 'flex', gap: '.6rem', marginTop: '1rem' }}>
          <input
            className="fi"
            placeholder={user ? 'اكتب تعليقاً...' : 'سجّل دخولك لإضافة تعليق'}
            style={{ flex: 1 }}
            value={comment}
            onChange={e => setComment(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendComment()}
            disabled={!user}
          />
          <button className="btn-p" onClick={sendComment} disabled={sending || !user}>
            {sending ? '...' : 'إرسال'}
          </button>
        </div>
      </div>
    </div>
  );
}
