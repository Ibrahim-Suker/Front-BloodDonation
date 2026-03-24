import { useEffect, useState } from 'react';
import api from '../../services/api';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// ── Fix Leaflet icon ──────────────────────────────
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// ── Click on map to pick location ────────────────
function LocationPicker({ onPick }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

const empty = { title: '', description: '', location: '', latitude: '', longitude: '', startDate: '', endDate: '', imageUrl: '' };

export default function AdminCampaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [modal,     setModal]     = useState(false);
  const [editing,   setEditing]   = useState(null);
  const [form,      setForm]      = useState(empty);
  const [saving,    setSaving]    = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast,     setToast]     = useState('');
  const [showMap,   setShowMap]   = useState(false);

  useEffect(() => {
    api.get('/api/Campaigns')
      .then(r => setCampaigns(r.data)).finally(() => setLoading(false));
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2200); };
  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

  const openNew = () => { setEditing(null); setForm(empty); setShowMap(false); setModal(true); };

  const openEdit = (c) => {
    setEditing(c.id);
    setForm({
      title: c.title, description: c.description ?? '',
      location: c.location, latitude: c.latitude, longitude: c.longitude,
      startDate: c.startDate?.split('T')[0] ?? '',
      endDate:   c.endDate?.split('T')[0]   ?? '',
      imageUrl:  c.imageUrl ?? '',
    });
    setShowMap(false);
    setModal(true);
  };

  const handleMapPick = (lat, lng) => {
    setForm(p => ({ ...p, latitude: lat.toFixed(6), longitude: lng.toFixed(6) }));
    showToast(`📍 تم تحديد الموقع: ${lat.toFixed(4)}, ${lng.toFixed(4)}`);
  };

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
    const payload = {
      ...form,
      latitude:  Number(form.latitude),
      longitude: Number(form.longitude),
      startDate: new Date(form.startDate).toISOString(),
      endDate:   new Date(form.endDate).toISOString(),
    };
    try {
      if (editing) {
        const res = await api.put(`/api/AdminCampaigns/${editing}`, payload);
        setCampaigns(p => p.map(c => c.id === editing ? res.data : c));
        showToast('✅ تم تعديل الحملة');
      } else {
        const res = await api.post('/api/AdminCampaigns', payload);
        setCampaigns(p => [res.data, ...p]);
        showToast('✅ تم إنشاء الحملة');
      }
      setModal(false);
    } catch { showToast('⚠️ حدث خطأ'); }
    finally { setSaving(false); }
  };

  const toggle = async (c) => {
    await api.put(`/api/AdminCampaigns/${c.id}/toggle`).catch(() => {});
    setCampaigns(p => p.map(x => x.id === c.id ? { ...x, isActive: !x.isActive } : x));
    showToast(c.isActive ? '⏸ تم تعطيل الحملة' : '▶ تم تفعيل الحملة');
  };

  const del = async (id) => {
    if (!confirm('هل أنت متأكد من حذف هذه الحملة؟')) return;
    await api.delete(`/api/AdminCampaigns/${id}`).catch(() => {});
    setCampaigns(p => p.filter(c => c.id !== id));
    showToast('🗑️ تم حذف الحملة');
  };

  const markerPos = form.latitude && form.longitude
    ? [Number(form.latitude), Number(form.longitude)]
    : null;

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="pg">
      {toast && <div className="toast">{toast}</div>}

      <div className="pg-head">
        <h1>📍 إدارة الحملات</h1>
        <p>إنشاء وتعديل وإدارة حملات التبرع</p>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '1rem' }}>
        <button className="btn-p" onClick={openNew}>+ إضافة حملة جديدة</button>
      </div>

      <div className="tcard">
        {campaigns.length === 0
          ? <div className="empty"><div className="empty-ico">📍</div>لا توجد حملات بعد</div>
          : (
            <table>
              <thead>
                <tr><th>العنوان</th><th>الموقع</th><th>البداية</th><th>النهاية</th><th>الإحداثيات</th><th>الحالة</th><th>إجراءات</th></tr>
              </thead>
              <tbody>
                {campaigns.map(c => (
                  <tr key={c.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                        {c.imageUrl ? <img src={c.imageUrl} alt="" style={{ width: 28, height: 28, borderRadius: 4, objectFit: 'cover' }} /> : '📍'}
                        <span style={{ fontWeight: 600, fontSize: '.85rem' }}>{c.title}</span>
                      </div>
                    </td>
                    <td style={{ fontSize: '.78rem' }}>{c.location}</td>
                    <td style={{ color: 'var(--muted)', fontSize: '.75rem' }}>{new Date(c.startDate).toLocaleDateString('ar-EG')}</td>
                    <td style={{ color: 'var(--muted)', fontSize: '.75rem' }}>{new Date(c.endDate).toLocaleDateString('ar-EG')}</td>
                    <td style={{ fontSize: '.7rem', color: 'var(--muted)', fontFamily: 'monospace' }}>{c.latitude}, {c.longitude}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '.5rem' }}>
                        <label className="toggle">
                          <input type="checkbox" checked={c.isActive} onChange={() => toggle(c)} />
                          <span className="tslider" />
                        </label>
                        <span style={{ fontSize: '.7rem', color: 'var(--muted)' }}>{c.isActive ? 'نشطة' : 'متوقفة'}</span>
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

      {/* ── Modal ── */}
      {modal && (
        <div className="modal-overlay" onClick={() => setModal(false)}>
          <div className="modal" style={{ maxWidth: 580 }} onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModal(false)}>×</button>
            <div className="modal-title">📍 {editing ? 'تعديل الحملة' : 'حملة جديدة'}</div>

            <form onSubmit={handleSave}>
              <div className="fgrid">
                <div className="fg">
                  <label className="fl">العنوان *</label>
                  <input className="fi" value={form.title} onChange={set('title')} required />
                </div>
                <div className="fg">
                  <label className="fl">اسم الموقع *</label>
                  <input className="fi" placeholder="ميدان التحرير — القاهرة" value={form.location} onChange={set('location')} required />
                </div>
              </div>

              <div className="fg">
                <label className="fl">الوصف</label>
                <textarea className="fi" rows={2} value={form.description} onChange={set('description')} />
              </div>

              {/* ── Location Picker ── */}
              <div className="fg">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '.5rem' }}>
                  <label className="fl" style={{ margin: 0 }}>الإحداثيات (Lat / Lng)</label>
                  <button
                    type="button" className="ab"
                    style={{ fontSize: '.72rem', borderColor: showMap ? 'var(--r)' : undefined, color: showMap ? 'var(--rg)' : undefined }}
                    onClick={() => setShowMap(p => !p)}
                  >
                    {showMap ? '▲ إخفاء الخريطة' : '🗺️ اختر من الخريطة'}
                  </button>
                </div>

                {/* يدوي */}
                <div className="fgrid">
                  <input type="hidden" value={form.latitude} onChange={set('latitude')} required />
                  <input type="hidden" value={form.longitude} onChange={set('longitude')} required />
                </div>

                {/* خريطة الاختيار */}
                {showMap && (
                  <div style={{ marginTop: '.6rem', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--bor)' }}>
                    <div style={{ background: 'rgba(200,16,46,.08)', padding: '.5rem .8rem', fontSize: '.72rem', color: 'var(--acc)' }}>
                      👆 اضغط على الخريطة لتحديد موقع الحملة
                    </div>
                    <MapContainer
                      center={markerPos ?? [30.0444, 31.2357]}
                      zoom={10}
                      style={{ height: 240, width: '100%' }}
                      scrollWheelZoom={true}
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

                {/* إحداثيات مختارة */}
                {form.latitude && form.longitude && (
                  <div style={{ marginTop: '.4rem', fontSize: '.72rem', color: '#4ade80', fontFamily: 'monospace' }}>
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

              <div className="fg">
                <label className="fl">صورة الحملة</label>
                <div className="upload-zone" onClick={() => document.getElementById('camp-img').click()}>
                  {form.imageUrl
                    ? <img src={form.imageUrl} alt="" style={{ width: 60, height: 60, objectFit: 'cover', borderRadius: 6 }} />
                    : <><div style={{ fontSize: '1.5rem' }}>🖼️</div><div style={{ fontSize: '.75rem', marginTop: '.3rem' }}>اضغط للرفع{uploading ? ' — جاري الرفع...' : ''}</div></>
                  }
                </div>
                <input id="camp-img" type="file" accept="image/*" style={{ display: 'none' }} onChange={handleUpload} />
              </div>

              <button className="btn-p submit" type="submit" disabled={saving}>
                {saving ? 'جاري الحفظ...' : editing ? 'حفظ التعديلات ✓' : 'إنشاء الحملة ✓'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}