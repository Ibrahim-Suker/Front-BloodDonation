// src/pages/Campaigns.jsx
import { useEffect, useState } from 'react';
import api from '../services/api';
import CampaignMap from '../components/CampaignMap';

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');
  const [selected,  setSelected]  = useState(null);

  useEffect(() => {
    api.get('/api/campaigns')
      .then(r => {
        // الـ backend بيرجع Active only بس كـ safety net بنفلتر على الـ frontend كمان
        const active = (r.data ?? []).filter(c => c.isActive !== false);
        setCampaigns(active);
      })
      .catch(() => setError('تعذّر تحميل الحملات'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="pg" style={{ maxWidth: 1050, margin: '0 auto' }}>
      <div className="pg-head">
        <h1>📍 حملات التبرع النشطة</h1>
        <p>الحملات المتاحة حالياً للتبرع</p>
      </div>

      {!loading && campaigns.length > 0 && (
        <CampaignMap campaigns={campaigns} selected={selected} onSelect={setSelected} />
      )}

      {loading && <div className="loading"><div className="spinner" /></div>}
      {error    && <div className="empty"><div className="empty-ico">⚠️</div>{error}</div>}
      {!loading && !error && campaigns.length === 0 && (
        <div className="empty"><div className="empty-ico">📭</div>لا توجد حملات نشطة حالياً</div>
      )}

      {!loading && !error && (
        <div className="camp-grid">
          {campaigns.map(c => (
            <div
              key={c.id}
              className="camp-card"
              onClick={() => setSelected(c.id)}
              style={{ borderColor: selected === c.id ? 'var(--r)' : undefined }}
            >
              <div className="camp-img">
                {c.imageUrl ? <img src={c.imageUrl} alt={c.title} /> : '📍'}
                <span className="camp-urgbadge">نشطة</span>
              </div>
              <div className="camp-body">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '.3rem' }}>
                  <div className="camp-title">{c.title}</div>
                  <span className="b b-g" style={{ fontSize: '.65rem' }}>نشطة</span>
                </div>
                <div className="camp-loc">📍 {c.location}</div>
                <div className="camp-dates">
                  <span>📅 {new Date(c.startDate).toLocaleDateString('ar-EG')}</span>
                  <span>🏁 {new Date(c.endDate).toLocaleDateString('ar-EG')}</span>
                </div>
                {c.description && (
                  <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: '.6rem', lineHeight: 1.6 }}>
                    {c.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}