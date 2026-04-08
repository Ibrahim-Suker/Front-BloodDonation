// src/pages/admin/AdminRequests.jsx
import { useEffect, useState, useCallback } from 'react';
import {
  useAuthFetch, StatCard, PageHead, Card,
  Table, Badge, Spinner, Empty, DASH_CSS,
} from './_shared';
import { A, REQ_STATUS, BLOOD_LABEL, ok } from './_shared';

// RequestStatus enum: 0=Pending 1=Approved 2=Rejected 3=Completed
const STATUS_OPTS = [
  { value:'all', label:'الكل'         },
  { value:'0',   label:'معلّقة'       },
  { value:'1',   label:'معتمدة'       },
  { value:'2',   label:'مرفوضة'      },
  { value:'3',   label:'مكتملة'       },
];

export default function AdminRequests() {
  const authFetch = useAuthFetch();

  const [requests, setRequests] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [filter,   setFilter]   = useState('0');
  const [busy,     setBusy]     = useState(null);

  // status modal
  const [modal,     setModal]     = useState(null);
  const [newStatus, setNewStatus] = useState('1');

  const load = useCallback(() => {
    setLoading(true);
    authFetch(A.requests)
      .then(r => r?.ok ? r.json() : [])
      .then(d => setRequests(d ?? []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const deleteReq = async (r) => {
    if (!ok(`هل تريد حذف الطلب لـ ${r.receiverName ?? 'المريض'}؟`)) return;
    setBusy(r.id);
    const res = await authFetch(A.deleteReq(r.id), { method: 'DELETE' });
    if (res?.ok) setRequests(prev => prev.filter(x => x.id !== r.id));
    setBusy(null);
  };

  const openModal = (r) => {
    setModal(r);
    setNewStatus(String(r.status));
  };

  const submitStatus = async () => {
    if (!modal) return;
    setBusy(modal.id);
    const res = await authFetch(A.updateReqStatus(modal.id), {
      method: 'PUT',
      body: JSON.stringify({ status: Number(newStatus) }),
    });
    if (res?.ok) setRequests(prev =>
      prev.map(r => r.id === modal.id ? { ...r, status: Number(newStatus) } : r)
    );
    setBusy(null);
    setModal(null);
  };

  const visible  = filter === 'all' ? requests : requests.filter(r => String(r.status) === filter);
  const pending  = requests.filter(r => r.status === 0).length;
  const urgent   = requests.filter(r => r.isUrgent && r.status === 0).length;
  const approved = requests.filter(r => r.status === 1).length;
  const done     = requests.filter(r => r.status === 3).length;

  if (loading) return <div className="dash-root"><Spinner /></div>;

  return (
    <div className="dash-root" dir="rtl">
      <PageHead
        title="🆘 إدارة طلبات الدم"
        sub="مراجعة وتحديث حالة طلبات الدم"
        api="GET /api/AdminBloodRequests"
      />

      <div className="dash-stat-grid">
        <StatCard icon="📋" value={requests.length} label="إجمالي الطلبات" />
        <StatCard icon="⏳" value={pending}  label="معلّقة"
          sub={pending > 0 ? 'تحتاج مراجعة' : undefined} subType="down" />
        <StatCard icon="🚨" value={urgent}   label="عاجلة نشطة"
          sub={urgent > 0 ? 'عاجل!' : undefined} subType="down" />
        <StatCard icon="✅" value={approved} label="معتمدة" />
        <StatCard icon="🏁" value={done}     label="مكتملة" />
      </div>

      {/* Filters */}
      <Card>
        <div style={{ padding:'.8rem 1.1rem', display:'flex', gap:'.5rem', flexWrap:'wrap', alignItems:'center' }}>
          <span style={{ fontSize:'.75rem', color:'var(--muted)', fontWeight:700 }}>الحالة:</span>
          {STATUS_OPTS.map(f => (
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
          ? <Empty icon="📋" text="لا توجد طلبات في هذه الحالة" />
          : (
            <Table
              cols={['المريض','فصيلة الدم','الكمية','المستشفى','المدينة','عاجل','الحالة','إجراءات']}
              rows={visible.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight:700, fontSize:'.85rem' }}>
                    {r.receiverName ?? r.receiver?.fullName ?? '—'}
                  </td>
                  <td><span className="blood-tag">{BLOOD_LABEL[r.bloodType] ?? '—'}</span></td>
                  <td>{r.quantity} وحدة</td>
                  <td style={{ fontSize:'.82rem' }}>{r.hospitalName}</td>
                  <td style={{ fontSize:'.82rem', color:'var(--muted)' }}>{r.city}</td>
                  <td>
                    {r.isUrgent
                      ? <span className="dash-badge b-r">🚨 نعم</span>
                      : <span style={{ color:'var(--hint)', fontSize:'.75rem' }}>—</span>}
                  </td>
                  <td><Badge {...(REQ_STATUS[r.status] ?? { cls:'b-y', label:'—' })} /></td>
                  <td>
                    <div style={{ display:'flex', gap:'.35rem' }}>
                      <button className="btn-sm" onClick={() => openModal(r)}>
                        تغيير الحالة
                      </button>
                      <button className="btn-sm danger" disabled={busy === r.id}
                        onClick={() => deleteReq(r)}>
                        {busy === r.id ? '...' : 'حذف'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            />
          )
        }
      </Card>

      {/* ── Status Modal ── */}
      {modal && (
        <div style={{
          position:'fixed', inset:0, background:'rgba(0,0,0,.65)',
          zIndex:300, display:'flex', alignItems:'center', justifyContent:'center', padding:'1rem',
        }}>
          <div style={{
            background:'var(--bg2)', border:'1px solid var(--bor)',
            borderRadius:16, padding:'2rem', maxWidth:360, width:'100%',
          }}>
            <h3 style={{ fontSize:'1rem', fontWeight:800, marginBottom:'.4rem' }}>
              🔄 تحديث الحالة
            </h3>
            <p style={{ fontSize:'.82rem', color:'var(--muted)', marginBottom:'1.1rem' }}>
              طلب: <strong>{modal.receiverName ?? '—'}</strong> —{' '}
              <span className="blood-tag">{BLOOD_LABEL[modal.bloodType] ?? '—'}</span>
            </p>
            <div className="fg">
              <label className="fl">الحالة الجديدة</label>
              <select className="fi" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                <option value="0">معلّق (Pending)</option>
                <option value="1">معتمد (Approved)</option>
                <option value="2">مرفوض (Rejected)</option>
                <option value="3">مكتمل (Completed)</option>
              </select>
            </div>
            <div style={{ display:'flex', gap:'.5rem', marginTop:'.5rem' }}>
              <button className="btn-p" onClick={submitStatus} disabled={busy === modal.id}>
                {busy === modal.id ? '...' : 'تأكيد'}
              </button>
              <button className="btn-g" onClick={() => setModal(null)}>إلغاء</button>
            </div>
            <p style={{ fontSize:'.68rem', color:'var(--hint)', marginTop:'.7rem', fontFamily:'monospace' }}>
              PUT /api/AdminBloodRequests/{modal.id}/status
            </p>
          </div>
        </div>
      )}

      <style>{DASH_CSS}</style>
    </div>
  );
}