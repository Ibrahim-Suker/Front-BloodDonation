// src/pages/BlogPost.jsx
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL ?? 'https://localhost:7085';

export default function BlogPost() {
  const { id }   = useParams();
  const { user } = useAuth();

  const [post,    setPost]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');
  const [comment, setComment] = useState('');
  const [sending, setSending] = useState(false);
  const [toast,   setToast]   = useState('');

  const flash = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2200); };

  useEffect(() => {
    api.get(`/api/blog/${id}`)
      .then(r => setPost(r.data))
      .catch(() => setError('تعذّر تحميل المقالة'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleComment = async (e) => {
    e.preventDefault();
    if (!user)           { flash('⚠️ سجّل دخولك أولاً للتعليق'); return; }
    if (!comment.trim()) { flash('⚠️ أدخل نص التعليق'); return; }
    setSending(true);
    try {
      const res = await fetch(`${API}/api/blog/comment`, {
        method:  'POST',
        headers: { 'Content-Type':'application/json', Authorization:`Bearer ${user.token}` },
        body: JSON.stringify({ blogPostId: Number(id), content: comment.trim() }),
      });
      if (res.ok) {
        const newComment = await res.json();
        setPost(p => ({ ...p, comments: [...(p.comments ?? []), newComment] }));
        setComment('');
        flash('✅ تم إرسال التعليق');
      } else { flash('⚠️ فشل إرسال التعليق'); }
    } catch { flash('⚠️ فشل الاتصال'); }
    finally { setSending(false); }
  };

  if (loading) return <div className="pg" style={{ display:'flex', justifyContent:'center', padding:'3rem' }}><div className="spinner" /></div>;
  if (error || !post) return (
    <div className="pg">
      <div className="empty"><div className="empty-ico">⚠️</div>{error || 'المقالة غير موجودة'}</div>
      <div style={{ textAlign:'center', marginTop:'1rem' }}>
        <Link to="/blog" className="btn-p" style={{ textDecoration:'none' }}>← العودة للمدونة</Link>
      </div>
    </div>
  );

  return (
    <div className="pg" style={{ maxWidth:760, margin:'0 auto' }}>
      {toast && <div className="toast">{toast}</div>}

      <Link to="/blog" style={{ fontSize:'.82rem', color:'var(--muted)', textDecoration:'none', display:'inline-flex', alignItems:'center', gap:'.3rem', marginBottom:'1.2rem' }}>
        ← العودة للمدونة
      </Link>

      {post.imageUrl && (
        <img src={post.imageUrl} alt={post.title}
          style={{ width:'100%', height:280, objectFit:'cover', borderRadius:14, marginBottom:'1.5rem', border:'1px solid var(--bor2)' }} />
      )}

      <h1 style={{ fontSize:'clamp(1.4rem,3vw,2rem)', fontWeight:900, lineHeight:1.3, marginBottom:'.8rem' }}>
        {post.title}
      </h1>
      <div style={{ display:'flex', gap:'1rem', paddingBottom:'1.2rem', borderBottom:'1px solid var(--bor2)', marginBottom:'1.5rem', flexWrap:'wrap' }}>
        <span style={{ fontSize:'.8rem', color:'var(--muted)' }}>
          📅 {new Date(post.createdAt).toLocaleDateString('ar-EG', { day:'numeric', month:'long', year:'numeric' })}
        </span>
        <span style={{ fontSize:'.8rem', color:'var(--muted)' }}>💬 {post.comments?.length ?? 0} تعليق</span>
      </div>

      <div style={{ fontSize:'.9rem', lineHeight:2, color:'var(--muted)', marginBottom:'2.5rem', whiteSpace:'pre-wrap' }}>
        {post.content}
      </div>

      <div style={{ height:1, background:'var(--bor2)', marginBottom:'1.5rem' }} />

      <h2 style={{ fontSize:'1rem', fontWeight:800, marginBottom:'1rem' }}>التعليقات ({post.comments?.length ?? 0})</h2>

      {(post.comments ?? []).length === 0 && (
        <p style={{ fontSize:'.83rem', color:'var(--muted)', marginBottom:'1rem' }}>لا توجد تعليقات بعد — كن أول من يعلّق!</p>
      )}

      {(post.comments ?? []).map(c => (
        <div key={c.id} style={{ background:'var(--sur2)', border:'1px solid var(--bor2)', borderRadius:10, padding:'.9rem 1rem', marginBottom:'.7rem' }}>
          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:'.4rem', flexWrap:'wrap', gap:'.3rem' }}>
            <span style={{ fontWeight:700, fontSize:'.83rem' }}>{c.userName ?? c.user?.fullName ?? 'مستخدم'}</span>
            <span style={{ fontSize:'.72rem', color:'var(--muted)' }}>
              {c.createdAt ? new Date(c.createdAt).toLocaleDateString('ar-EG', { day:'numeric', month:'long' }) : ''}
            </span>
          </div>
          <p style={{ fontSize:'.83rem', color:'var(--muted)', lineHeight:1.7 }}>{c.content}</p>
        </div>
      ))}

      <div style={{ marginTop:'1.2rem' }}>
        {user ? (
          <form onSubmit={handleComment} style={{ display:'flex', gap:'.6rem', alignItems:'flex-start' }}>
            <textarea className="fi" placeholder="اكتب تعليقاً..." value={comment}
              onChange={e => setComment(e.target.value)} rows={2}
              style={{ flex:1, resize:'vertical' }} />
            <button className="btn-p" type="submit" disabled={sending} style={{ flexShrink:0, alignSelf:'flex-end' }}>
              {sending ? '...' : 'إرسال'}
            </button>
          </form>
        ) : (
          <div style={{ background:'var(--sur2)', border:'1px solid var(--bor2)', borderRadius:10, padding:'1rem', textAlign:'center', fontSize:'.83rem', color:'var(--muted)' }}>
            <Link to="/login" style={{ color:'var(--rg)', textDecoration:'none', fontWeight:700 }}>سجّل دخولك</Link>
            {' '}للمشاركة في التعليقات
          </div>
        )}
      </div>
    </div>
  );
}