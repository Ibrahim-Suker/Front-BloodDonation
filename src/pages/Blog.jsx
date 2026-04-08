// src/pages/Blog.jsx
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function Blog() {
  const [posts,   setPosts]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  useEffect(() => {
    api.get('/api/blog')
      .then(r => setPosts(r.data ?? []))
      .catch(() => setError('تعذّر تحميل المقالات'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="pg" style={{ maxWidth:1050, margin:'0 auto' }}>
      <div className="pg-head">
        <h1>📰 مدونة الدم والصحة</h1>
        <p>محتوى توعوي طبي متخصص عن التبرع بالدم</p>
      </div>

      {loading && <div className="loading"><div className="spinner" /></div>}
      {error    && <div className="empty"><div className="empty-ico">⚠️</div>{error}</div>}
      {!loading && !error && posts.length === 0 && (
        <div className="empty"><div className="empty-ico">📭</div>لا توجد مقالات بعد</div>
      )}

      {!loading && !error && (
        <div className="blog-grid">
          {posts.map(p => (
            <Link key={p.id} to={`/blog/${p.id}`} className="blog-card">
              <div className="blog-img">
                {p.imageUrl
                  ? <img src={p.imageUrl} alt={p.title} style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                  : '📰'
                }
              </div>
              <div className="blog-body">
                <div className="blog-tag">مقال</div>
                <div className="blog-title">{p.title}</div>
                {p.content && (
                  <div className="blog-exc">
                    {p.content.slice(0, 100)}{p.content.length > 100 ? '...' : ''}
                  </div>
                )}
                <div className="blog-meta">
                  <span>📅 {new Date(p.createdAt).toLocaleDateString('ar-EG', { day:'numeric', month:'long', year:'numeric' })}</span>
                  <span>💬 {p.comments?.length ?? 0} تعليق</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}