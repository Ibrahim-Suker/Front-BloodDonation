import { useEffect, useState } from 'react';
import api from '../../services/api';
import { BLOOD_TYPES, ROLE_LABELS } from '../../context/AuthContext';

export default function AdminUsers() {
  const [users,   setUsers]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState('');
  const [roleF,   setRoleF]   = useState('all');
  const [toast,   setToast]   = useState('');

  useEffect(() => {
    api.get('/api/AdminUsers').then(r => setUsers(r.data)).finally(() => setLoading(false));
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(''), 2200); };

  const toggle = async (u) => {
    const url = u.isActive ? `/api/AdminUsers/${u.id}/disable` : `/api/AdminUsers/${u.id}/enable`;
    await api.put(url).catch(() => {});
    setUsers(p => p.map(x => x.id === u.id ? { ...x, isActive: !x.isActive } : x));
    showToast(u.isActive ? '🚫 تم تعطيل المستخدم' : '✅ تم تفعيل المستخدم');
  };

  const changeRole = async (u) => {
    const roles = [0, 1, 2];
    const next = roles[(roles.indexOf(u.role) + 1) % roles.length];
    await api.put('/api/AdminUsers/ChangeRole', { userId: u.id, newRole: next }).catch(() => {});
    setUsers(p => p.map(x => x.id === u.id ? { ...x, role: next } : x));
    showToast(`🔄 تم تغيير الدور إلى ${ROLE_LABELS[['Admin','Donor','Receiver'][next]]}`);
  };

  const del = async (id) => {
    if (!confirm('هل أنت متأكد من حذف هذا المستخدم؟')) return;
    await api.delete(`/api/AdminUsers/${id}`).catch(() => {});
    setUsers(p => p.filter(x => x.id !== id));
    showToast('🗑️ تم حذف المستخدم');
  };

  const roleMap = { Admin: 0, Donor: 1, Receiver: 2 };
  const filtered = users.filter(u => {
    const matchSearch = u.fullName.includes(search) || u.email.includes(search);
    const matchRole   = roleF === 'all' || u.role === roleMap[roleF];
    return matchSearch && matchRole;
  });

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="pg">
      {toast && <div className="toast">{toast}</div>}

      <div className="pg-head">
        <h1>👥 إدارة المستخدمين</h1>
        <p>كل المستخدمين المسجّلين في النظام</p>
      </div>

      <div className="tcard">
        <div className="tcard-hd">
          <span className="ttitle">كل المستخدمين ({filtered.length})</span>
          <div style={{ display: 'flex', gap: '.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
            <input className="fi" placeholder="🔍 بحث بالاسم أو الإيميل..." style={{ width: 200, padding: '.3rem .7rem', fontSize: '.78rem' }}
              value={search} onChange={e => setSearch(e.target.value)} />
            <select className="fs" style={{ width: 130, padding: '.3rem .6rem', fontSize: '.78rem' }}
              value={roleF} onChange={e => setRoleF(e.target.value)}>
              <option value="all">كل الأدوار</option>
              <option value="Admin">Admin</option>
              <option value="Donor">Donor</option>
              <option value="Receiver">Receiver</option>
            </select>
          </div>
        </div>
        {filtered.length === 0
          ? <div className="empty"><div className="empty-ico">👥</div>لا توجد نتائج</div>
          : (
            <table>
              <thead>
                <tr>
                  <th>#</th><th>الاسم</th><th>البريد</th><th>الدور</th>
                  <th>فصيلة الدم</th><th>تاريخ التسجيل</th><th>الحالة</th><th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u, i) => (
                  <tr key={u.id}>
                    <td style={{ color: 'var(--muted)' }}>{i + 1}</td>
                    <td style={{ fontWeight: 600 }}>{u.fullName}</td>
                    <td style={{ color: 'var(--muted)', fontSize: '.78rem' }}>{u.email}</td>
                    <td>
                      <span className={`b ${u.role === 0 ? 'b-p' : u.role === 1 ? 'b-b' : 'b-y'}`}>
                        {ROLE_LABELS[['Admin','Donor','Receiver'][u.role]]}
                      </span>
                    </td>
                    <td><span className="blood">{BLOOD_TYPES[u.bloodType]}</span></td>
                    <td style={{ color: 'var(--muted)', fontSize: '.75rem' }}>{new Date(u.createdAt).toLocaleDateString('ar-EG')}</td>
                    <td><span className={`b ${u.isActive ? 'b-g' : 'b-r'}`}>{u.isActive ? 'نشط' : 'معطّل'}</span></td>
                    <td>
                      <div className="ab-row">
                        <button className={`ab ${u.isActive ? 'rd' : 'gr'}`} onClick={() => toggle(u)}>
                          {u.isActive ? 'تعطيل' : 'تفعيل'}
                        </button>
                        <button className="ab yl" onClick={() => changeRole(u)}>تغيير الدور</button>
                        <button className="ab rd" onClick={() => del(u.id)}>حذف</button>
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
