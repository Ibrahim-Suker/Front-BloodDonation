// src/pages/admin/AdminBlog.jsx
import { useEffect, useState, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';

const API   = import.meta.env.VITE_API_URL ?? 'https://localhost:7085';
const empty = { title: '', content: '', imageUrl: '' };

export default function AdminBlog() {
  const { user, logout } = useAuth();
  const fileRef = useRef(null);

  const [posts,     setPosts]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [modal,     setModal]     = useState(false);
  const [editing,   setEditing]   = useState(null);
  const [form,      setForm]      = useState(empty);
  const [saving,    setSaving]    = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast,     setToast]     = useState('');

  // ── authFetch ──────────────────────────────────────────────
  const af = async (endpoint, options = {}) => {
    const isFormData = options.body instanceof FormData;
    const res = await fetch(`${API}${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${user?.token}`,
        ...(!isFormData && { 'Content-Type': 'application/json' }),
        ...options.headers,
      },
    });
    if (res.status === 401) { logout(); return null; }
    return res;
  };

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2200); };
  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  // ── GET /api/blog ──────────────────────────────────────────
  useEffect(() => {
    af('/api/blog')
      .then(r => r?.ok ? r.json() : [])
      .then(d => setPosts(d ?? []))
      .finally(() => setLoading(false));
  }, []);

  const openNew = () => { setEditing(null); setForm(empty); setModal(true); };
  const openEdit = (p) => {
    setEditing(p.id);
    setForm({ title: p.title ?? '', content: p.content ?? '', imageUrl: p.imageUrl ?? '' });
    setModal(true);
  };

  // ── POST /api/Upload/image ─────────────────────────────────
  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await af('/api/Upload/image', { method: 'POST', body: fd });
      if (res?.ok) {
        const data = await res.json();
        setForm(p => ({ ...p, imageUrl: data.imageUrl }));
        showToast('✅ تم رفع الصورة');
      } else { showToast('⚠️ فشل رفع الصورة'); }
    } catch { showToast('⚠️ فشل رفع الصورة'); }
    finally { setUploading(false); e.target.value = ''; }
  };

  // ── Save — POST /api/AdminBlog/api/admin/blog أو PUT /{id} ─
  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim())   { showToast('⚠️ أدخل عنوان المقالة'); return; }
    if (!form.content.trim()) { showToast('⚠️ أدخل محتوى المقالة'); return; }
    setSaving(true);
    const payload = {
      title:    form.title.trim(),
      content:  form.content.trim(),
      imageUrl: form.imageUrl || null,
    };
    try {
      if (editing) {
        // PUT /api/AdminBlog/api/admin/blog/{id}
        const res = await af(`/api/AdminBlog/api/admin/blog/${editing}`, {
          method: 'PUT', body: JSON.stringify(payload),
        });
        if (res?.ok) {
          const updated = await res.json().catch(() => ({ ...payload, id: editing }));
          setPosts(p => p.map(x => x.id === editing ? { ...x, ...updated } : x));
          showToast('✅ تم تعديل المقالة');
          setModal(false);
        } else { showToast('⚠️ حدث خطأ'); }
      } else {
        // POST /api/AdminBlog/api/admin/blog
        const res = await af('/api/AdminBlog/api/admin/blog', {
          method: 'POST', body: JSON.stringify(payload),
        });
        if (res?.ok) {
          const created = await res.json();
          setPosts(p => [created, ...p]);
          showToast('✅ تم نشر المقالة');
          setModal(false);
        } else { showToast('⚠️ حدث خطأ'); }
      }
    } catch { showToast('⚠️ حدث خطأ'); }
    finally { setSaving(false); }
  };

  // ── DELETE /api/AdminBlog/api/admin/blog/{id} ──────────────
  const del = async (id) => {
    if (!confirm('هل تريد حذف هذه المقالة نهائياً؟')) return;
    const res = await af(`/api/AdminBlog/api/admin/blog/${id}`, { method: 'DELETE' });
    if (res?.ok || res?.status === 204) {
      setPosts(p => p.filter(x => x.id !== id));
      showToast('🗑️ تم حذف المقالة');
    } else { showToast('⚠️ فشل الحذف'); }
  };

  if (loading) return <div className="pg" style={{ display:'flex', justifyContent:'center', padding:'3rem' }}><div className="spinner" /></div>;

  return (
    <div className="pg">
      {toast && <div className="toast">{toast}</div>}

      <div className="pg-head">
        <h1>📰 إدارة المدونة</h1>
        <p>نشر وتعديل وحذف مقالات المدونة</p>
      </div>

      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'1rem', flexWrap:'wrap', gap:'.5rem' }}>
        <span style={{ fontSize:'.82rem', color:'var(--muted)' }}>{posts.length} مقالة</span>
        <button className="btn-p" onClick={openNew}>+ مقالة جديدة</button>
      </div>

      <div className="tcard">
        {posts.length === 0
          ? <div className="empty"><div className="empty-ico">📰</div>لا توجد مقالات بعد</div>
          : (
            <table>
              <thead>
                <tr><th>المقالة</th><th>تاريخ النشر</th><th>التعليقات</th><th>إجراءات</th></tr>
              </thead>
              <tbody>
                {posts.map(p => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:'.6rem' }}>
                        {p.imageUrl
                          ? <img src={p.imageUrl} alt="" style={{ width:32, height:32, borderRadius:4, objectFit:'cover', flexShrink:0 }} />
                          : <div style={{ width:32, height:32, borderRadius:4, background:'var(--sur2)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>📰</div>
                        }
                        <div>
                          <div style={{ fontWeight:700, fontSize:'.85rem', maxWidth:280 }}>{p.title}</div>
                          {p.content && (
                            <div style={{ fontSize:'.72rem', color:'var(--muted)', maxWidth:280, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                              {p.content}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td style={{ fontSize:'.75rem', color:'var(--muted)', whiteSpace:'nowrap' }}>
                      {p.createdAt ? new Date(p.createdAt).toLocaleDateString('ar-EG', { day:'numeric', month:'long', year:'numeric' }) : '—'}
                    </td>
                    <td>
                      <span style={{ background:'var(--info-bg, rgba(59,130,246,.1))', color:'var(--info-txt, #60a5fa)', border:'1px solid var(--info-bor, rgba(59,130,246,.25))', borderRadius:50, padding:'.18rem .65rem', fontSize:'.7rem', fontWeight:700 }}>
                        💬 {p.comments?.length ?? 0}
                      </span>
                    </td>
                    <td>
                      <div className="ab-row">
                        <button className="ab yl" onClick={() => openEdit(p)}>تعديل</button>
                        <button className="ab rd" onClick={() => del(p.id)}>حذف</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        }
      </div>

      {/* ══ MODAL ════════════════════════════════════════════ */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" style={{ maxWidth:580 }} onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModal(false)}>×</button>
            <div className="modal-title">📰 {editing ? 'تعديل المقالة' : 'مقالة جديدة'}</div>

            <form onSubmit={handleSave}>
              <div className="fg">
                <label className="fl">عنوان المقالة *</label>
                <input className="fi" value={form.title} onChange={set('title')}
                  placeholder="لماذا يجب التبرع بالدم كل 3 أشهر؟" required />
              </div>

              <div className="fg">
                <label className="fl">المحتوى *</label>
                <textarea className="fi" rows={6} value={form.content} onChange={set('content')}
                  placeholder="اكتب محتوى المقالة هنا..." style={{ resize:'vertical' }} required />
              </div>

              <div className="fg">
                <label className="fl">صورة المقالة</label>
                <div className="upload-zone" onClick={() => fileRef.current?.click()}>
                  {form.imageUrl
                    ? <img src={form.imageUrl} alt="" style={{ width:60, height:60, objectFit:'cover', borderRadius:6 }} />
                    : (
                      <>
                        <div style={{ fontSize:'1.5rem' }}>🖼️</div>
                        <div style={{ fontSize:'.75rem', marginTop:'.3rem' }}>
                          {uploading ? 'جاري الرفع...' : 'اضغط للرفع — max 5MB'}
                        </div>
                      </>
                    )
                  }
                </div>
                <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handleUpload} />
                {form.imageUrl && (
                  <button type="button" className="ab rd" style={{ marginTop:'.4rem', fontSize:'.72rem' }}
                    onClick={() => setForm(p => ({ ...p, imageUrl: '' }))}>
                    ✕ إزالة الصورة
                  </button>
                )}
              </div>

              <button className="btn-p submit" type="submit" disabled={saving || uploading}>
                {saving ? 'جاري الحفظ...' : editing ? 'حفظ التعديلات ✓' : 'نشر المقالة ✓'}
              </button>

              <p style={{ fontSize:'.67rem', color:'var(--muted)', marginTop:'.6rem', fontFamily:'monospace', textAlign:'center' }}>
                {editing ? `PUT /api/AdminBlog/api/admin/blog/${editing}` : 'POST /api/AdminBlog/api/admin/blog'}
              </p>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}