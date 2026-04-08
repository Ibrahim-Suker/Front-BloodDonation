// src/pages/admin/AdminCampaigns.jsx
// npm install react-leaflet leaflet
import { useEffect, useState, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useAuth } from '../../context/AuthContext';

// ─── Fix Leaflet icon (Vite) ──────────────────────────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// ─── Click on map to pick location ───────────────────────────
function LocationPicker({ onPick }) {
  useMapEvents({ click(e) { onPick(e.latlng.lat, e.latlng.lng); } });
  return null;
}

const API   = import.meta.env.VITE_API_URL ?? 'https://localhost:7085';
const empty = {
  title:'', description:'', location:'',
  latitude:'', longitude:'',
  startDate:'', endDate:'',
  imageUrl:'',
};

// ─────────────────────────────────────────────────────────────
export default function AdminCampaigns() {
  const { user, logout } = useAuth();
  const fileRef = useRef(null);

  const [campaigns, setCampaigns] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [modal,     setModal]     = useState(false);
  const [editing,   setEditing]   = useState(null);
  const [form,      setForm]      = useState(empty);
  const [saving,    setSaving]    = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast,     setToast]     = useState('');
  const [showMap,   setShowMap]   = useState(false);

  // ── authFetch ─────────────────────────────────────────────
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

  // ── GET /api/Campaigns — الأدمن يشوف الكل ─────────────────
  useEffect(() => {
    af('/api/Campaigns')
      .then(r => r?.ok ? r.json() : [])
      .then(d => setCampaigns(d ?? []))
      .finally(() => setLoading(false));
  }, []);

  // ── Modal helpers ─────────────────────────────────────────
  const openNew = () => {
    setEditing(null); setForm(empty); setShowMap(false); setModal(true);
  };

  const openEdit = (c) => {
    setEditing(c.id);
    setForm({
      title:       c.title,
      description: c.description ?? '',
      location:    c.location,
      latitude:    c.latitude,
      longitude:   c.longitude,
      startDate:   c.startDate?.split('T')[0] ?? '',
      endDate:     c.endDate?.split('T')[0]   ?? '',
      imageUrl:    c.imageUrl ?? '',
    });
    setShowMap(false);
    setModal(true);
  };

  // ── Map pick ──────────────────────────────────────────────
  const handleMapPick = (lat, lng) => {
    setForm(p => ({ ...p, latitude: lat.toFixed(6), longitude: lng.toFixed(6) }));
    showToast(`📍 تم تحديد الموقع: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
  };

  // ── POST /api/Upload/image ────────────────────────────────
  // FormData → af لا يضيف Content-Type → المتصفح يضيف multipart/form-data + boundary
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
      } else {
        showToast('⚠️ فشل رفع الصورة');
      }
    } catch { showToast('⚠️ فشل رفع الصورة'); }
    finally { setUploading(false); e.target.value = ''; }
  };

  // ── Save — POST /api/AdminCampaigns أو PUT /{id} ──────────
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      latitude:  Number(form.latitude),
      longitude: Number(form.longitude),
      startDate: new Date(form.startDate).toISOString(),
      endDate:   new Date(form.endDate).toISOString(),
    };
    try {
      if (editing) {
        // PUT /api/AdminCampaigns/{id}
        const res = await af(`/api/AdminCampaigns/${editing}`, {
          method: 'PUT',
          body:   JSON.stringify(payload),
        });
        if (res?.ok) {
          const updated = await res.json();
          setCampaigns(p => p.map(c => c.id === editing ? updated : c));
          showToast('✅ تم تعديل الحملة');
          setModal(false);
        } else { showToast('⚠️ حدث خطأ'); }
      } else {
        // POST /api/AdminCampaigns
        const res = await af('/api/AdminCampaigns', {
          method: 'POST',
          body:   JSON.stringify(payload),
        });
        if (res?.ok) {
          const created = await res.json();
          setCampaigns(p => [created, ...p]);
          showToast('✅ تم إنشاء الحملة');
          setModal(false);
        } else { showToast('⚠️ حدث خطأ'); }
      }
    } catch { showToast('⚠️ حدث خطأ'); }
    finally { setSaving(false); }
  };

  // ── PUT /api/AdminCampaigns/{id}/toggle ───────────────────
  const toggle = async (c) => {
    const res = await af(`/api/AdminCampaigns/${c.id}/toggle`, { method: 'PUT' });
    if (res?.ok || res?.status === 204) {
      setCampaigns(p => p.map(x => x.id === c.id ? { ...x, isActive: !x.isActive } : x));
      showToast(c.isActive ? '⏸ تم تعطيل الحملة' : '▶ تم تفعيل الحملة');
    } else {
      showToast('⚠️ فشل تغيير الحالة');
    }
  };

  // ── DELETE /api/AdminCampaigns/{id} ───────────────────────
  const del = async (id) => {
    if (!confirm('هل أنت متأكد من حذف هذه الحملة؟')) return;
    const res = await af(`/api/AdminCampaigns/${id}`, { method: 'DELETE' });
    if (res?.ok || res?.status === 204) {
      setCampaigns(p => p.filter(c => c.id !== id));
      showToast('🗑️ تم حذف الحملة');
    } else {
      showToast('⚠️ فشل الحذف');
    }
  };

  const markerPos = form.latitude && form.longitude
    ? [Number(form.latitude), Number(form.longitude)]
    : null;

  const total    = campaigns.length;
  const active   = campaigns.filter(c =>  c.isActive).length;
  const inactive = campaigns.filter(c => !c.isActive).length;

  if (loading) return (
    <div className="pg" style={{ display:'flex', justifyContent:'center', padding:'3rem' }}>
      <div className="spinner" />
    </div>
  );

  return (
    <div className="pg">

      {toast && <div className="toast">{toast}</div>}

      <div className="pg-head">
        <h1>📍 إدارة الحملات</h1>
        <p>إنشاء وتعديل وإدارة حملات التبرع</p>
      </div>

      {/* ── Stats ── */}
      <div className="adc-stats">
        <div className="adc-stat">
          <div className="adc-stat-val">{total}</div>
          <div className="adc-stat-lbl">إجمالي الحملات</div>
        </div>
        <div className="adc-stat">
          <div className="adc-stat-val" style={{ color:'var(--green-txt, #4ade80)' }}>{active}</div>
          <div className="adc-stat-lbl">نشطة</div>
        </div>
        <div className="adc-stat">
          <div className="adc-stat-val" style={{ color:'var(--muted)' }}>{inactive}</div>
          <div className="adc-stat-lbl">متوقفة</div>
        </div>
      </div>

      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:'1rem' }}>
        <button className="btn-p" onClick={openNew}>+ إضافة حملة جديدة</button>
      </div>

      {/* ── Table ── */}
      <div className="tcard">
        {campaigns.length === 0
          ? <div className="empty"><div className="empty-ico">📍</div>لا توجد حملات بعد</div>
          : (
            <table>
              <thead>
                <tr>
                  <th>العنوان</th>
                  <th>الموقع</th>
                  <th>البداية</th>
                  <th>النهاية</th>
                  <th>الحالة</th>
                  <th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map(c => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:'.5rem' }}>
                        {c.imageUrl
                          ? <img src={c.imageUrl} alt="" style={{ width:28, height:28, borderRadius:4, objectFit:'cover' }} />
                          : '📍'
                        }
                        <span style={{ fontWeight:600, fontSize:'.85rem' }}>{c.title}</span>
                      </div>
                    </td>
                    <td style={{ fontSize:'.78rem' }}>{c.location}</td>
                    <td style={{ color:'var(--muted)', fontSize:'.75rem' }}>
                      {new Date(c.startDate).toLocaleDateString('ar-EG')}
                    </td>
                    <td style={{ color:'var(--muted)', fontSize:'.75rem' }}>
                      {new Date(c.endDate).toLocaleDateString('ar-EG')}
                    </td>
                    <td>
                      <div style={{ display:'flex', alignItems:'center', gap:'.5rem' }}>
                        <label className="adc-toggle">
                          <input
                            type="checkbox"
                            checked={c.isActive}
                            onChange={() => toggle(c)}
                          />
                          <span className="adc-slider" />
                        </label>
                        <span style={{ fontSize:'.72rem', color: c.isActive ? 'var(--green-txt, #4ade80)' : 'var(--muted)' }}>
                          {c.isActive ? 'نشطة' : 'متوقفة'}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="ab-row">
                        <button className="ab yl" onClick={() => openEdit(c)}>تعديل</button>
                        <button className="ab rd" onClick={() => del(c.id)}>حذف</button>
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
            <div className="modal-title">
              📍 {editing ? 'تعديل الحملة' : 'حملة جديدة'}
            </div>

            <form onSubmit={handleSave}>

              <div className="fgrid">
                <div className="fg">
                  <label className="fl">العنوان *</label>
                  <input className="fi" value={form.title} onChange={set('title')} required />
                </div>
                <div className="fg">
                  <label className="fl">اسم الموقع *</label>
                  <input className="fi" placeholder="ميدان التحرير — القاهرة"
                    value={form.location} onChange={set('location')} required />
                </div>
              </div>

              <div className="fg">
                <label className="fl">الوصف</label>
                <textarea className="fi" rows={2} value={form.description}
                  onChange={set('description')} />
              </div>

              {/* ── Map Picker ── */}
              <div className="fg">
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'.5rem' }}>
                  <label className="fl" style={{ margin:0 }}>الإحداثيات (Lat / Lng)</label>
                  <button
                    type="button" className="ab"
                    style={{ fontSize:'.72rem', borderColor: showMap ? 'var(--r)' : undefined, color: showMap ? 'var(--rg)' : undefined }}
                    onClick={() => setShowMap(p => !p)}
                  >
                    {showMap ? '▲ إخفاء الخريطة' : '🗺️ اختر من الخريطة'}
                  </button>
                </div>

                <input type="hidden" value={form.latitude}  onChange={set('latitude')}  required />
                <input type="hidden" value={form.longitude} onChange={set('longitude')} required />

                {showMap && (
                  <div style={{ marginTop:'.6rem', borderRadius:8, overflow:'hidden', border:'1px solid var(--bor)' }}>
                    <div style={{ background:'rgba(200,16,46,.08)', padding:'.5rem .8rem', fontSize:'.72rem', color:'var(--acc)' }}>
                      👆 اضغط على الخريطة لتحديد موقع الحملة
                    </div>
                    <MapContainer
                      center={markerPos ?? [30.0444, 31.2357]}
                      zoom={10}
                      style={{ height:240, width:'100%' }}
                      scrollWheelZoom
                    >
                      <TileLayer
                        attribution='&copy; OpenStreetMap'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <LocationPicker onPick={handleMapPick} />
                      {markerPos && <Marker position={markerPos} />}
                    </MapContainer>
                  </div>
                )}

                {form.latitude && form.longitude && (
                  <div style={{ marginTop:'.4rem', fontSize:'.72rem', color:'#4ade80', fontFamily:'monospace' }}>
                    ✅ {Number(form.latitude).toFixed(5)}, {Number(form.longitude).toFixed(5)}
                  </div>
                )}
              </div>

              <div className="fgrid">
                <div className="fg">
                  <label className="fl">تاريخ البداية *</label>
                  <input className="fi" type="date" value={form.startDate} onChange={set('startDate')} required />
                </div>
                <div className="fg">
                  <label className="fl">تاريخ النهاية *</label>
                  <input className="fi" type="date" value={form.endDate} onChange={set('endDate')} required />
                </div>
              </div>

              {/* ── Image Upload ── */}
              <div className="fg">
                <label className="fl">صورة الحملة</label>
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
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  style={{ display:'none' }}
                  onChange={handleUpload}
                />
              </div>

              <button className="btn-p submit" type="submit" disabled={saving}>
                {saving ? 'جاري الحفظ...' : editing ? 'حفظ التعديلات ✓' : 'إنشاء الحملة ✓'}
              </button>

            </form>
          </div>
        </div>
      )}

      {/* ── Extra CSS ── */}
      <style>{`
        .adc-stats {
          display: flex; gap: 1rem; margin-bottom: 1.2rem; flex-wrap: wrap;
        }
        .adc-stat {
          background: var(--sur, #1A1A26); border: 1px solid var(--bor2, rgba(255,255,255,.07));
          border-radius: 12px; padding: 1rem 1.4rem; text-align: center; min-width: 120px;
        }
        .adc-stat-val { font-size: 1.8rem; font-weight: 900; line-height: 1; margin-bottom: .25rem; }
        .adc-stat-lbl { font-size: .72rem; color: var(--muted); }

        /* Toggle switch */
        .adc-toggle { position: relative; display: inline-flex; align-items: center; cursor: pointer; }
        .adc-toggle input { opacity: 0; width: 0; height: 0; position: absolute; }
        .adc-slider {
          display: inline-block; width: 36px; height: 20px; border-radius: 50px;
          background: var(--sur2, #20202C); border: 1px solid var(--bor2, rgba(255,255,255,.07));
          transition: .25s; position: relative;
        }
        .adc-slider::before {
          content: ''; position: absolute; width: 14px; height: 14px;
          border-radius: 50%; background: var(--muted, #7874A0);
          top: 2px; right: 2px; transition: .25s;
        }
        .adc-toggle input:checked + .adc-slider { background: var(--r, #C8102E); border-color: var(--r, #C8102E); }
        .adc-toggle input:checked + .adc-slider::before { background: #fff; right: auto; left: 2px; }
      `}</style>

    </div>
  );
}