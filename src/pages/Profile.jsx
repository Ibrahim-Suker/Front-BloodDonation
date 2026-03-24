import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth, BLOOD_TYPE_OPTIONS, BLOOD_TYPES, ROLE_LABELS, ROLE_ICONS } from '../context/AuthContext';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [data,      setData]      = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast,     setToast]     = useState('');
  const [form,      setForm]      = useState({ fullName: '', phoneNumber: '', bloodType: 0, profilePicture: null });

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2500); };
  const set    = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));
  const setNum = (k) => (e) => setForm(p => ({ ...p, [k]: Number(e.target.value) }));

  useEffect(() => {
    api.get('/api/profile')
      .then(r => {
        setData(r.data);
        setForm({
          fullName:       r.data.fullName,
          phoneNumber:    r.data.phoneNumber ?? '',
          bloodType:      r.data.bloodType,
          profilePicture: r.data.profilePicture,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await api.post('/api/Upload/image', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm(p => ({ ...p, profilePicture: res.data.imageUrl }));
      showToast('✅ تم رفع الصورة!');
    } catch {
      showToast('⚠️ فشل رفع الصورة');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/api/profile', form);
      setData(res.data);

      // ✅ يحدّث الـ Topbar والـ Sidebar فوراً
      updateUser({
        fullName:       res.data.fullName,
        profilePicture: res.data.profilePicture,
        bloodType:      res.data.bloodType,
      });

      showToast('✅ تم حفظ التعديلات!');
    } catch {
      showToast('⚠️ حدث خطأ أثناء الحفظ');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="pg" style={{ maxWidth: 700, margin: '0 auto' }}>
      {toast && <div className="toast">{toast}</div>}

      <div className="pg-head">
        <h1>👤 الملف الشخصي</h1>
        <p>بياناتك الشخصية</p>
      </div>

      {/* Profile header */}
      <div className="prof-hd">
        <div className="prof-av">
          {form.profilePicture
            ? <img src={form.profilePicture} alt="" />
            : ROLE_ICONS[data?.role] ?? '👤'
          }
        </div>
        <div>
          <div className="prof-name">{data?.fullName}</div>
          <div className="prof-email">{data?.email}</div>
          <div className="prof-blood">
            <span style={{ fontSize: '.8rem', color: 'var(--muted)' }}>فصيلة الدم:</span>
            <span className="big-blood">{BLOOD_TYPES[data?.bloodType]}</span>
            <span className="b b-b" style={{ fontSize: '.72rem' }}>{ROLE_LABELS[data?.role]}</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.1rem' }}>
        {/* Edit form */}
        <div className="form-card">
          <div className="form-card-title">✏️ تعديل البيانات</div>
          <form onSubmit={handleSave}>
            <div className="fg">
              <label className="fl">الاسم الكامل</label>
              <input className="fi" value={form.fullName} onChange={set('fullName')} required />
            </div>
            <div className="fg">
              <label className="fl">رقم الهاتف</label>
              <input className="fi" value={form.phoneNumber} onChange={set('phoneNumber')} placeholder="01012345678" />
            </div>
            <div className="fg">
              <label className="fl">فصيلة الدم</label>
              <select className="fs" value={form.bloodType} onChange={setNum('bloodType')}>
                {BLOOD_TYPE_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
            <div className="fg">
              <label className="fl">صورة الملف الشخصي</label>
              <div
                className="upload-zone"
                onClick={() => document.getElementById('avatar-input').click()}
              >
                {form.profilePicture
                  ? <img src={form.profilePicture} alt="" style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover' }} />
                  : <>
                      <div style={{ fontSize: '1.5rem', marginBottom: '.4rem' }}>📷</div>
                      <div style={{ fontSize: '.78rem' }}>اضغط للرفع — max 5MB</div>
                    </>
                }
                {uploading && <div style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: '.4rem' }}>جاري الرفع...</div>}
              </div>
              <input id="avatar-input" type="file" accept="image/*" style={{ display: 'none' }} onChange={handleUpload} />
            </div>
            <button className="btn-p submit" type="submit" disabled={saving}>
              {saving ? 'جاري الحفظ...' : 'حفظ ✓'}
            </button>
          </form>
        </div>

        {/* Info card */}
        <div className="form-card">
          <div className="form-card-title">📋 معلومات الحساب</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '.9rem' }}>
            {[
              { lbl: 'البريد الإلكتروني', val: data?.email },
              { lbl: 'الدور',             val: ROLE_LABELS[data?.role] },
              { lbl: 'فصيلة الدم',        val: BLOOD_TYPES[data?.bloodType] },
              { lbl: 'تاريخ الانضمام',    val: data?.createdAt ? new Date(data.createdAt).toLocaleDateString('ar-EG') : '—' },
              { lbl: 'حالة الحساب',       val: data?.isActive ? '✅ نشط' : '🚫 معطّل' },
            ].map(item => (
              <div key={item.lbl} style={{ borderBottom: '1px solid var(--bor2)', paddingBottom: '.7rem' }}>
                <div style={{ fontSize: '.7rem', color: 'var(--muted)', marginBottom: '.2rem' }}>{item.lbl}</div>
                <div style={{ fontSize: '.85rem', fontWeight: 700 }}>{item.val}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}