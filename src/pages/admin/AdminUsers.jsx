// src/pages/admin/AdminUsers.jsx
import { useEffect, useState, useCallback } from 'react';
import {
  useAuthFetch, StatCard, PageHead, Card,
  Table, Badge, Spinner, Empty, DASH_CSS,
} from './_shared';
import { A, ROLE_LABEL, ROLE_CLS, ROLE_ENUM, BLOOD_LABEL, ok } from './_shared';

const ROLES_OPTS = [
  { value:'all',      label:'الكل'       },
  { value:'0',        label:'أدمن'       },
  { value:'1',        label:'متبرعون'    },
  { value:'2',        label:'محتاجون'   },
];

export default function AdminUsers() {
  const authFetch = useAuthFetch();

  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('all');
  const [search,  setSearch]  = useState('');
  const [busy,    setBusy]    = useState(null); // userId جاري تعديله

  // change-role modal
  const [roleModal, setRoleModal] = useState(null); // { user }
  const [newRole,   setNewRole]   = useState('1');

  const load = useCallback(() => {
    setLoading(true);
    authFetch(A.users)
      .then(r => r?.ok ? r.json() : [])
      .then(d => setUsers(d ?? []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── disable / enable ─────────────────────────────────────
  const toggleActive = async (user) => {
    const endpoint = user.isActive ? A.disableUser(user.id) : A.enableUser(user.id);
    const label    = user.isActive ? 'تعطيل' : 'تفعيل';
    if (!ok(`هل تريد ${label} حساب ${user.fullName}؟`)) return;
    setBusy(user.id);
    const res = await authFetch(endpoint, { method: 'PUT' });
    if (res?.ok) setUsers(prev =>
      prev.map(u => u.id === user.id ? { ...u, isActive: !u.isActive } : u)
    );
    setBusy(null);
  };

  // ── delete ────────────────────────────────────────────────
  const deleteUser = async (user) => {
    if (!ok(`⚠️ هل تريد حذف حساب ${user.fullName} نهائياً؟`)) return;
    setBusy(user.id);
    const res = await authFetch(A.deleteUser(user.id), { method: 'DELETE' });
    if (res?.ok) setUsers(prev => prev.filter(u => u.id !== user.id));
    setBusy(null);
  };

  // ── change role ───────────────────────────────────────────
  const openRoleModal = (user) => {
    setRoleModal(user);
    setNewRole(String(user.role));
  };

  const submitChangeRole = async () => {
    if (!roleModal) return;
    setBusy(roleModal.id);
    const res = await authFetch(A.changeRole, {
      method: 'PUT',
      body: JSON.stringify({ userId: roleModal.id, newRole: Number(newRole) }),
    });
    if (res?.ok) {
      setUsers(prev => prev.map(u =>
        u.id === roleModal.id ? { ...u, role: Number(newRole) } : u
      ));
    }
    setBusy(null);
    setRoleModal(null);
  };

  // ── filter + search ───────────────────────────────────────
  const visible = users.filter(u => {
    const roleOk   = filter === 'all' || String(u.role) === filter;
    const searchOk = !search.trim() ||
      u.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase());
    return roleOk && searchOk;
  });

  const total    = users.length;
  const donors   = users.filter(u => u.role === 1).length;
  const receivers= users.filter(u => u.role === 2).length;
  const inactive = users.filter(u => !u.isActive).length;

  if (loading) return <div className="dash-root"><Spinner /></div>;

  return (
    <div className="dash-root" dir="rtl">
      <PageHead
        title="👥 إدارة المستخدمين"
        sub={`${total} مستخدم مسجّل`}
        api="GET /api/AdminUsers"
      />

      {/* Stats */}
      <div className="dash-stat-grid">
        <StatCard icon="👥" value={total}     label="إجمالي المستخدمين" />
        <StatCard icon="🩸" value={donors}    label="متبرعون" />
        <StatCard icon="🏥" value={receivers} label="محتاجون" />
        <StatCard icon="🚫" value={inactive}  label="حسابات معطّلة"
          sub={inactive > 0 ? `${inactive} معطّل` : undefined} subType="down" />
      </div>

      {/* Filters */}
      <Card>
        <div style={{ padding:'.8rem 1.1rem', display:'flex', gap:'.6rem', flexWrap:'wrap', alignItems:'center' }}>
          <input
            className="fi"
            placeholder="🔍 بحث بالاسم أو البريد..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ maxWidth:240, padding:'.4rem .8rem', fontSize:'.82rem' }}
          />
          <span style={{ fontSize:'.75rem', color:'var(--muted)', fontWeight:700 }}>الدور:</span>
          {ROLES_OPTS.map(f => (
            <button key={f.value} className="btn-sm"
              onClick={() => setFilter(f.value)}
              style={{
                background:  filter === f.value ? 'rgba(200,16,46,.15)' : 'none',
                borderColor: filter === f.value ? 'var(--r)' : 'var(--bor2)',
                color:       filter === f.value ? 'var(--rg)' : 'var(--muted)',
              }}
            >{f.label}</button>
          ))}
        </div>
      </Card>

      {/* Table */}
      <Card>
        {visible.length === 0
          ? <Empty icon="👥" text="لا توجد مستخدمون" />
          : (
            <Table
              cols={['الاسم','البريد','الدور','فصيلة الدم','الحالة','إجراءات']}
              rows={visible.map(u => (
                <tr key={u.id}>
                  <td style={{ fontWeight:700, fontSize:'.85rem' }}>{u.fullName}</td>
                  <td style={{ fontSize:'.78rem', color:'var(--muted)', direction:'ltr' }}>{u.email}</td>
                  <td>
                    <span className={`dash-badge ${ROLE_CLS[u.role] ?? 'b-y'}`}>
                      {ROLE_LABEL[u.role] ?? '—'}
                    </span>
                  </td>
                  <td>
                    {u.bloodType != null
                      ? <span className="blood-tag">{BLOOD_LABEL[u.bloodType] ?? '—'}</span>
                      : <span style={{ color:'var(--hint)' }}>—</span>
                    }
                  </td>
                  <td>
                    {u.isActive
                      ? <span className="dash-badge b-g">نشط</span>
                      : <span className="dash-badge b-r">معطّل</span>
                    }
                  </td>
                  <td>
                    <div style={{ display:'flex', gap:'.35rem', flexWrap:'wrap' }}>
                      {/* disable / enable */}
                      <button
                        className={`btn-sm ${u.isActive ? 'danger' : 'success'}`}
                        disabled={busy === u.id}
                        onClick={() => toggleActive(u)}
                      >
                        {busy === u.id ? '...' : u.isActive ? 'تعطيل' : 'تفعيل'}
                      </button>
                      {/* change role */}
                      <button className="btn-sm" onClick={() => openRoleModal(u)}>
                        تغيير الدور
                      </button>
                      {/* delete */}
                      <button
                        className="btn-sm danger"
                        disabled={busy === u.id}
                        onClick={() => deleteUser(u)}
                      >
                        حذف
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            />
          )
        }
      </Card>

      {/* ── Change Role Modal ── */}
      {roleModal && (
        <div style={{
          position:'fixed', inset:0, background:'rgba(0,0,0,.65)',
          zIndex:300, display:'flex', alignItems:'center', justifyContent:'center',
          padding:'1rem',
        }}>
          <div style={{
            background:'var(--bg2)', border:'1px solid var(--bor)',
            borderRadius:16, padding:'2rem', maxWidth:380, width:'100%',
          }}>
            <h3 style={{ fontSize:'1rem', fontWeight:800, marginBottom:'1rem' }}>
              🔄 تغيير دور: {roleModal.fullName}
            </h3>
            <div className="fg">
              <label className="fl">الدور الجديد</label>
              <select className="fi" value={newRole} onChange={e => setNewRole(e.target.value)}>
                <option value="0">أدمن</option>
                <option value="1">متبرع</option>
                <option value="2">محتاج دم</option>
              </select>
            </div>
            <div style={{ display:'flex', gap:'.5rem', marginTop:'.5rem' }}>
              <button className="btn-p" onClick={submitChangeRole} disabled={busy === roleModal.id}>
                {busy === roleModal.id ? '...' : 'تأكيد'}
              </button>
              <button className="btn-g" onClick={() => setRoleModal(null)}>إلغاء</button>
            </div>
          </div>
        </div>
      )}

      <style>{DASH_CSS + `
        .b-p { background:rgba(168,85,247,.12); color:#c084fc; border:1px solid rgba(168,85,247,.25); }
      `}</style>
    </div>
  );
}