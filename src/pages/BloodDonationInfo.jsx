import { Link } from 'react-router-dom';

const facts = [
  { ico: '🩸', title: 'كل وحدة دم تنقذ 3 أرواح', desc: 'الدم المتبرع به يُقسَّم لثلاثة مكونات: كريات حمراء، صفائح دموية، وبلازما — كل مكون ينقذ حياة مختلفة.' },
  { ico: '⏰', title: 'كل 90 يوم مرة', desc: 'يمكنك التبرع بالدم الكامل كل 90 يوماً للرجال و120 يوماً للنساء — جسمك يتجدد بالكامل خلال هذه المدة.' },
  { ico: '💪', title: 'فوائد صحية للمتبرع', desc: 'التبرع المنتظم يحفّز نخاع العظام على إنتاج خلايا جديدة، ويُقلّل من خطر أمراض القلب والسكتة الدماغية.' },
  { ico: '🏥', title: 'محتاج دايماً', desc: 'مستشفيات مصر تحتاج أكثر من 1.5 مليون وحدة دم سنوياً — المخزون لا يكفي لأكثر من 3 أيام في المتوسط.' },
  { ico: '🌍', title: 'نقص عالمي', desc: 'منظمة الصحة العالمية تُشير إلى أن 40% من الدم المتبرع به يأتي من دول تمثل 40% فقط من سكان العالم.' },
  { ico: '✅', title: 'آمن تماماً', desc: 'الإبرة المستخدمة معقمة ومفردة لكل متبرع — لا خطر من نقل أي عدوى. العملية تستغرق 8-10 دقائق فقط.' },
];

const steps = [
  { num: '01', title: 'التسجيل', desc: 'سجّل بياناتك وفصيلة دمك على المنصة' },
  { num: '02', title: 'الفحص المبدئي', desc: 'قياس الضغط والهيموغلوبين والتحقق من الصحة العامة' },
  { num: '03', title: 'التبرع', desc: 'العملية تستغرق 8-10 دقائق فقط بإبرة معقمة' },
  { num: '04', title: 'الراحة', desc: 'اشرب عصيراً وكُل وجبة خفيفة — استرح 15 دقيقة' },
  { num: '05', title: 'المتابعة', desc: 'تلقَّ إشعاراً عند استخدام تبرعك لإنقاذ حياة' },
];

const conditions = [
  { ok: true,  text: 'عمرك بين 18 و 65 سنة' },
  { ok: true,  text: 'وزنك أكثر من 50 كيلو' },
  { ok: true,  text: 'بصحة جيدة ولا تعاني من أمراض مزمنة' },
  { ok: true,  text: 'لم تتناول مضادات حيوية في الأسبوعين الماضيين' },
  { ok: false, text: 'لا تتبرع إذا كنت تعاني من برد أو حمى' },
  { ok: false, text: 'لا تتبرع إذا كان ضغطك مرتفعاً جداً' },
  { ok: false, text: 'لا تتبرع إذا كان الهيموغلوبين أقل من الطبيعي' },
];

export default function BloodDonationInfo() {
  return (
    <div className="pg">
      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg,#1a0008,#0d0d20)', borderRadius: 14, padding: '2.5rem 2rem', marginBottom: '2rem', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle,rgba(200,16,46,.2),transparent 70%)' }} />
        <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🩸</div>
        <h1 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(1.5rem,4vw,2.2rem)', fontWeight: 800, marginBottom: '.6rem' }}>
          كل ما تحتاج معرفته عن التبرع بالدم
        </h1>
        <p style={{ color: 'var(--muted)', fontSize: '.9rem', maxWidth: 500, margin: '0 auto 1.5rem' }}>
          دليلك الشامل للتبرع بالدم — الفوائد، الشروط، الخطوات
        </p>
        <Link to="/donor/donate" className="cta">🩸 تبرع الآن</Link>
      </div>

      {/* Facts Grid */}
      <div style={{ marginBottom: '2.5rem' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 900, marginBottom: '1.2rem' }}>💡 حقائق مهمة</h2>
        <div className="feat-grid">
          {facts.map(f => (
            <div key={f.title} className="feat">
              <div className="feat-ico">{f.ico}</div>
              <div className="feat-t">{f.title}</div>
              <div className="feat-d">{f.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Steps */}
      <div style={{ background: 'var(--bg2)', borderRadius: 14, padding: '1.8rem', marginBottom: '2rem', border: '1px solid var(--bor2)' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 900, marginBottom: '1.5rem' }}>📋 خطوات التبرع</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '.8rem' }}>
          {steps.map((s, i) => (
            <div key={s.num} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(200,16,46,.12)', border: '1px solid var(--bor)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'monospace', fontSize: '.75rem', fontWeight: 900, color: 'var(--r)', flexShrink: 0 }}>
                {s.num}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '.88rem', marginBottom: '.2rem' }}>{s.title}</div>
                <div style={{ fontSize: '.78rem', color: 'var(--muted)', lineHeight: 1.7 }}>{s.desc}</div>
              </div>
              {i < steps.length - 1 && (
                <div style={{ position: 'absolute', marginTop: 40, marginRight: 19, width: 2, height: 20, background: 'var(--bor2)' }} />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Conditions */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="card">
          <h3 style={{ fontSize: '.95rem', fontWeight: 800, marginBottom: '1rem', color: '#4ade80' }}>✅ يمكنك التبرع إذا</h3>
          {conditions.filter(c => c.ok).map(c => (
            <div key={c.text} style={{ display: 'flex', gap: '.6rem', marginBottom: '.6rem', fontSize: '.82rem' }}>
              <span style={{ color: '#4ade80', flexShrink: 0 }}>✓</span>
              <span style={{ color: 'var(--muted)' }}>{c.text}</span>
            </div>
          ))}
        </div>
        <div className="card">
          <h3 style={{ fontSize: '.95rem', fontWeight: 800, marginBottom: '1rem', color: '#f87171' }}>❌ لا تتبرع إذا</h3>
          {conditions.filter(c => !c.ok).map(c => (
            <div key={c.text} style={{ display: 'flex', gap: '.6rem', marginBottom: '.6rem', fontSize: '.82rem' }}>
              <span style={{ color: '#f87171', flexShrink: 0 }}>✗</span>
              <span style={{ color: 'var(--muted)' }}>{c.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* CTA */}
      <div style={{ textAlign: 'center', padding: '2rem', background: 'linear-gradient(135deg,rgba(200,16,46,.08),rgba(200,16,46,.04))', borderRadius: 14, border: '1px solid var(--bor)' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '.5rem' }}>جاهز تنقذ حياة؟</h3>
        <p style={{ color: 'var(--muted)', fontSize: '.82rem', marginBottom: '1rem' }}>سجّل تبرعك الآن وفريقنا سيتواصل معك</p>
        <Link to="/donor/donate" className="cta">🩸 سجّل تبرعك الآن</Link>
      </div>
    </div>
  );
}
