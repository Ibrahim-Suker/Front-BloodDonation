import { useEffect, useState } from 'react';
import api from '../../services/api';
import { BLOOD_TYPES, DONATION_STATUS, DONATION_TYPE } from '../../context/AuthContext';

export default function AdminDonations() {
  const [donations, setDonations] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [filter,    setFilter]    = useState('all');
  const [toast,     setToast]     = useState('');

  useEffect(() => {
    api.get('/api/AdminDonations').then(r => setDonations(r.data)).finally(() => setLoading(false));
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2200); };

  const approve = async (id) => {
    await api.put(`/api/AdminDonations/${id}/approve`).catch(() => {});
    setDonations(p => p.map(d => d.id === id ? { ...d, status: 1 } : d));
    showToast('✅ تمت الموافقة على التبرع');
  };
  const reject = async (id) => {
    await api.put(`/api/AdminDonations/${id}/reject`).catch(() => {});
    setDonations(p => p.map(d => d.id === id ? { ...d, status: 2 } : d));
    showToast('❌ تم رفض التبرع');
  };

  const pending  = donations.filter(d => d.status === 0).length;
  const approved = donations.filter(d => d.status === 1).length;
  const rejected = donations.filter(d => d.status === 2).length;

  const filtered = filter === 'all'      ? donations
    : filter === 'pending'  ? donations.filter(d => d.status === 0)
    : filter === 'approved' ? donations.filter(d => d.status === 1)
    : donations.filter(d => d.status === 2);

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="pg">
      {toast && <div className="toast">{toast}</div>}

      <div className="pg-head">
        <h1>🩸 إدارة التبرعات</h1>
        <p>مراجعة وقبول أو رفض طلبات التبرع</p>
      </div>

      <div className="grid-4">
        {[
          { val: donations.length, lbl: 'الإجمالي',       key: 'all',      color: undefined },
          { val: pending,          lbl: 'معلّقة',          key: 'pending',  color: '#fbbf24' },
          { val: approved,         lbl: 'مقبولة',          key: 'approved', color: '#4ade80' },
          { val: rejected,         lbl: 'مرفوضة',          key: 'rejected', color: '#f87171' },
        ].map(s => (
          <div key={s.key} className="scard" style={{ cursor: 'pointer', borderColor: filter === s.key ? 'var(--r)' : undefined }}
            onClick={() => setFilter(s.key)}>
            <div className="scard-val" style={{ color: s.color }}>{s.val}</div>
            <div className="scard-lbl">{s.lbl}</div>
          </div>
        ))}
      </div>

      <div className="tcard">
        <div className="tcard-hd">
          <span className="ttitle">التبرعات ({filtered.length})</span>
          <div style={{ display: 'flex', gap: '.4rem' }}>
            {['all','pending','approved','rejected'].map(f => (
              <button key={f} className="ab"
                style={{ borderColor: filter === f ? 'var(--r)' : undefined, color: filter === f ? 'var(--rg)' : undefined }}
                onClick={() => setFilter(f)}>
                {{ all: 'الكل', pending: '⏳ معلّقة', approved: '✅ مقبولة', rejected: '❌ مرفوضة' }[f]}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0
          ? <div className="empty"><div className="empty-ico">📭</div>لا توجد تبرعات في هذا التصنيف</div>
          : (
            <table>
              <thead>
                <tr><th>المتبرع</th><th>النوع</th><th>فصيلة الدم</th><th>التاريخ</th><th>الحالة</th><th>إجراء</th></tr>
              </thead>
              <tbody>
                {filtered.map(d => (
                  <tr key={d.id}>
                    <td style={{ fontWeight: 600 }}>{d.donorName}</td>
                    <td>{DONATION_TYPE[d.type]}</td>
                    <td><span className="blood">{BLOOD_TYPES[d.bloodType]}</span></td>
                    <td style={{ color: 'var(--muted)', fontSize: '.75rem' }}>{new Date(d.donationDate).toLocaleDateString('ar-EG')}</td>
                    <td><span className={`b ${DONATION_STATUS[d.status]?.cls}`}>{DONATION_STATUS[d.status]?.label}</span></td>
                    <td>
                      <div className="ab-row">
                        {d.status === 0 && <>
                          <button className="ab gr" onClick={() => approve(d.id)}>✓ قبول</button>
                          <button className="ab rd" onClick={() => reject(d.id)}>✗ رفض</button>
                        </>}
                        {d.status !== 0 && <span style={{ color: 'var(--muted)', fontSize: '.75rem' }}>—</span>}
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
