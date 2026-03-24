import { useState } from 'react';
import { Link } from 'react-router-dom';

const types = [
  {
    type: 'A+',  color: '#ef4444', pct: 28,
    canGiveTo:    ['A+', 'AB+'],
    canReceiveFrom: ['A+', 'A-', 'O+', 'O-'],
    facts: ['ثاني أشيع فصيلة في مصر', 'مطلوبة بشكل دائم في المستشفيات'],
  },
  {
    type: 'A-',  color: '#f97316', pct: 6,
    canGiveTo:    ['A+', 'A-', 'AB+', 'AB-'],
    canReceiveFrom: ['A-', 'O-'],
    facts: ['نادرة نسبياً', 'يمكنها التبرع لجميع أصحاب A'],
  },
  {
    type: 'B+',  color: '#eab308', pct: 22,
    canGiveTo:    ['B+', 'AB+'],
    canReceiveFrom: ['B+', 'B-', 'O+', 'O-'],
    facts: ['شائعة في مصر والشرق الأوسط', 'مطلوبة بشكل مستمر'],
  },
  {
    type: 'B-',  color: '#22c55e', pct: 2,
    canGiveTo:    ['B+', 'B-', 'AB+', 'AB-'],
    canReceiveFrom: ['B-', 'O-'],
    facts: ['من أندر الفصائل', 'دورها حيوي جداً في الطوارئ'],
  },
  {
    type: 'AB+', color: '#3b82f6', pct: 8,
    canGiveTo:    ['AB+'],
    canReceiveFrom: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    facts: ['المستقبل العام — تستقبل من الجميع', 'الأكثر حظاً عند نقل الدم'],
  },
  {
    type: 'AB-', color: '#8b5cf6', pct: 1,
    canGiveTo:    ['AB+', 'AB-'],
    canReceiveFrom: ['A-', 'B-', 'AB-', 'O-'],
    facts: ['أندر فصيلة — 1% فقط من الناس', 'المتبرع العام للبلازما'],
  },
  {
    type: 'O+',  color: '#ec4899', pct: 30,
    canGiveTo:    ['A+', 'B+', 'O+', 'AB+'],
    canReceiveFrom: ['O+', 'O-'],
    facts: ['الأكثر شيوعاً في مصر', 'مطلوبة باستمرار في غرف العمليات'],
  },
  {
    type: 'O-',  color: '#14b8a6', pct: 3,
    canGiveTo:    ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'],
    canReceiveFrom: ['O-'],
    facts: ['المتبرع العام — يتبرع للجميع', 'مطلوبة بشكل عاجل في الطوارئ'],
  },
];

