import { useEffect, useState } from 'react';
import api from '../../services/api';
import { BLOOD_TYPES, REQUEST_STATUS } from '../../context/AuthContext';

export default function AdminRequests() {
  const [requests, setRequests] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState('all');
  const [toast,    setToast]    = useState('');

  useEffect(() => {
    api.get('/api/AdminBloodRequests').then(r => setRequests(r.data)).finally(() => setLoading(false));
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2200); };

  const updateStatus = async (id, status) => {
    await api.put(`/api/AdminBloodRequests/${id}/status`, { status }).catch(() => {});
    setRequests(p => p.map(r => r.id === id ? { ...r, status } : r));
    showToast(status === 1 ? '✅ تمت الموافقة' : '❌ تم الرفض');
  };

  const del = async (id) => {
    if (!confirm('هل أنت متأكد من حذف هذا الطلب؟')) return;
    await api.delete(`/api/AdminBloodRequests/${id}`).catch(() => {});
    setRequests(p => p.filter(r => r.id !== id));
    showToast('🗑️ تم حذف الطلب');
  };

  const filtered = filter === 'all'    ? requests
    : filter === 'pending'  ? requests.filter(r => r.status === 0)
    : filter === 'urgent'   ? requests.filter(r => r.isUrgent)
    : requests.filter(r => r.status === Number(filter));

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="pg">
      {toast && <div className="toast">{toast}</div>}

      <div className="pg-head">
        <h1>🆘 إدارة طلبات الدم</h1>
        <p>مراجعة وإدارة طلبات الدم من المرضى</p>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {[
          { key: 'all',    label: 'الكل' },
          { key: 'pending', label: '⏳ معلّقة' },
          { key: 'urgent',  label: '🚨 عاجلة' },
          { key: '1',       label: '✅ مقبولة' },
          { key: '2',       label: '❌ مرفوضة' },
          { key: '3',       label: '🏁 مكتملة' },
        ].map(f => (
          <button key={f.key} className="ab"
            style={{ borderColor: filter === f.key ? 'var(--r)' : undefined, color: filter === f.key ? 'var(--rg)' : undefined }}
            onClick={() => setFilter(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      <div className="tcard">
        <div className="tcard-hd">
          <span className="ttitle">طلبات الدم ({filtered.length})</span>
        </div>
        {filtered.length === 0
          ? <div className="empty"><div className="empty-ico">📭</div>لا توجد طلبات</div>
          : (
            <table>
              <thead>
                <tr>
                  <th>المريض</th><th>فصيلة الدم</th><th>الكمية</th>
                  <th>المستشفى</th><th>المدينة</th><th>عاجل</th>
                  <th>التاريخ</th><th>الحالة</th><th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.receiverName}</td>
                    <td><span className="blood">{BLOOD_TYPES[r.bloodType]}</span></td>
                    <td>{r.quantity} وحدة</td>
                    <td style={{ fontSize: '.78rem' }}>{r.hospitalName}</td>
                    <td style={{ fontSize: '.78rem' }}>{r.city}</td>
                    <td>{r.isUrgent ? <span className="b b-r">🚨 نعم</span> : <span style={{ color: 'var(--muted)' }}>—</span>}</td>
                    <td style={{ color: 'var(--muted)', fontSize: '.75rem' }}>{new Date(r.createdAt).toLocaleDateString('ar-EG')}</td>
                    <td><span className={`b ${REQUEST_STATUS[r.status]?.cls}`}>{REQUEST_STATUS[r.status]?.label}</span></td>
                    <td>
                      <div className="ab-row">
                        {r.status === 0 && <>
                          <button className="ab gr" onClick={() => updateStatus(r.id, 1)}>موافقة</button>
                          <button className="ab rd" onClick={() => updateStatus(r.id, 2)}>رفض</button>
                        </>}
                        {r.status === 1 && <button className="ab" onClick={() => updateStatus(r.id, 3)}>مكتمل</button>}
                        <button className="ab rd" onClick={() => del(r.id)}>حذف</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )
        }
      </div>
    </div>
  );
}
