import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function Blog() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/api/blog')
      .then(r => setPosts(r.data))
      .catch(() => setError('تعذّر تحميل المقالات'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="pg" style={{ maxWidth: 1050, margin: '0 auto' }}>
      <div className="pg-head">
        <h1>📰 مدونة الدم والصحة</h1>
        <p>محتوى توعوي طبي متخصص</p>
      </div>

      {loading && <div className="loading"><div className="spinner" /></div>}
      {error   && <div className="empty"><div className="empty-ico">⚠️</div>{error}</div>}
      {!loading && !error && posts.length === 0 && (
        <div className="empty"><div className="empty-ico">📭</div>لا توجد مقالات بعد</div>
      )}

      {!loading && !error && (
        <div className="blog-grid">
          {posts.map(p => (
            <div key={p.id} className="blog-card" onClick={() => navigate(`/blog/${p.id}`)}>
              <div className="blog-img">
                {p.imageUrl ? <img src={p.imageUrl} alt={p.title} /> : '📰'}
              </div>
              <div className="blog-body">
                <div className="blog-tag">مقالة</div>
                <div className="blog-title">{p.title}</div>
                <div className="blog-exc">
                  {p.content?.substring(0, 120)}{p.content?.length > 120 ? '...' : ''}
                </div>
                <div className="blog-meta">
                  <span>✍️ فريق DamPlus</span>
                  <span>{new Date(p.createdAt).toLocaleDateString('ar-EG')} · {p.comments?.length ?? 0} تعليق</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