export default function BloodTypesGuide() {
  const [selected, setSelected] = useState(null);
  const sel = types.find(t => t.type === selected);

  return (
    <div className="pg">
      {/* Hero */}
      <div className="pg-head">
        <h1>🧬 دليل فصائل الدم</h1>
        <p>اختر فصيلة دمك واعرف من يمكنك إنقاذه ومن يمكنه إنقاذك</p>
      </div>

      {/* Blood type selector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(100px,1fr))', gap: '.8rem', marginBottom: '1.5rem' }}>
        {types.map(t => (
          <button
            key={t.type}
            onClick={() => setSelected(selected === t.type ? null : t.type)}
            style={{
              background: selected === t.type ? `${t.color}22` : 'var(--sur)',
              border: `2px solid ${selected === t.type ? t.color : 'var(--bor2)'}`,
              borderRadius: 12, padding: '1rem .5rem', cursor: 'pointer',
              transition: '.2s', textAlign: 'center',
            }}
          >
            <div style={{ fontSize: '1.4rem', fontWeight: 900, color: t.color, fontFamily: "'Syne',sans-serif" }}>{t.type}</div>
            <div style={{ fontSize: '.65rem', color: 'var(--muted)', marginTop: '.2rem' }}>{t.pct}%</div>
          </button>
        ))}
      </div>

      {/* Selected type details */}
      {sel && (
        <div style={{ background: 'var(--bg2)', border: `1px solid ${sel.color}44`, borderRadius: 14, padding: '1.5rem', marginBottom: '1.5rem', animation: 'pgIn .25s ease' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.2rem', flexWrap: 'wrap' }}>
            <div style={{ width: 60, height: 60, borderRadius: '50%', background: `${sel.color}22`, border: `2px solid ${sel.color}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem', fontWeight: 900, color: sel.color, fontFamily: "'Syne',sans-serif" }}>
              {sel.type}
            </div>
            <div>
              <div style={{ fontWeight: 900, fontSize: '1.1rem' }}>فصيلة {sel.type}</div>
              <div style={{ fontSize: '.75rem', color: 'var(--muted)' }}>{sel.pct}% من المصريين</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            {/* Can give to */}
            <div style={{ background: 'rgba(34,197,94,.06)', border: '1px solid rgba(34,197,94,.15)', borderRadius: 10, padding: '1rem' }}>
              <div style={{ fontSize: '.75rem', color: '#4ade80', fontWeight: 700, marginBottom: '.6rem' }}>🩸 يمكنك التبرع لـ</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.4rem' }}>
                {sel.canGiveTo.map(t => (
                  <span key={t} style={{ background: 'rgba(34,197,94,.12)', color: '#4ade80', padding: '.2rem .6rem', borderRadius: 6, fontSize: '.78rem', fontWeight: 700 }}>{t}</span>
                ))}
              </div>
            </div>

            {/* Can receive from */}
            <div style={{ background: 'rgba(59,130,246,.06)', border: '1px solid rgba(59,130,246,.15)', borderRadius: 10, padding: '1rem' }}>
              <div style={{ fontSize: '.75rem', color: '#60a5fa', fontWeight: 700, marginBottom: '.6rem' }}>💊 يمكنك الاستقبال من</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.4rem' }}>
                {sel.canReceiveFrom.map(t => (
                  <span key={t} style={{ background: 'rgba(59,130,246,.12)', color: '#60a5fa', padding: '.2rem .6rem', borderRadius: 6, fontSize: '.78rem', fontWeight: 700 }}>{t}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Facts */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.5rem' }}>
            {sel.facts.map(f => (
              <div key={f} style={{ background: 'var(--bg3)', borderRadius: 8, padding: '.4rem .8rem', fontSize: '.75rem', color: 'var(--muted)', border: '1px solid var(--bor2)' }}>
                💡 {f}
              </div>
            ))}
          </div>
        </div>
      )}

      {!selected && (
        <div className="empty" style={{ marginBottom: '1.5rem' }}>
          <div className="empty-ico">👆</div>
          اضغط على فصيلة دمك لتعرف التفاصيل
        </div>
      )}

      {/* Distribution bar chart */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div className="card-hd"><div className="card-title">📊 توزيع فصائل الدم في مصر</div></div>
        {types.sort((a, b) => b.pct - a.pct).map(t => (
          <div key={t.type} style={{ marginBottom: '.7rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.78rem', marginBottom: '.2rem' }}>
              <span style={{ fontWeight: 700, color: t.color }}>{t.type}</span>
              <span style={{ color: 'var(--muted)' }}>{t.pct}%</span>
            </div>
            <div className="prg">
              <div className="prg-fill" style={{ width: `${t.pct}%`, background: `linear-gradient(90deg,${t.color}aa,${t.color})` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Emergency note */}
      <div style={{ background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.2)', borderRadius: 12, padding: '1.2rem', marginBottom: '1.5rem' }}>
        <div style={{ fontWeight: 800, fontSize: '.88rem', marginBottom: '.4rem', color: '#f87171' }}>🚨 في حالات الطوارئ</div>
        <p style={{ fontSize: '.8rem', color: 'var(--muted)', lineHeight: 1.7 }}>
          عند عدم معرفة فصيلة المريض — يُستخدم دم <strong style={{ color: 'var(--rg)' }}>O-</strong> لأنه يناسب الجميع.
          لهذا السبب فصيلة O- من أكثر الفصائل طلباً في غرف الطوارئ والعمليات.
        </p>
      </div>

      <div style={{ textAlign: 'center' }}>
        <Link to="/donor/donate" className="cta">🩸 تبرع بدمك الآن</Link>
      </div>
    </div>
  );
}
