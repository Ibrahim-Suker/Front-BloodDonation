// src/pages/PlasmaInfo.jsx
import { Link } from 'react-router-dom';

const benefits = [
  { ico: '💉', title: 'علاج أمراض نادرة',   desc: 'البلازما تُستخدم لإنتاج أدوية لأمراض مثل الهيموفيليا والنقص المناعي الأولي.' },
  { ico: '🔬', title: 'مكافحة الحروق',       desc: 'بروتينات البلازما ضرورية لعلاج مرضى الحروق الشديدة وصدمة الدم.' },
  { ico: '🧬', title: 'الأجسام المضادة',     desc: 'البلازما من المتعافين تحتوي على أجسام مضادة قيّمة لعلاج العدوى الخطيرة.' },
  { ico: '⚡', title: 'أسرع تعافياً',        desc: 'الجسم يعوّض البلازما في 24-48 ساعة فقط — أسرع بكثير من الدم الكامل.' },
];

const comparison = [
  { feature: 'مدة التبرع',         blood: '8-10 دقائق',  plasma: '45-90 دقيقة' },
  { feature: 'تكرار التبرع',       blood: 'كل 90 يوم',   plasma: 'كل 28 يوم'   },
  { feature: 'وقت التعافي',        blood: '90-120 يوم',  plasma: '24-48 ساعة'  },
  { feature: 'الفصائل المقبولة',   blood: 'كل الفصائل', plasma: 'كل الفصائل'  },
  { feature: 'الكمية المؤخوذة',    blood: '450 مل',      plasma: '600-800 مل'  },
  { feature: 'ينقذ',               blood: '3 أشخاص',     plasma: '18 شخص'      },
];

const plasmaFacts = [
  '🩺 البلازما تمثّل 55% من حجم الدم الكامل',
  '💧 90% ماء + بروتينات + عوامل تخثر + هرمونات',
  '🏭 وحدة واحدة تُنتج أدوية لـ 18 شخصاً مختلفاً',
  '🌡️ تُحفظ مجمّدة عند -25 درجة لمدة سنة كاملة',
  '🔄 تقنية Apheresis — الدم يرجعلك بدون البلازما',
];

export default function PlasmaInfo() {
  return (
    <div className="pg">

      {/* ── Hero ── */}
      <div style={{ background:'linear-gradient(135deg,#001a2e,#0a0020)', borderRadius:14, padding:'2.5rem 2rem', marginBottom:'2rem', textAlign:'center', border:'1px solid rgba(68,138,255,.2)' }}>
        <div style={{ fontSize:'3rem', marginBottom:'1rem' }}>💉</div>
        <h1 style={{ fontSize:'clamp(1.5rem,4vw,2.2rem)', fontWeight:800, marginBottom:'.6rem' }}>
          التبرع بالبلازما
        </h1>
        <p style={{ color:'var(--muted)', fontSize:'.9rem', maxWidth:500, margin:'0 auto 1.5rem' }}>
          اكتشف قوة البلازما — المكوّن الذهبي للدم الذي ينقذ ضعف الأرواح
        </p>
        <div style={{ display:'inline-flex', gap:'1rem', flexWrap:'wrap', justifyContent:'center' }}>
          {['💧 تعافي أسرع', '🔄 كل 28 يوم', '🌍 ينقذ 18 شخص'].map(b => (
            <div key={b} style={{ background:'rgba(68,138,255,.1)', border:'1px solid rgba(68,138,255,.2)', borderRadius:8, padding:'.6rem 1.2rem', fontSize:'.82rem', color:'#90caf9' }}>
              {b}
            </div>
          ))}
        </div>
      </div>

      {/* ── What is plasma ── */}
      <div className="card" style={{ marginBottom:'1.5rem' }}>
        <h2 style={{ fontSize:'1rem', fontWeight:800, marginBottom:'1rem' }}>🔬 ما هي البلازما؟</h2>
        <p style={{ fontSize:'.85rem', color:'var(--muted)', lineHeight:1.9, marginBottom:'1rem' }}>
          البلازما هي الجزء السائل من الدم — السائل الأصفر الذي يحمل خلايا الدم. تتكون من الماء (90%) والبروتينات وعوامل التخثر والهرمونات والمغذيات.
        </p>
        <div style={{ display:'flex', flexWrap:'wrap', gap:'.5rem' }}>
          {plasmaFacts.map(f => (
            <div key={f} style={{ background:'var(--bg3)', borderRadius:8, padding:'.5rem .8rem', fontSize:'.75rem', color:'var(--muted)', border:'1px solid var(--bor2)' }}>
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* ── Benefits ── */}
      <div style={{ marginBottom:'2rem' }}>
        <h2 style={{ fontSize:'1.1rem', fontWeight:900, marginBottom:'1rem' }}>💡 لماذا التبرع بالبلازما مهم؟</h2>
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))', gap:'1rem' }}>
          {benefits.map(b => (
            <div key={b.title} style={{ background:'var(--sur)', border:'1px solid var(--bor2)', borderRadius:14, padding:'1.3rem', transition:'.2s' }}>
              <div style={{ fontSize:'1.6rem', marginBottom:'.6rem' }}>{b.ico}</div>
              <div style={{ fontSize:'.9rem', fontWeight:700, marginBottom:'.4rem' }}>{b.title}</div>
              <div style={{ fontSize:'.82rem', color:'var(--muted)', lineHeight:1.7 }}>{b.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Comparison table ── */}
      <div style={{ marginBottom:'2rem' }}>
        <h2 style={{ fontSize:'1.1rem', fontWeight:900, marginBottom:'1rem' }}>⚖️ دم كامل VS بلازما</h2>
        <div className="tcard">
          <table>
            <thead>
              <tr>
                <th>المقارنة</th>
                <th>🩸 دم كامل</th>
                <th>💉 بلازما</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map(c => (
                <tr key={c.feature}>
                  <td style={{ fontWeight:600, fontSize:'.82rem' }}>{c.feature}</td>
                  <td style={{ fontSize:'.8rem', color:'var(--muted)' }}>{c.blood}</td>
                  <td style={{ fontSize:'.8rem', color:'#90caf9' }}>{c.plasma}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── CTA ── */}
      <div style={{ textAlign:'center', padding:'2rem', background:'linear-gradient(135deg,rgba(68,138,255,.08),rgba(68,138,255,.04))', borderRadius:14, border:'1px solid rgba(68,138,255,.15)' }}>
        <h3 style={{ fontSize:'1.1rem', fontWeight:800, marginBottom:'.5rem' }}>تبرع بالبلازما الآن</h3>
        <p style={{ color:'var(--muted)', fontSize:'.82rem', marginBottom:'1rem' }}>تبرعك بالبلازما ينقذ حياة 18 شخصاً مختلفاً</p>
        <Link to="/donor/donate" className="cta" style={{ background:'linear-gradient(135deg,#1565c0,#0d47a1)', borderRadius:10, padding:'.75rem 1.8rem', color:'#fff', textDecoration:'none', fontWeight:700, fontSize:'.9rem', display:'inline-block' }}>
          💉 سجّل تبرع بلازما
        </Link>
      </div>

    </div>
  );
}