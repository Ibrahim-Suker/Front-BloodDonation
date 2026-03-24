import { useEffect, useState } from 'react';
import api from '../../services/api';
import { BLOOD_TYPES, REQUEST_STATUS } from '../../context/AuthContext';

export default function ReceiverRequests() {
  const [requests, setRequests] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState('all');

  useEffect(() => {
    api.get('/api/receiver/my-requests')
      .then(r => setRequests(r.data))
      .finally(() => setLoading(false));
  }, []);

  const total     = requests.length;
  const completed = requests.filter(r => r.status === 3).length;
  const pending   = requests.filter(r => r.status === 0).length;
  const urgent    = requests.filter(r => r.isUrgent).length;

  const filtered = filter === 'all'     ? requests
    : filter === 'pending'   ? requests.filter(r => r.status === 0)
    : filter === 'completed' ? requests.filter(r => r.status === 3)
    : filter === 'urgent'    ? requests.filter(r => r.isUrgent)
    : requests;

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="pg">
      <div className="pg-head">
        <h1>📋 جميع طلباتي</h1>
        <p>كل طلبات الدم التي أرسلتها</p>
      </div>

      {/* Stats */}
      <div className="grid-4">
        <div className="scard" onClick={() => setFilter('all')} style={{ cursor: 'pointer', borderColor: filter === 'all' ? 'var(--r)' : undefined }}>
          <div className="scard-ico">📝</div>
          <div className="scard-val">{total}</div>
          <div className="scard-lbl">الإجمالي</div>
        </div>
        <div className="scard" onClick={() => setFilter('pending')} style={{ cursor: 'pointer', borderColor: filter === 'pending' ? '#f59e0b' : undefined }}>
          <div className="scard-ico">⏳</div>
          <div className="scard-val" style={{ color: '#fbbf24' }}>{pending}</div>
          <div className="scard-lbl">معلّقة</div>
        </div>
        <div className="scard" onClick={() => setFilter('completed')} style={{ cursor: 'pointer', borderColor: filter === 'completed' ? '#22c55e' : undefined }}>
          <div className="scard-ico">✅</div>
          <div className="scard-val" style={{ color: '#4ade80' }}>{completed}</div>
          <div className="scard-lbl">مكتملة</div>
        </div>
        <div className="scard" onClick={() => setFilter('urgent')} style={{ cursor: 'pointer', borderColor: filter === 'urgent' ? '#ef4444' : undefined }}>
          <div className="scard-ico">🚨</div>
          <div className="scard-val" style={{ color: '#f87171' }}>{urgent}</div>
          <div className="scard-lbl">عاجلة</div>
        </div>
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {[
          { key: 'all',       label: 'الكل' },
          { key: 'pending',   label: '⏳ معلّقة' },
          { key: 'completed', label: '✅ مكتملة' },
          { key: 'urgent',    label: '🚨 عاجلة' },
        ].map(f => (
          <button
            key={f.key}
            className="ab"
            style={{ borderColor: filter === f.key ? 'var(--r)' : undefined, color: filter === f.key ? 'var(--rg)' : undefined }}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="tcard">
        {filtered.length === 0 ? (
          <div className="empty"><div className="empty-ico">📭</div>لا توجد طلبات في هذا التصنيف</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>التاريخ</th>
                <th>فصيلة الدم</th>
                <th>الكمية</th>
                <th>المستشفى</th>
                <th>المدينة</th>
                <th>عاجل</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r, i) => (
                <tr key={r.id}>
                  <td style={{ color: 'var(--muted)' }}>{i + 1}</td>
                  <td>{new Date(r.createdAt).toLocaleDateString('ar-EG')}</td>
                  <td><span className="blood">{BLOOD_TYPES[r.bloodType]}</span></td>
                  <td>{r.quantity} وحدة</td>
                  <td style={{ fontSize: '.78rem' }}>{r.hospitalName}</td>
                  <td style={{ fontSize: '.78rem' }}>{r.city}</td>
                  <td>{r.isUrgent ? <span className="b b-r">🚨 نعم</span> : '—'}</td>
                  <td>
                    <span className={`b ${REQUEST_STATUS[r.status]?.cls}`}>
                      {REQUEST_STATUS[r.status]?.label}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
