import { useEffect, useState } from 'react';
import api from '../../services/api';
import { BLOOD_TYPES, DONATION_STATUS, DONATION_TYPE } from '../../context/AuthContext';

export default function DonorHistory() {
  const [donations, setDonations] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [filter,    setFilter]    = useState('all'); // all | pending | approved | rejected

  useEffect(() => {
    api.get('/api/donor/history')
      .then(r => setDonations(r.data))
      .finally(() => setLoading(false));
  }, []);

  const approved = donations.filter(d => d.status === 1).length;
  const pending  = donations.filter(d => d.status === 0).length;
  const rejected = donations.filter(d => d.status === 2).length;

  const filtered = filter === 'all'     ? donations
    : filter === 'approved' ? donations.filter(d => d.status === 1)
    : filter === 'pending'  ? donations.filter(d => d.status === 0)
    : donations.filter(d => d.status === 2);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="pg">
      {/* Header */}
      <div className="pg-head">
        <h1>📋 سجل تبرعاتي</h1>
        <p>كل تبرعاتك السابقة</p>
      </div>

      {/* Stat cards */}
      <div className="grid-4">
        <div className="scard" onClick={() => setFilter('all')} style={{ cursor: 'pointer', borderColor: filter === 'all' ? 'var(--r)' : undefined }}>
          <div className="scard-ico">🩸</div>
          <div className="scard-val">{donations.length}</div>
          <div className="scard-lbl">الإجمالي</div>
        </div>
        <div className="scard" onClick={() => setFilter('approved')} style={{ cursor: 'pointer', borderColor: filter === 'approved' ? '#22c55e' : undefined }}>
          <div className="scard-ico">✅</div>
          <div className="scard-val" style={{ color: '#4ade80' }}>{approved}</div>
          <div className="scard-lbl">مقبولة</div>
        </div>
        <div className="scard" onClick={() => setFilter('pending')} style={{ cursor: 'pointer', borderColor: filter === 'pending' ? '#f59e0b' : undefined }}>
          <div className="scard-ico">⏳</div>
          <div className="scard-val" style={{ color: '#fbbf24' }}>{pending}</div>
          <div className="scard-lbl">قيد المراجعة</div>
        </div>
        <div className="scard" onClick={() => setFilter('rejected')} style={{ cursor: 'pointer', borderColor: filter === 'rejected' ? '#ef4444' : undefined }}>
          <div className="scard-ico">❌</div>
          <div className="scard-val" style={{ color: '#f87171' }}>{rejected}</div>
          <div className="scard-lbl">مرفوضة</div>
        </div>
      </div>

      {/* Filter buttons */}
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {[
          { key: 'all',      label: 'الكل' },
          { key: 'approved', label: '✅ مقبولة' },
          { key: 'pending',  label: '⏳ قيد المراجعة' },
          { key: 'rejected', label: '❌ مرفوضة' },
        ].map(f => (
          <button
            key={f.key}
            className={`ab ${filter === f.key ? 'on' : ''}`}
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
          <div className="empty"><div className="empty-ico">📭</div>لا توجد تبرعات في هذا التصنيف</div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>التاريخ</th>
                <th>النوع</th>
                <th>فصيلة الدم</th>
                <th>الحالة</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((d, i) => (
                <tr key={d.id}>
                  <td style={{ color: 'var(--muted)' }}>{i + 1}</td>
                  <td>{new Date(d.donationDate).toLocaleDateString('ar-EG')}</td>
                  <td>{DONATION_TYPE[d.type]}</td>
                  <td><span className="blood">{BLOOD_TYPES[d.bloodType]}</span></td>
                  <td>
                    <span className={`b ${DONATION_STATUS[d.status]?.cls}`}>
                      {DONATION_STATUS[d.status]?.label}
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
