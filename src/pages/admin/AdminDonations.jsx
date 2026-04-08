// src/pages/admin/AdminDonations.jsx
import { useEffect, useState, useCallback } from 'react';
import {
  useAuthFetch, StatCard, PageHead, Card,
  Table, Badge, Spinner, Empty, DASH_CSS,
} from './_shared';
import { A, DON_STATUS, DON_TYPE, BLOOD_LABEL, ok } from './_shared';

const FILTERS = [
  { value:'all', label:'الكل'         },
  { value:'0',   label:'معلّقة'       },
  { value:'1',   label:'مقبولة'       },
  { value:'2',   label:'مرفوضة'      },
];

export default function AdminDonations() {
  const authFetch = useAuthFetch();

  const [donations, setDonations] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [filter,    setFilter]    = useState('0'); // ابدأ بالمعلّقة
  const [busy,      setBusy]      = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    authFetch(A.donations)
      .then(r => r?.ok ? r.json() : [])
      .then(d => setDonations(d ?? []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const approve = async (id) => {
    if (!ok('هل تريد قبول هذا التبرع؟')) return;
    setBusy(id);
    const res = await authFetch(A.approveDon(id), { method: 'PUT' });
    if (res?.ok) setDonations(prev =>
      prev.map(d => d.id === id ? { ...d, status: 1 } : d)
    );
    setBusy(null);
  };

  const reject = async (id) => {
    if (!ok('هل تريد رفض هذا التبرع؟')) return;
    setBusy(id);
    const res = await authFetch(A.rejectDon(id), { method: 'PUT' });
    if (res?.ok) setDonations(prev =>
      prev.map(d => d.id === id ? { ...d, status: 2 } : d)
    );
    setBusy(null);
  };

  const visible = filter === 'all'
    ? donations
    : donations.filter(d => String(d.status) === filter);

  const pending  = donations.filter(d => d.status === 0).length;
  const approved = donations.filter(d => d.status === 1).length;
  const rejected = donations.filter(d => d.status === 2).length;

  if (loading) return <div className="dash-root"><Spinner /></div>;

  return (
    <div className="dash-root" dir="rtl">
      <PageHead
        title="🩸 إدارة التبرعات"
        sub="مراجعة وقبول أو رفض التبرعات"
        api="GET /api/AdminDonations"
      />

      <div className="dash-stat-grid">
        <StatCard icon="💉" value={donations.length} label="إجمالي التبرعات" />
        <StatCard icon="⏳" value={pending}           label="معلّقة"
          sub={pending > 0 ? 'تحتاج مراجعة' : undefined} subType="down" />
        <StatCard icon="✅" value={approved}          label="مقبولة" />
        <StatCard icon="❌" value={rejected}          label="مرفوضة" />
      </div>

      {/* Filters */}
      <Card>
        <div style={{ padding:'.8rem 1.1rem', display:'flex', gap:'.5rem', flexWrap:'wrap', alignItems:'center' }}>
          <span style={{ fontSize:'.75rem', color:'var(--muted)', fontWeight:700 }}>الحالة:</span>
          {FILTERS.map(f => (
            <button key={f.value} className="btn-sm"
              onClick={() => setFilter(f.value)}
              style={{
                background:  filter === f.value ? 'rgba(200,16,46,.15)' : 'none',
                borderColor: filter === f.value ? 'var(--r)' : 'var(--bor2)',
                color:       filter === f.value ? 'var(--rg)' : 'var(--muted)',
              }}
            >{f.label} {f.value === '0' && pending > 0 ? `(${pending})` : ''}</button>
          ))}
        </div>
      </Card>

      <Card>
        {visible.length === 0
          ? <Empty icon="🩸" text="لا توجد تبرعات في هذه الحالة" />
          : (
            <Table
              cols={['المتبرع','النوع','فصيلة الدم','التاريخ','الحالة','إجراءات']}
              rows={visible.map(d => (
                <tr key={d.id}>
                  <td style={{ fontWeight:700, fontSize:'.85rem' }}>
                    {d.donorName ?? d.donor?.fullName ?? '—'}
                  </td>
                  <td>{DON_TYPE[d.type] ?? '—'}</td>
                  <td><span className="blood-tag">{BLOOD_LABEL[d.bloodType] ?? '—'}</span></td>
                  <td style={{ fontSize:'.78rem', color:'var(--muted)', whiteSpace:'nowrap' }}>
                    {new Date(d.donationDate).toLocaleDateString('ar-EG', { day:'numeric', month:'long', year:'numeric' })}
                  </td>
                  <td><Badge {...(DON_STATUS[d.status] ?? { cls:'b-y', label:'—' })} /></td>
                  <td>
                    {d.status === 0 ? (
                      <div style={{ display:'flex', gap:'.35rem' }}>
                        <button className="btn-sm success" disabled={busy === d.id} onClick={() => approve(d.id)}>
                          {busy === d.id ? '...' : '✓ قبول'}
                        </button>
                        <button className="btn-sm danger" disabled={busy === d.id} onClick={() => reject(d.id)}>
                          {busy === d.id ? '...' : '✗ رفض'}
                        </button>
                      </div>
                    ) : (
                      <span style={{ fontSize:'.75rem', color:'var(--hint)' }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            />
          )
        }
      </Card>

      <style>{DASH_CSS}</style>
    </div>
  );
}