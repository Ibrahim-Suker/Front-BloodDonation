import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

const empty = { title: '', content: '', imageUrl: '' };

export default function AdminBlog() {
  const navigate = useNavigate();
  const [posts,     setPosts]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [modal,     setModal]     = useState(false);
  const [editing,   setEditing]   = useState(null);
  const [form,      setForm]      = useState(empty);
  const [saving,    setSaving]    = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast,     setToast]     = useState('');

  useEffect(() => {
    api.get('/api/blog').then(r => setPosts(r.data)).finally(() => setLoading(false));
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2200); };
  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const openNew  = () => { setEditing(null); setForm(empty); setModal(true); };
  const openEdit = (p) => { setEditing(p.id); setForm({ title: p.title, content: p.content, imageUrl: p.imageUrl ?? '' }); setModal(true); };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await api.post('/api/Upload/image', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm(p => ({ ...p, imageUrl: res.data.imageUrl }));
      showToast('✅ تم رفع الصورة');
    } catch { showToast('⚠️ فشل رفع الصورة'); }
    finally { setUploading(false); }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
const res = await api.put(`/api/AdminBlog/api/admin/blog/${editing}`, form);
        setPosts(p => p.map(x => x.id === editing ? res.data : x));
        showToast('✅ تم تعديل المقالة');
      } else {
const res = await api.post('/api/AdminBlog/api/admin/blog', form);
        setPosts(p => [res.data, ...p]);
        showToast('✅ تم نشر المقالة');
      }
      setModal(false);
    } catch { showToast('⚠️ حدث خطأ'); }
    finally { setSaving(false); }
  };

  const del = async (id) => {
    if (!confirm('هل أنت متأكد من حذف هذه المقالة؟')) return;
await api.delete(`/api/AdminBlog/api/admin/blog/${id}`).catch(() => {});
    setPosts(p => p.filter(x => x.id !== id));
    showToast('🗑️ تم حذف المقالة');
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="pg">
      {toast && <div className="toast">{toast}</div>}

      <div className="pg-head">
        <h1>📰 إدارة المدونة</h1>
        <p>نشر وتعديل وحذف المقالات الطبية</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <button className="btn-p" onClick={openNew}>+ مقالة جديدة</button>
      </div>

      <div className="tcard">
        {posts.length === 0
          ? <div className="empty"><div className="empty-ico">📰</div>لا توجد مقالات بعد</div>
          : (
            <table>
              <thead>
                <tr><th>العنوان</th><th>التاريخ</th><th>التعليقات</th><th>صورة</th><th>إجراءات</th></tr>
              </thead>
              <tbody>
                {posts.map(p => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                        {p.imageUrl ? <img src={p.imageUrl} alt="" style={{ width: 28, height: 28, borderRadius: 4, objectFit: 'cover' }} /> : '📰'}
                        <span style={{ fontWeight: 600, fontSize: '.85rem' }}>{p.title}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--muted)', fontSize: '.75rem' }}>{new Date(p.createdAt).toLocaleDateString('ar-EG')}</td>
                    <td><span className="b b-b">{p.comments?.length ?? 0} 💬</span></td>
                    <td>{p.imageUrl ? <span className="b b-g">✓ نعم</span> : <span className="b b-r">✗ لا</span>}</td>
                    <td>
                      <div className="ab-row">
                        <button className="ab yl" onClick={() => openEdit(p)}>تعديل</button>
                        <button className="ab rd" onClick={() => del(p.id)}>حذف</button>
                        <button className="ab" onClick={() => navigate(`/blog/${p.id}`)}>عرض</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        }
      </div>

      {/* Modal */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModal(false)}>×</button>
            <div className="modal-title">📝 {editing ? 'تعديل المقالة' : 'مقالة جديدة'}</div>
            <form onSubmit={handleSave}>
              <div className="fg"><label className="fl">العنوان *</label><input className="fi" placeholder="لماذا يجب التبرع بالدم..." value={form.title} onChange={set('title')} required /></div>
              <div className="fg"><label className="fl">المحتوى *</label><textarea className="fi" rows={6} placeholder="اكتب محتوى المقالة هنا..." value={form.content} onChange={set('content')} required /></div>
              <div className="fg">
                <label className="fl">صورة المقالة</label>
                <div className="upload-zone" onClick={() => document.getElementById('blog-img').click()}>
                  {form.imageUrl ? <img src={form.imageUrl} alt="" style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 6 }} /> : <><div style={{ fontSize: '1.5rem' }}>🖼️</div><div style={{ fontSize: '.75rem', marginTop: '.3rem' }}>اضغط للرفع{uploading ? ' — جاري الرفع...' : ''}</div></>}
                </div>
                <input id="blog-img" type="file" accept="image/*" style={{ display: 'none' }} onChange={handleUpload} />
              </div>
              <button className="btn-p submit" type="submit" disabled={saving}>{saving ? 'جاري النشر...' : editing ? 'حفظ التعديلات ✓' : 'نشر المقالة ✓'}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
