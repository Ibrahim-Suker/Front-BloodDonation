// src/pages/Profile.jsx
import { useState, useRef, useEffect } from 'react';
import { useAuth, BLOOD_TYPES, ROLE_LABELS } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL ?? 'https://localhost:7085';

export default function Profile() {
  const { user, updateUser, logout } = useAuth();
  const fileRef = useRef(null);

  const [form, setForm] = useState({
    fullName:    user?.fullName    ?? '',
    phoneNumber: user?.phoneNumber ?? '',
    bloodType:   user?.bloodType   ?? null,
  });
  const [saving,    setSaving]    = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast,     setToast]     = useState({ msg:'', type:'success' });

  // ── جيب بيانات الـ profile محدّثة من الـ API عند الفتح ───────
  useEffect(() => {
    af('/api/profile')
      .then(r => r?.ok ? r.json() : null)
      .then(data => {
        if (!data) return;
        setForm({
          fullName:    data.fullName    ?? '',
          phoneNumber: data.phoneNumber ?? '',
          bloodType:   data.bloodType   ?? user?.bloodType ?? null,
        });
        // حدّث الـ context بأي بيانات جديدة
        updateUser({
          fullName:       data.fullName,
          phoneNumber:    data.phoneNumber,
          profilePicture: data.profilePicture ?? user?.profilePicture,
        });
      });
  }, []);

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

  const flash = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast({ msg:'', type:'success' }), 2500);
  };

  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  // ── PUT /api/profile ───────────────────────────────────────
  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) { flash('أدخل الاسم الكامل', 'error'); return; }
    setSaving(true);
    try {
      const res = await af('/api/profile', {
        method: 'PUT',
        body:   JSON.stringify({
          fullName:    form.fullName.trim(),
          phoneNumber: form.phoneNumber.trim() || null,
          bloodType:   form.bloodType,
        }),
      });
      if (res?.ok) {
        // حدّث الـ context بالبيانات الجديدة + فضّل الـ form محدّث
        updateUser({
          fullName:    form.fullName.trim(),
          phoneNumber: form.phoneNumber.trim() || null,
          bloodType:   form.bloodType,
        });
        setForm(p => ({
          ...p,
          fullName:    form.fullName.trim(),
          phoneNumber: form.phoneNumber.trim(),
        }));
        flash('✅ تم حفظ البيانات بنجاح');
      } else {
        const err = await res?.json().catch(() => null);
        flash(err?.message ?? '⚠️ فشل الحفظ', 'error');
      }
    } catch { flash('⚠️ فشل الاتصال', 'error'); }
    finally { setSaving(false); }
  };

  // ── POST /api/Upload/image → PUT /api/profile ─────────────
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const upRes = await af('/api/Upload/image', { method: 'POST', body: fd });
      if (!upRes?.ok) { flash('⚠️ فشل رفع الصورة', 'error'); return; }
      const { imageUrl } = await upRes.json();
      const profileRes = await af('/api/profile', {
        method: 'PUT',
        body:   JSON.stringify({ fullName: form.fullName, profilePicture: imageUrl }),
      });
      if (profileRes?.ok) {
        updateUser({ profilePicture: imageUrl });
        flash('✅ تم تحديث الصورة');
      } else { flash('⚠️ فشل تحديث الصورة', 'error'); }
    } catch { flash('⚠️ فشل الاتصال', 'error'); }
    finally { setUploading(false); e.target.value = ''; }
  };

  const bloodLabel = BLOOD_TYPES[user?.bloodType] ?? '—';
  const roleLabel  = ROLE_LABELS[user?.role]      ?? user?.role ?? '—';

  // ── حساب أيام التبرع القادمة (للـ Donor فقط) ──────────────
  const nextDonationInfo = (() => {
    if (user?.role !== 'Donor') return null;
    // لو عندنا lastDonationDate في الـ user
    if (!user?.lastDonationDate) return { canDonate: true, daysLeft: 0 };
    const days = Math.floor((Date.now() - new Date(user.lastDonationDate)) / 86400000);
    const left = Math.max(0, 90 - days);
    return { canDonate: left === 0, daysLeft: left };
  })();

  return (
    <div className="pg">

      {toast.msg && (
        <div className="toast" style={{
          background:  toast.type === 'error' ? 'rgba(239,68,68,.15)' : undefined,
          borderColor: toast.type === 'error' ? 'rgba(239,68,68,.3)'  : undefined,
          color:       toast.type === 'error' ? '#f87171'             : undefined,
        }}>
          {toast.msg}
        </div>
      )}

      <div className="pg-head">
        <h1>👤 الملف الشخصي</h1>
        <p>GET / PUT /api/profile</p>
      </div>

      {/* ── Profile header ── */}
      <div className="prof-wrap">
        <div style={{ position:'relative', flexShrink:0 }}>
          <div className="prof-av" onClick={() => fileRef.current?.click()} title="اضغط لتغيير الصورة">
            {user?.profilePicture
              ? <img src={user.profilePicture} alt="" style={{ width:'100%', height:'100%', objectFit:'cover', borderRadius:'50%' }} />
              : <span style={{ fontSize:'2rem' }}>{user?.role === 'Admin' ? '⚡' : user?.role === 'Donor' ? '🩸' : '🏥'}</span>
            }
            {uploading && (
              <div style={{ position:'absolute', inset:0, borderRadius:'50%', background:'rgba(0,0,0,.6)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <div className="spinner" style={{ width:20, height:20 }} />
              </div>
            )}
          </div>
          <div className="prof-edit-ico" onClick={() => fileRef.current?.click()}>✏️</div>
          <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={handleImageUpload} />
        </div>

        <div style={{ flex:1, minWidth:0 }}>
          <div className="prof-name">{user?.fullName}</div>
          <div style={{ fontSize:'.82rem', color:'var(--muted)', marginTop:'.2rem', direction:'ltr', textAlign:'right' }}>
            {user?.email}
          </div>
          {/* رقم الهاتف — يظهر لو موجود */}
          {(form.phoneNumber || user?.phoneNumber) && (
            <div style={{ fontSize:'.82rem', color:'var(--muted)', marginTop:'.15rem', direction:'ltr', textAlign:'right' }}>
              📞 {form.phoneNumber || user?.phoneNumber}
            </div>
          )}
          <div style={{ display:'flex', gap:'.5rem', marginTop:'.65rem', flexWrap:'wrap', alignItems:'center' }}>
            <span className="prof-tag">{roleLabel}</span>
            <span style={{ background:'rgba(200,16,46,.15)', border:'1px solid rgba(200,16,46,.3)', borderRadius:6, padding:'.2rem .7rem', fontSize:'.85rem', fontWeight:900, color:'var(--rg)' }}>
              {BLOOD_TYPES[form.bloodType] ?? bloodLabel}
            </span>
          </div>
        </div>
      </div>

      {/* ── Cards row ── */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(290px,1fr))', gap:'1.1rem' }}>

        {/* Edit info */}
        <div className="tcard" style={{ padding:'1.5rem' }}>
          <h3 style={{ fontSize:'.95rem', fontWeight:700, marginBottom:'1.2rem' }}>✏️ تعديل البيانات</h3>
          <form onSubmit={handleSave}>
            <div className="fg">
              <label className="fl">الاسم الكامل</label>
              <input className="fi" value={form.fullName} onChange={set('fullName')} placeholder="أحمد محمد علي" />
            </div>
            <div className="fg">
              <label className="fl">
                رقم الهاتف
                <span style={{ color:'var(--muted)', fontWeight:400, textTransform:'none', letterSpacing:0 }}>(اختياري)</span>
              </label>
              <input
                className="fi"
                type="tel"
                value={form.phoneNumber}
                onChange={set('phoneNumber')}
                placeholder="01xxxxxxxxx"
                dir="ltr"
              />
            </div>
            <div className="fg">
              <label className="fl">فصيلة الدم</label>
              <div style={{ display:'flex', flexWrap:'wrap', gap:'.4rem' }}>
                {Object.entries(BLOOD_TYPES).map(([val, label]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setForm(p => ({ ...p, bloodType: Number(val) }))}
                    style={{
                      background:   form.bloodType === Number(val) ? 'rgba(200,16,46,.18)' : 'none',
                      border:       `1px solid ${form.bloodType === Number(val) ? 'var(--r)' : 'var(--bor2)'}`,
                      borderRadius: 7, padding:'.3rem .7rem',
                      cursor:'pointer', fontWeight:900, fontSize:'.82rem',
                      color: form.bloodType === Number(val) ? 'var(--rg)' : 'var(--muted)',
                      transition:'.15s', fontFamily:'Cairo,sans-serif',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <button className="btn-p submit" type="submit" disabled={saving}>
              {saving ? 'جاري الحفظ...' : 'حفظ التعديلات ✓'}
            </button>
          </form>
        </div>

        {/* ── Account Info Card (بديل عن تغيير الباسورد) ── */}
        <div className="tcard" style={{ padding:'1.5rem' }}>
          <h3 style={{ fontSize:'.95rem', fontWeight:700, marginBottom:'1.2rem' }}>📋 معلومات الحساب</h3>
          <div style={{ display:'flex', flexDirection:'column', gap:'.75rem' }}>

            {[
              { label:'الدور',       value: roleLabel },
              { label:'فصيلة الدم', value: BLOOD_TYPES[form.bloodType] ?? bloodLabel },
              { label:'البريد',     value: user?.email, ltr: true },
              { label:'الهاتف',     value: form.phoneNumber || user?.phoneNumber || '—', ltr: true },
            ].map((row, i) => (
              <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'.55rem 0', borderBottom:'1px solid var(--bor2)' }}>
                <span style={{ fontSize:'.8rem', color:'var(--muted)', fontWeight:600 }}>{row.label}</span>
                <span style={{ fontSize:'.83rem', fontWeight:700, direction: row.ltr ? 'ltr' : 'rtl', maxWidth:200, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                  {row.value || '—'}
                </span>
              </div>
            ))}

            {/* Donor: next donation countdown */}
            {nextDonationInfo && (
              <div style={{
                marginTop:'.3rem', padding:'.8rem 1rem', borderRadius:10,
                background: nextDonationInfo.canDonate ? 'rgba(34,197,94,.08)' : 'rgba(200,16,46,.07)',
                border: `1px solid ${nextDonationInfo.canDonate ? 'rgba(34,197,94,.2)' : 'var(--bor)'}`,
                textAlign:'center',
              }}>
                {nextDonationInfo.canDonate
                  ? <><div style={{ fontSize:'1.2rem', marginBottom:'.2rem' }}>🩸</div><div style={{ fontSize:'.83rem', color:'#4ade80', fontWeight:700 }}>يمكنك التبرع الآن!</div></>
                  : <><div style={{ fontSize:'.75rem', color:'var(--muted)', marginBottom:'.2rem' }}>التبرع القادم بعد</div><div style={{ fontSize:'1.5rem', fontWeight:900, color:'var(--rg)' }}>{nextDonationInfo.daysLeft} يوم</div></>
                }
              </div>
            )}

          </div>
        </div>

      </div>

      <style>{`
        .prof-wrap {
          display:flex; gap:1.6rem; align-items:center;
          background:var(--sur); border:1px solid var(--bor2); border-radius:14px;
          padding:1.6rem; margin-bottom:1.3rem; position:relative; overflow:hidden;
        }
        .prof-wrap::before {
          content:''; position:absolute; top:0; left:0; right:0; height:3px;
          background:linear-gradient(90deg,var(--rd),var(--r));
        }
        .prof-av {
          width:72px; height:72px; border-radius:50%; cursor:pointer;
          background:linear-gradient(135deg,var(--r),var(--rd));
          display:flex; align-items:center; justify-content:center;
          overflow:hidden; position:relative;
          border:3px solid rgba(200,16,46,.35); flex-shrink:0;
        }
        .prof-edit-ico {
          position:absolute; bottom:0; left:0;
          width:22px; height:22px; border-radius:50%;
          background:var(--r); border:2px solid var(--bg);
          display:flex; align-items:center; justify-content:center;
          cursor:pointer; font-size:.65rem;
        }
        .prof-name { font-size:1.25rem; font-weight:900; }
        .prof-tag {
          background:rgba(59,130,246,.1); color:#60a5fa;
          border:1px solid rgba(59,130,246,.25);
          border-radius:6px; padding:.2rem .65rem;
          font-size:.78rem; font-weight:700;
        }
        @media(max-width:540px) {
          .prof-wrap { flex-direction:column; align-items:flex-start; }
        }
      `}</style>
    </div>
  );
}