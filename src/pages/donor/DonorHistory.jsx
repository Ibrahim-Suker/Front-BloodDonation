// src/pages/donor/DonorHistory.jsx
import { useEffect, useState } from 'react';
import { useAuth, BLOOD_TYPES, DONATION_STATUS, DONATION_TYPE } from '../../context/AuthContext';
import { useAuthFetch, StatCard, PageHead, Card, Table, Badge, Spinner, Empty, DASH_CSS } from './_shared';

const STATUS_FILTER = [
  { value: 'all', label: 'الكل' },
  { value: '0',   label: 'قيد المراجعة' },
  { value: '1',   label: 'مقبولة' },
  { value: '2',   label: 'مرفوضة' },
];

export default function DonorHistory() {
  const { user }  = useAuth();
  const authFetch = useAuthFetch();

  const [donations, setDonations] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [filter,    setFilter]    = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    authFetch('/api/donor/history')
      .then(res => res?.ok ? res.json() : [])
      .then(data => setDonations(data ?? []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = donations.filter(d => {
    const statusOk = filter     === 'all' || String(d.status) === filter;
    const typeOk   = typeFilter === 'all' || String(d.type)   === typeFilter;
    return statusOk && typeOk;
  });

  const approved  = donations.filter(d => d.status === 1).length;
  const pending   = donations.filter(d => d.status === 0).length;
  const rejected  = donations.filter(d => d.status === 2).length;

  if (loading) return <div className="dash-root"><Spinner /></div>;

  return (
    <div className="dash-root" dir="rtl">
      <PageHead
        title="📋 سجل التبرعات"
        sub="كل تبرعاتك السابقة ومراحل مراجعتها"
      />

      {/* Stats */}
      <div className="dash-stat-grid">
        <StatCard icon="🩸" value={donations.length} label="إجمالي التبرعات" />
        <StatCard icon="✅" value={approved}          label="مقبولة" />
        <StatCard icon="⏳" value={pending}           label="قيد المراجعة" />
        <StatCard icon="❌" value={rejected}          label="مرفوضة" />
      </div>

      {/* Filters */}
      <Card>
        <div style={{ padding:'.8rem 1.1rem', display:'flex', gap:'.5rem', flexWrap:'wrap', alignItems:'center' }}>
          <span style={{ fontSize:'.75rem', color:'var(--muted)', fontWeight:700, marginLeft:'.5rem' }}>الحالة:</span>
          {STATUS_FILTER.map(f => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className="btn-sm"
              style={{
                background:  filter === f.value ? 'rgba(200,16,46,.15)' : 'none',
                borderColor: filter === f.value ? 'var(--r)' : 'var(--bor2)',
                color:       filter === f.value ? 'var(--rg)' : 'var(--muted)',
              }}
            >
              {f.label}
            </button>
          ))}
          <span style={{ fontSize:'.75rem', color:'var(--muted)', fontWeight:700, margin:'0 .5rem' }}>النوع:</span>
          {[{value:'all',label:'الكل'},{value:'0',label:'دم كامل'},{value:'1',label:'بلازما'}].map(f => (
            <button
              key={f.value}
              onClick={() => setTypeFilter(f.value)}
              className="btn-sm"
              style={{
                background:  typeFilter === f.value ? 'rgba(200,16,46,.15)' : 'none',
                borderColor: typeFilter === f.value ? 'var(--r)' : 'var(--bor2)',
                color:       typeFilter === f.value ? 'var(--rg)' : 'var(--muted)',
              }}
            >
              {f.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Table */}
      <Card>
        {filtered.length === 0
          ? <Empty icon="📭" text="لا توجد تبرعات تطابق الفلتر المحدد" />
          : (
            <Table
              cols={['#', 'التاريخ', 'النوع', 'فصيلة الدم', 'الحالة', 'تمت الموافقة من']}
              rows={filtered.map((d, i) => (
                <tr key={d.id}>
                  <td style={{ color:'var(--hint)', fontSize:'.75rem' }}>{i + 1}</td>
                  <td>
                    {new Date(d.donationDate).toLocaleDateString('ar-EG', {
                      day:'numeric', month:'long', year:'numeric',
                    })}
                  </td>
                  <td>{DONATION_TYPE[d.type] ?? '—'}</td>
                  <td><span className="blood-tag">{BLOOD_TYPES[d.bloodType] ?? '—'}</span></td>
                  <td><Badge {...(DONATION_STATUS[d.status] ?? { cls:'b-y', label:'غير معروف' })} /></td>
                  <td style={{ color:'var(--muted)', fontSize:'.78rem' }}>
                    {d.approvedByAdminId ? '✓ الإدارة' : '—'}
                  </td>
                </tr>
              ))}
              empty="لا توجد بيانات"
            />
          )
        }
      </Card>

      <style>{DASH_CSS}</style>
    </div>
  );
}