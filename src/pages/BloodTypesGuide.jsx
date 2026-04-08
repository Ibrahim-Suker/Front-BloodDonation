// src/pages/BloodTypesGuide.jsx
import { useState } from 'react';

const TYPES = [
  {
    type:'A+',  pct:'30%', rare:false,
    canGive:   ['A+','AB+'],
    canReceive:['A+','A-','O+','O-'],
    desc:'الأكثر شيوعاً — يحتوي على مستضد A وعامل Rh الموجب',
  },
  {
    type:'A-',  pct:'6%',  rare:false,
    canGive:   ['A+','A-','AB+','AB-'],
    canReceive:['A-','O-'],
    desc:'يحتوي على مستضد A فقط — يمكنه التبرع لكل فصائل A و AB',
  },
  {
    type:'B+',  pct:'8%',  rare:false,
    canGive:   ['B+','AB+'],
    canReceive:['B+','B-','O+','O-'],
    desc:'يحتوي على مستضد B وعامل Rh الموجب',
  },
  {
    type:'B-',  pct:'2%',  rare:true,
    canGive:   ['B+','B-','AB+','AB-'],
    canReceive:['B-','O-'],
    desc:'يحتوي على مستضد B فقط — نادر ومهم جداً للطوارئ',
  },
  {
    type:'AB+', pct:'4%',  rare:false,
    canGive:   ['AB+'],
    canReceive:['A+','A-','B+','B-','AB+','AB-','O+','O-'],
    desc:'المستقبل العالمي — يستقبل من جميع الفصائل دون استثناء',
    special:'مستقبل عالمي',
  },
  {
    type:'AB-', pct:'1%',  rare:true,
    canGive:   ['AB+','AB-'],
    canReceive:['A-','B-','AB-','O-'],
    desc:'أندر فصيلة — لكنه يمكنه التبرع بالبلازما لأي شخص',
  },
  {
    type:'O+',  pct:'38%', rare:false,
    canGive:   ['A+','B+','O+','AB+'],
    canReceive:['O+','O-'],
    desc:'الأكثر شيوعاً — شائع في مصر والوطن العربي',
  },
  {
    type:'O-',  pct:'7%',  rare:true,
    canGive:   ['A+','A-','B+','B-','AB+','AB-','O+','O-'],
    canReceive:['O-'],
    desc:'المتبرع العالمي — يُعطى لأي شخص في الطوارئ',
    special:'متبرع عالمي',
  },
];

const ALL = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

