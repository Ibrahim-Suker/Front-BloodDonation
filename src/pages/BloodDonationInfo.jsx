// src/pages/BloodDonationInfo.jsx
export default function BloodDonationInfo() {
  const sections = [
    {
      icon: '🩸', title: 'ما هو التبرع بالدم؟',
      body: 'التبرع بالدم هو عملية طوعية تتبرع فيها بكمية من دمك لمساعدة المرضى المحتاجين. كل وحدة دم (450 مل تقريباً) يمكن أن تنقذ حياة 3 أشخاص مختلفين — لأن الدم يُقسَّم إلى مكوناته: خلايا حمراء وصفائح دموية وبلازما.',
    },
    {
      icon: '✅', title: 'شروط التبرع بالدم',
      list: [
        'العمر بين 18 و 65 سنة',
        'الوزن 50 كيلوجرام أو أكثر',
        'بصحة جيدة عامة',
        'لم تتبرع منذ 90 يوم (للرجال) أو 120 يوم (للنساء)',
        'ضغط الدم طبيعي',
        'مستوى الهيموجلوبين طبيعي',
      ],
    },
    {
      icon: '❌', title: 'موانع التبرع',
      list: [
        'وجود مرض معدي أو حمى',
        'تناول أدوية معينة (استشر طبيبك)',
        'الحمل أو الرضاعة',
        'أنيميا أو هيموجلوبين منخفض',
        'إجراء عملية جراحية مؤخراً',
        'وشم أو ثقب خلال الـ 6 أشهر الأخيرة',
      ],
    },
    {
      icon: '⏱', title: 'خطوات التبرع',
      steps: [
        { n:'01', t:'التسجيل',      d:'أدخل بياناتك الشخصية وفصيلة دمك' },
        { n:'02', t:'الفحص الأولي', d:'قياس الضغط والهيموجلوبين (10 دقائق)' },
        { n:'03', t:'التبرع',       d:'عملية سحب الدم (8-10 دقائق فقط)' },
        { n:'04', t:'الراحة',       d:'استرح 10 دقائق وتناول عصير' },
      ],
    },
    {
      icon: '💚', title: 'فوائد التبرع لصحتك',
      list: [
        'يحفز نخاع العظام على إنتاج خلايا دم جديدة',
        'يقلل من مخاطر أمراض القلب',
        'يساعد في الكشف المبكر عن بعض الأمراض',
        'يحسن الدورة الدموية',
        'يمنحك شعوراً نفسياً إيجابياً بمساعدة الآخرين',
      ],
    },
    {
      icon: '📅', title: 'بعد التبرع',
      list: [
        'اشرب سوائل وافرة خلال الـ 24 ساعة التالية',
        'تجنب المجهود الشديد لمدة 4 ساعات',
        'تناول وجبة غنية بالحديد والبروتين',
        'تجنب الكحول لمدة 24 ساعة',
        'لو شعرت بدوار اجلس فوراً وأخبر أحداً',
      ],
    },
  ];

  return (
    <div className="pg info-pg">
      <div className="info-hero">
        <div className="info-hero-icon">🩸</div>
        <h1>دليلك الشامل للتبرع بالدم</h1>
        <p>كل ما تحتاج معرفته قبل وأثناء وبعد التبرع</p>
      </div>

      <div className="info-fact-bar">
        {[
          { num:'90',    lbl:'يوم بين التبرعات' },
          { num:'450',   lbl:'مل حجم التبرع' },
          { num:'8',     lbl:'دقائق فقط' },
          { num:'3',     lbl:'أشخاص تنقذهم' },
        ].map((f, i) => (
          <div key={i} className="info-fact">
            <span className="info-fact-num">{f.num}</span>
            <span className="info-fact-lbl">{f.lbl}</span>
          </div>
        ))}
      </div>

      <div className="info-grid">
        {sections.map((s, i) => (
          <div key={i} className="info-card">
            <div className="info-card-head">
              <span className="info-card-icon">{s.icon}</span>
              <h2 className="info-card-title">{s.title}</h2>
            </div>
            {s.body && <p className="info-body">{s.body}</p>}
            {s.list && (
              <ul className="info-list">
                {s.list.map((item, j) => (
                  <li key={j}><span className="info-bullet">•</span>{item}</li>
                ))}
              </ul>
            )}
            {s.steps && (
              <div className="info-steps">
                {s.steps.map((step, j) => (
                  <div key={j} className="info-step">
                    <div className="info-step-n">{step.n}</div>
                    <div>
                      <div className="info-step-t">{step.t}</div>
                      <div className="info-step-d">{step.d}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <style>{INFO_CSS}</style>
    </div>
  );
}

const INFO_CSS = `
.info-pg { max-width:1000px; margin:0 auto; }
.info-hero { text-align:center; padding:2rem 1rem 1.5rem; }
.info-hero-icon { font-size:3rem; margin-bottom:.7rem; }
.info-hero h1 { font-size:clamp(1.4rem,3vw,2rem); font-weight:900; margin-bottom:.5rem; }
.info-hero p { color:var(--muted); font-size:.9rem; }
.info-fact-bar { display:flex; justify-content:center; flex-wrap:wrap; gap:1rem; margin:1.2rem 0 2rem; padding:1.2rem; background:var(--sur); border:1px solid var(--bor2); border-radius:14px; }
.info-fact { text-align:center; min-width:80px; }
.info-fact-num { display:block; font-size:1.8rem; font-weight:900; color:var(--rg); line-height:1; }
.info-fact-lbl { font-size:.72rem; color:var(--muted); }
.info-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(280px,1fr)); gap:1.1rem; }
.info-card { background:var(--sur); border:1px solid var(--bor2); border-radius:14px; padding:1.4rem; transition:.2s; }
.info-card:hover { border-color:var(--bor); }
.info-card-head { display:flex; align-items:center; gap:.7rem; margin-bottom:1rem; }
.info-card-icon { font-size:1.5rem; flex-shrink:0; }
.info-card-title { font-size:.95rem; font-weight:800; }
.info-body { font-size:.84rem; color:var(--muted); line-height:1.8; }
.info-list { list-style:none; display:flex; flex-direction:column; gap:.5rem; }
.info-list li { display:flex; gap:.6rem; font-size:.84rem; color:var(--muted); align-items:flex-start; }
.info-bullet { color:var(--rg); flex-shrink:0; font-weight:700; }
.info-steps { display:flex; flex-direction:column; gap:.7rem; }
.info-step { display:flex; gap:.9rem; align-items:flex-start; }
.info-step-n { width:32px; height:32px; border-radius:50%; background:rgba(200,16,46,.15); border:1px solid var(--bor); display:flex; align-items:center; justify-content:center; font-size:.72rem; font-weight:900; color:var(--rg); flex-shrink:0; }
.info-step-t { font-size:.85rem; font-weight:700; margin-bottom:.15rem; }
.info-step-d { font-size:.78rem; color:var(--muted); }
`;