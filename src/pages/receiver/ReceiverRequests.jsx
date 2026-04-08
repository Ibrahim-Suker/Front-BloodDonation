// src/pages/receiver/ReceiverRequests.jsx
import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { BLOOD_TYPES, REQUEST_STATUS } from '../../context/AuthContext';
import { useAuthFetch, StatCard, PageHead, Card, Table, Badge, Spinner, Empty, DASH_CSS } from '../donor/_shared';

const STATUS_FILTERS = [
  { value:'all', label:'الكل' },
  { value:'0',   label:'قيد الانتظار' },
  { value:'1',   label:'معتمد' },
  { value:'2',   label:'مرفوض' },
  { value:'3',   label:'مكتمل' },
];

export default function ReceiverRequests() {
  const authFetch = useAuthFetch();

  const [requests, setRequests] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState('all');
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(() => {
    authFetch('/api/receiver/my-requests')
      .then(res => res?.ok ? res.json() : [])
      .then(data => setRequests(data ?? []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الطلب؟')) return;
    setDeleting(id);
    const res = await authFetch(`/api/receiver/my-requests/${id}`, { method: 'DELETE' });
    if (res?.ok) setRequests(prev => prev.filter(r => r.id !== id));
    setDeleting(null);
  };

  const filtered = filter === 'all'
    ? requests
    : requests.filter(r => String(r.status) === filter);

  const total     = requests.length;
  const pending   = requests.filter(r => r.status === 0).length;
  const approved  = requests.filter(r => r.status === 1).length;
  const completed = requests.filter(r => r.status === 3).length;

  if (loading) return <div className="dash-root"><Spinner /></div>;

  return (
    <div className="dash-root" dir="rtl">
      <PageHead
        title="📋 طلباتي"
        sub="كل طلبات الدم التي أرسلتها"
      >
        <Link to="/receiver/request" className="btn-p" style={{ textDecoration:'none' }}>
          ➕ طلب جديد
        </Link>
      </PageHead>

      {/* Stats */}
      <div className="dash-stat-grid">
        <StatCard icon="📝" value={total}     label="إجمالي الطلبات" />
        <StatCard icon="⏳" value={pending}   label="قيد الانتظار" />
        <StatCard icon="✅" value={approved}  label="معتمدة" />
        <StatCard icon="🏁" value={completed} label="مكتملة" />
      </div>

      {/* Filters */}
      <Card>
        <div style={{ padding:'.8rem 1.1rem', display:'flex', gap:'.5rem', flexWrap:'wrap', alignItems:'center' }}>
          <span style={{ fontSize:'.75rem', color:'var(--muted)', fontWeight:700 }}>الحالة:</span>
          {STATUS_FILTERS.map(f => (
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
        </div>
      </Card>

      {/* Table */}
      <Card>
        {filtered.length === 0
          ? <Empty icon="📭" text={requests.length === 0 ? 'لم ترسل أي طلب حتى الآن' : 'لا توجد طلبات تطابق الفلتر'} />
          : (
            <Table
              cols={['#', 'فصيلة الدم', 'الكمية', 'المستشفى', 'المدينة', 'عاجل', 'التاريخ', 'الحالة', 'إجراء']}
              rows={filtered.map((r, i) => (
                <tr key={r.id}>
                  <td style={{ color:'var(--hint)', fontSize:'.75rem' }}>{i + 1}</td>
                  <td><span className="blood-tag">{BLOOD_TYPES[r.bloodType] ?? '—'}</span></td>
                  <td>{r.quantity} وحدة</td>
                  <td style={{ fontSize:'.82rem' }}>{r.hospitalName}</td>
                  <td style={{ fontSize:'.82rem', color:'var(--muted)' }}>{r.city}</td>
                  <td>
                    {r.isUrgent
                      ? <span className="dash-badge b-r">🚨 نعم</span>
                      : <span style={{ color:'var(--hint)' }}>—</span>}
                  </td>
                  <td style={{ fontSize:'.78rem', color:'var(--muted)', whiteSpace:'nowrap' }}>
                    {new Date(r.createdAt).toLocaleDateString('ar-EG', { day:'numeric', month:'long', year:'numeric' })}
                  </td>
                  <td><Badge {...(REQUEST_STATUS[r.status] ?? { cls:'b-y', label:'—' })} /></td>
                  <td>
                    {/* يمكن حذف الطلب فقط لو status = Pending */}
                    {r.status === 0 ? (
                      <button
                        className="btn-sm danger"
                        disabled={deleting === r.id}
                        onClick={() => handleDelete(r.id)}
                      >
                        {deleting === r.id ? '...' : 'حذف'}
                      </button>
                    ) : (
                      <span style={{ color:'var(--hint)', fontSize:'.75rem' }}>—</span>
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