export default function BloodTypesGuide() {
  const [selected, setSelected] = useState(null);
  const [mode,     setMode]     = useState('give'); // 'give' | 'receive'

  const current = TYPES.find(t => t.type === selected);

  return (
    <div className="pg info-pg">
      <div className="info-hero">
        <div className="info-hero-icon">🧬</div>
        <h1>دليل فصائل الدم</h1>
        <p>اضغط على فصيلتك لتعرف من تتبرع له ومن يتبرع لك</p>
      </div>

      {/* Picker */}
      <div style={{ display:'flex', justifyContent:'center', flexWrap:'wrap', gap:'.6rem', marginBottom:'1.5rem' }}>
        {TYPES.map(t => (
          <button
            key={t.type}
            onClick={() => setSelected(selected === t.type ? null : t.type)}
            style={{
              background:   selected === t.type ? 'rgba(200,16,46,.2)' : 'var(--sur)',
              border:       `2px solid ${selected === t.type ? 'var(--r)' : 'var(--bor2)'}`,
              borderRadius: 10, padding:'.6rem 1.1rem',
              cursor:'pointer', fontWeight:900, fontSize:'1rem',
              color: selected === t.type ? 'var(--rg)' : 'var(--muted)',
              transition:'.15s', fontFamily:'Cairo,sans-serif',
              position:'relative',
            }}
          >
            {t.type}
            {t.special && (
              <span style={{ position:'absolute', top:-8, right:-4, background:'var(--r)', color:'#fff', fontSize:'.55rem', padding:'.1rem .35rem', borderRadius:50, fontWeight:700, whiteSpace:'nowrap' }}>
                {t.special === 'متبرع عالمي' ? '🌍' : '⭐'}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Detail panel */}
      {current && (
        <div style={{ background:'var(--sur)', border:'1px solid var(--bor)', borderRadius:14, padding:'1.5rem', marginBottom:'1.5rem', animation:'fadeIn .2s ease' }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:'1rem', marginBottom:'1.2rem' }}>
            <div>
              <div style={{ display:'flex', alignItems:'center', gap:'.8rem' }}>
                <span style={{ fontSize:'2.5rem', fontWeight:900, color:'var(--rg)' }}>{current.type}</span>
                {current.special && <span style={{ background:'rgba(200,16,46,.15)', border:'1px solid var(--bor)', borderRadius:50, padding:'.2rem .8rem', fontSize:'.75rem', fontWeight:700, color:'var(--rg)' }}>{current.special}</span>}
                {current.rare && <span style={{ background:'rgba(245,158,11,.1)', border:'1px solid rgba(245,158,11,.25)', borderRadius:50, padding:'.2rem .8rem', fontSize:'.75rem', color:'#fbbf24' }}>نادرة</span>}
              </div>
              <p style={{ fontSize:'.85rem', color:'var(--muted)', marginTop:'.5rem', maxWidth:400, lineHeight:1.7 }}>{current.desc}</p>
            </div>
            <div style={{ textAlign:'center', background:'var(--bg3)', borderRadius:10, padding:'1rem 1.5rem', border:'1px solid var(--bor2)' }}>
              <div style={{ fontSize:'1.8rem', fontWeight:900, color:'var(--rg)' }}>{current.pct}</div>
              <div style={{ fontSize:'.72rem', color:'var(--muted)' }}>من السكان</div>
            </div>
          </div>

          {/* mode toggle */}
          <div style={{ display:'flex', gap:'.4rem', marginBottom:'1rem' }}>
            {[{ v:'give', l:'🩸 يمكن التبرع لـ' }, { v:'receive', l:'💉 يمكن الاستقبال من' }].map(m => (
              <button key={m.v} onClick={() => setMode(m.v)}
                style={{ background: mode === m.v ? 'rgba(200,16,46,.15)' : 'none', border:`1px solid ${mode === m.v ? 'var(--r)' : 'var(--bor2)'}`, borderRadius:8, padding:'.4rem .9rem', cursor:'pointer', fontSize:'.8rem', color: mode === m.v ? 'var(--rg)' : 'var(--muted)', fontFamily:'Cairo,sans-serif', fontWeight:700, transition:'.15s' }}>
                {m.l}
              </button>
            ))}
          </div>

          <div style={{ display:'flex', flexWrap:'wrap', gap:'.5rem' }}>
            {ALL.map(t => {
              const match = mode === 'give' ? current.canGive.includes(t) : current.canReceive.includes(t);
              return (
                <div key={t} style={{
                  padding:'.4rem .9rem', borderRadius:8, fontWeight:900, fontSize:'.88rem',
                  background: match ? 'rgba(34,197,94,.12)' : 'var(--bg3)',
                  border: `1px solid ${match ? 'rgba(34,197,94,.25)' : 'var(--bor2)'}`,
                  color: match ? '#4ade80' : 'var(--hint)',
                  transition:'.2s',
                }}>
                  {match ? '✓' : '✗'} {t}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Compatibility table */}
      <div style={{ overflowX:'auto', marginBottom:'1.5rem' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', minWidth:500 }}>
          <thead>
            <tr>
              <th style={{ padding:'.6rem .8rem', fontSize:'.72rem', color:'var(--muted)', textAlign:'right', background:'var(--bg3)', borderBottom:'1px solid var(--bor2)' }}>المتبرع ↓</th>
              {ALL.map(t => (
                <th key={t} style={{ padding:'.6rem .5rem', fontSize:'.75rem', fontWeight:900, color:'var(--rg)', textAlign:'center', background:'var(--bg3)', borderBottom:'1px solid var(--bor2)', whiteSpace:'nowrap' }}>{t}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {TYPES.map(donor => (
              <tr key={donor.type}>
                <td style={{ padding:'.55rem .8rem', fontWeight:900, fontSize:'.82rem', color:'var(--rg)', whiteSpace:'nowrap', borderBottom:'1px solid rgba(255,255,255,.03)', background:'var(--sur)' }}>
                  {donor.type}
                </td>
                {ALL.map(receiver => {
                  const can = donor.canGive.includes(receiver);
                  return (
                    <td key={receiver} style={{ textAlign:'center', padding:'.55rem .3rem', borderBottom:'1px solid rgba(255,255,255,.03)', background: can ? 'rgba(34,197,94,.06)' : 'transparent' }}>
                      {can
                        ? <span style={{ color:'#4ade80', fontSize:'.9rem' }}>✓</span>
                        : <span style={{ color:'var(--bor2)', fontSize:'.9rem' }}>·</span>
                      }
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Cards */}
      <div className="info-grid">
        {TYPES.map(t => (
          <div key={t.type} className="info-card" style={{ cursor:'pointer', borderColor: selected === t.type ? 'var(--r)' : undefined }} onClick={() => setSelected(t.type === selected ? null : t.type)}>
            <div className="info-card-head">
              <span style={{ fontSize:'1.4rem', fontWeight:900, color:'var(--rg)', minWidth:40 }}>{t.type}</span>
              <div>
                <div className="info-card-title">{t.special ?? (t.rare ? 'فصيلة نادرة' : 'فصيلة شائعة')}</div>
                <div style={{ fontSize:'.72rem', color:'var(--muted)' }}>{t.pct} من السكان</div>
              </div>
            </div>
            <p className="info-body">{t.desc}</p>
          </div>
        ))}
      </div>

      <style>{`
        .info-pg { max-width:1000px; margin:0 auto; }
        .info-hero { text-align:center; padding:2rem 1rem 1.5rem; }
        .info-hero-icon { font-size:3rem; margin-bottom:.7rem; }
        .info-hero h1 { font-size:clamp(1.4rem,3vw,2rem); font-weight:900; margin-bottom:.5rem; }
        .info-hero p { color:var(--muted); font-size:.9rem; }
        .info-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(240px,1fr)); gap:1rem; }
        .info-card { background:var(--sur); border:1px solid var(--bor2); border-radius:14px; padding:1.3rem; transition:.2s; }
        .info-card:hover { border-color:var(--bor); transform:translateY(-2px); }
        .info-card-head { display:flex; align-items:center; gap:.7rem; margin-bottom:.7rem; }
        .info-card-title { font-size:.88rem; font-weight:800; }
        .info-body { font-size:.82rem; color:var(--muted); line-height:1.7; }
        @keyframes fadeIn { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
      `}</style>
    </div>
  );
}