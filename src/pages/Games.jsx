import { useState, useEffect, useRef, useCallback } from 'react';

// ═══════════════════════════════════════════════
//  DATA
// ═══════════════════════════════════════════════
const QUESTIONS = [
  { q: 'كل كم يوم يمكن للرجل التبرع بالدم الكامل؟', opts: ['30 يوم', '60 يوم', '90 يوم', '120 يوم'], ans: 2, exp: 'الجسم يحتاج 90 يوماً لتجديد خلايا الدم الحمراء بالكامل' },
  { q: 'كم شخصاً تنقذ وحدة الدم الواحدة؟', opts: ['شخص واحد', 'شخصين', '3 أشخاص', '5 أشخاص'], ans: 2, exp: 'كل وحدة دم تُقسّم إلى خلايا حمراء وصفائح دموية وبلازما' },
  { q: 'ما هي فصيلة الدم المتبرع العالمي؟', opts: ['A+', 'B-', 'AB+', 'O-'], ans: 3, exp: 'O- تُعطى لأي شخص لأنها لا تحتوي على مستضدات A أو B أو Rh' },
  { q: 'ما هو أقل وزن مطلوب للتبرع بالدم؟', opts: ['40 كيلو', '50 كيلو', '60 كيلو', '70 كيلو'], ans: 1, exp: 'الحد الأدنى 50 كيلوجرام لضمان سلامة المتبرع' },
  { q: 'كم دقيقة تستغرق عملية التبرع بالدم؟', opts: ['2-3 دقائق', '5-7 دقائق', '8-10 دقائق', '20-30 دقيقة'], ans: 2, exp: 'الإبرة تبقى 8-10 دقائق والإجراءات الكاملة 30-45 دقيقة' },
  { q: 'ما هي فصيلة الدم المستقبل العالمي؟', opts: ['O+', 'AB+', 'AB-', 'A+'], ans: 1, exp: 'AB+ يمكنها استقبال أي فصيلة دم لأنها تحتوي على كل المستضدات' },
  { q: 'كم يوم تحتاج البلازما للتعافي بعد التبرع؟', opts: ['24-48 ساعة', '7 أيام', '14 يوم', '30 يوم'], ans: 0, exp: 'الجسم يُعيد تجديد البلازما خلال 24-48 ساعة فقط' },
  { q: 'ما نسبة الماء في البلازما؟', opts: ['50%', '70%', '90%', '100%'], ans: 2, exp: 'البلازما تتكون من 90% ماء و10% بروتينات وعناصر أخرى' },
];

const COMPAT = {
  'O-':  ['A+','A-','B+','B-','AB+','AB-','O+','O-'],
  'O+':  ['A+','B+','AB+','O+'],
  'A-':  ['A+','A-','AB+','AB-'],
  'A+':  ['A+','AB+'],
  'B-':  ['B+','B-','AB+','AB-'],
  'B+':  ['B+','AB+'],
  'AB-': ['AB+','AB-'],
  'AB+': ['AB+'],
};

const ALL_TYPES  = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const DONORS     = Object.keys(COMPAT);

const CHALLENGES = [
  { ico: '🩸', text: 'احجز موعد تبرع خلال أسبوع!',          color: 'danger'  },
  { ico: '📤', text: 'شارك المنصة مع 3 أصدقاء اليوم',        color: 'warning' },
  { ico: '📚', text: 'اقرأ صفحة معلومات التبرع كاملة',        color: 'info'    },
  { ico: '💬', text: 'اكتب تعليقاً مفيداً في المدونة',        color: 'success' },
  { ico: '🎯', text: 'أجب على كل أسئلة الاختبار صح',          color: 'danger'  },
  { ico: '👥', text: 'اقنع صديق بالتسجيل في المنصة',          color: 'warning' },
  { ico: '🏆', text: 'تبرع بالدم وشارك تجربتك!',              color: 'success' },
  { ico: '⭐', text: 'أكمل ملفك الشخصي 100%',                 color: 'info'    },
];

const FACTS = [
  { num: '8',      unit: 'دقائق', label: 'مدة التبرع الفعلية'          },
  { num: '450',    unit: 'مل',    label: 'حجم وحدة الدم الواحدة'       },
  { num: '120',    unit: 'يوم',   label: 'عمر خلية الدم الحمراء'       },
  { num: '3',      unit: 'أشخاص',label: 'ينقذهم تبرعك الواحد'         },
  { num: '7',      unit: 'ليتر',  label: 'حجم الدم في جسم البالغ'      },
  { num: '100',    unit: 'مليار', label: 'خلية دم جديدة يومياً'        },
  { num: '5',      unit: 'مليون', label: 'خلية حمراء في كل مم²'        },
  { num: '55%',    unit: '',      label: 'نسبة البلازما في الدم'        },
];

const CANT_DONATE = [
  'وزن أقل من 50 كيلوجرام',
  'عمر أقل من 18 أو أكبر من 65',
  'ضغط دم غير منتظم',
  'أنيميا أو هيموجلوبين منخفض',
  'مرض مزمن نشط حالياً',
  'أدوية معينة — استشر طبيبك',
  'تبرعت قبل أقل من 90 يوم',
  'حمل أو رضاعة طبيعية',
];

const TIMELINE = [
  { step: 'قبل التبرع',    items: ['لا تصوم — كُل وجبة خفيفة', 'اشرب 500 مل ماء على الأقل', 'نم 7-8 ساعات الليلة السابقة', 'تجنب الدهون الزائدة'] },
  { step: 'أثناء التبرع',  items: ['التسجيل والفحص الأولي (10 د)', 'قياس الضغط والهيموجلوبين', 'التبرع الفعلي (8-10 دقائق)', 'الراحة وتناول العصير (10 د)'] },
  { step: 'بعد التبرع',    items: ['اشرب سوائل وافرة 24 ساعة', 'تجنب المجهود الشديد 4 ساعات', 'تناول وجبة غنية بالحديد', 'لا تتبرع مجدداً قبل 90 يوماً'] },
];

const WHEEL_COLORS = ['#ef4444','#f97316','#eab308','#22c55e','#3b82f6','#8b5cf6','#ec4899','#14b8a6'];

// ═══════════════════════════════════════════════
//  STYLES  (injected once)
// ═══════════════════════════════════════════════
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');
.gm-root *{box-sizing:border-box;font-family:'Cairo',sans-serif}
.gm-root{--r:#C8102E;--rd:#8B000F;--rg:#E8203A;--bg:#0A0A12;--bg2:#111118;--bg3:#16161F;--sur:#1C1C26;--sur2:#22222E;--bor:rgba(200,16,46,.2);--bor2:rgba(255,255,255,.07);--txt:#EDEAF5;--muted:#7874A0;--hint:#504C70;--green-bg:rgba(34,197,94,.1);--green-txt:#4ade80;--green-bor:rgba(34,197,94,.25);--red-bg:rgba(239,68,68,.1);--red-txt:#f87171;--red-bor:rgba(239,68,68,.25);--warn-bg:rgba(245,158,11,.1);--warn-txt:#fbbf24;--warn-bor:rgba(245,158,11,.25);--info-bg:rgba(59,130,246,.1);--info-txt:#60a5fa;--info-bor:rgba(59,130,246,.25);--radius:8px;--radius-lg:12px;--radius-xl:16px;background:var(--bg);color:var(--txt);padding:1.5rem;min-height:100vh}
.gm-h1{font-size:22px;font-weight:900;margin-bottom:4px}
.gm-sub{font-size:14px;color:var(--muted);margin-bottom:1.5rem}
.gm-tab-bar{display:flex;gap:8px;margin-bottom:1.5rem;flex-wrap:wrap}
.gm-tab{background:var(--sur2);border:1px solid var(--bor2);border-radius:var(--radius-lg);padding:10px 16px;cursor:pointer;font-size:13px;color:var(--muted);transition:.15s;font-family:'Cairo',sans-serif;text-align:right}
.gm-tab:hover{border-color:rgba(255,255,255,.12);color:var(--txt)}
.gm-tab.on{background:rgba(200,16,46,.1);border:1.5px solid var(--rg);color:var(--txt)}
.gm-tab-label{font-weight:700}
.gm-tab-desc{font-size:11px;color:var(--hint);margin-top:2px}
.gm-area{background:var(--sur2);border:1px solid var(--bor2);border-radius:var(--radius-xl);overflow:hidden}
.gm-hdr{padding:14px 20px;border-bottom:1px solid var(--bor2);display:flex;align-items:center;justify-content:space-between;background:var(--sur)}
.gm-hdr-title{font-size:15px;font-weight:700}
.gm-hdr-meta{font-size:12px;color:var(--muted);display:flex;gap:12px;align-items:center}
.gm-body{padding:20px;max-width:700px;margin:0 auto}
.gm-badge{display:inline-flex;align-items:center;padding:3px 10px;border-radius:50px;font-size:11px;font-weight:700}
.gm-badge.r{background:var(--red-bg);color:var(--red-txt);border:1px solid var(--red-bor)}
.gm-badge.g{background:var(--green-bg);color:var(--green-txt);border:1px solid var(--green-bor)}
.gm-badge.b{background:var(--info-bg);color:var(--info-txt);border:1px solid var(--info-bor)}
.gm-prg-wrap{margin-bottom:16px}
.gm-prg-row{display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:6px}
.gm-prg{height:4px;background:var(--sur);border-radius:50px;overflow:hidden}
.gm-prg-fill{height:100%;background:var(--rg);border-radius:50px;transition:width .35s}
.gm-qbox{background:var(--bg3);border:1px solid var(--bor2);border-radius:var(--radius-lg);padding:16px 18px;margin-bottom:14px;font-size:15px;font-weight:600;line-height:1.7}
.gm-opts{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.gm-opt{background:var(--sur);border:1px solid var(--bor2);border-radius:var(--radius);padding:11px 14px;cursor:pointer;font-size:13px;font-family:'Cairo',sans-serif;color:var(--txt);text-align:center;transition:.15s;font-weight:600;width:100%}
.gm-opt:hover:not(:disabled){border-color:rgba(255,255,255,.15);background:var(--bg3)}
.gm-opt:disabled{cursor:default}
.gm-opt.correct{background:var(--green-bg);border-color:var(--green-bor);color:var(--green-txt)}
.gm-opt.wrong{background:var(--red-bg);border-color:var(--red-bor);color:var(--red-txt)}
.gm-opt.faded{opacity:.35}
.gm-exp{margin-top:12px;background:var(--bg3);border:1px solid var(--bor2);border-radius:var(--radius);padding:12px 14px;font-size:12px;color:var(--muted);line-height:1.7}
.gm-result{text-align:center;padding:2rem 1rem}
.gm-result-ico{font-size:48px;margin-bottom:.5rem}
.gm-result-score{font-size:28px;font-weight:900;margin-bottom:6px}
.gm-result-msg{font-size:14px;color:var(--muted);margin-bottom:1.5rem}
.gm-result-btns{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.gm-btn{background:var(--sur);border:1px solid var(--bor2);border-radius:var(--radius);padding:9px 20px;cursor:pointer;font-size:13px;font-family:'Cairo',sans-serif;color:var(--txt);transition:.15s;font-weight:700}
.gm-btn:hover{background:var(--bg3)}
.gm-btn:active{transform:scale(.98)}
.gm-btn.primary{background:var(--rg);border-color:var(--rg);color:#fff}
.gm-btn.primary:hover{background:var(--rd)}
.gm-blood-display{display:inline-block;background:rgba(200,16,46,.15);border:2px solid var(--rg);border-radius:var(--radius-xl);padding:12px 32px;font-size:2.4rem;font-weight:900;color:var(--rg);margin:10px 0 8px}
.gm-blood-tag{display:inline-block;background:rgba(200,16,46,.15);border:1px solid rgba(200,16,46,.3);border-radius:6px;padding:2px 8px;font-size:12px;font-weight:900;color:var(--rg)}
.gm-wheel-wrap{position:relative;width:240px;height:240px;margin:0 auto 16px}
.gm-wheel-ptr{position:absolute;top:-10px;left:50%;transform:translateX(-50%);font-size:20px;z-index:10;line-height:1}
.gm-wheel-canvas{border-radius:50%;border:3px solid var(--bor2)}
.gm-challenge{border-radius:var(--radius-lg);padding:16px 18px;text-align:center;margin-top:12px;border:1px solid transparent}
.gm-challenge-ico{font-size:28px;margin-bottom:8px}
.gm-challenge-lbl{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;opacity:.8}
.gm-challenge-txt{font-size:14px;font-weight:700}
.gm-info-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px}
.gm-info-card{background:var(--sur);border:1px solid var(--bor2);border-radius:var(--radius-lg);padding:14px;text-align:center}
.gm-info-num{font-size:26px;font-weight:900;color:var(--rg);margin-bottom:2px}
.gm-info-lbl{font-size:11px;color:var(--muted)}
.gm-compat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}
.gm-compat-cell{padding:8px 4px;border-radius:var(--radius);font-size:11px;font-weight:800;text-align:center;border:1px solid var(--bor2);cursor:pointer;transition:.15s}
.gm-compat-cell:hover{border-color:rgba(255,255,255,.15)}
.gm-compat-cell.can{background:var(--green-bg);border-color:var(--green-bor);color:var(--green-txt)}
.gm-compat-cell.cant{background:var(--red-bg);border-color:var(--red-bor);color:var(--red-txt)}
.gm-divider{height:1px;background:var(--bor2);margin:16px 0}
.gm-section-title{font-size:13px;font-weight:700;margin-bottom:10px}
.gm-tl-card{flex:1;min-width:180px;background:var(--sur);border:1px solid var(--bor2);border-radius:var(--radius-lg);padding:14px}
.gm-tl-title{font-size:13px;font-weight:700;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--bor2)}
.gm-tl-item{font-size:12px;color:var(--muted);margin-bottom:7px;display:flex;gap:6px}
.gm-cant-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12px;color:var(--muted)}
.gm-cant-item{display:flex;gap:6px;align-items:flex-start}
.gm-flash{animation:gmFlash .3s ease}
@keyframes gmFlash{0%{opacity:.3;transform:scale(.97)}100%{opacity:1;transform:scale(1)}}
`;

function useInjectCSS() {
  useEffect(() => {
    if (document.getElementById('gm-styles')) return;
    const el = document.createElement('style');
    el.id = 'gm-styles';
    el.textContent = CSS;
    document.head.appendChild(el);
    return () => el.remove();
  }, []);
}

// ═══════════════════════════════════════════════
//  SHARED COMPONENTS
// ═══════════════════════════════════════════════
function GameHeader({ title, meta, badge, badgeType = 'b' }) {
  return (
    <div className="gm-hdr">
      <span className="gm-hdr-title">{title}</span>
      <div className="gm-hdr-meta">
        {meta}
        {badge && <span className={`gm-badge ${badgeType}`}>{badge}</span>}
      </div>
    </div>
  );
}

function Progress({ current, total }) {
  const pct = Math.round((current / total) * 100);
  return (
    <div className="gm-prg-wrap">
      <div className="gm-prg-row"><span>التقدم</span><span>{pct}%</span></div>
      <div className="gm-prg"><div className="gm-prg-fill" style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

function ResultScreen({ icon, score, total, message, onRetry, onAlt, altLabel }) {
  return (
    <div className="gm-result gm-flash">
      <div className="gm-result-ico">{icon}</div>
      <div className="gm-result-score">{score} / {total}</div>
      <div className="gm-result-msg">{message}</div>
      <div className="gm-result-btns">
        <button className="gm-btn primary" onClick={onRetry}>إعادة المحاولة 🔄</button>
        {onAlt && <button className="gm-btn" onClick={onAlt}>{altLabel}</button>}
      </div>
    </div>
  );
}

function BloodTag({ type }) {
  return <span className="gm-blood-tag">{type}</span>;
}

// ═══════════════════════════════════════════════
//  GAME 1 — QUIZ
// ═══════════════════════════════════════════════
function QuizGame({ onSwitchTab }) {
  const [idx,     setIdx]     = useState(0);
  const [score,   setScore]   = useState(0);
  const [chosen,  setChosen]  = useState(null); // index picked
  const [done,    setDone]    = useState(false);
  const [flash,   setFlash]   = useState(false);

  const q = QUESTIONS[idx];

  const restart = useCallback(() => {
    setIdx(0); setScore(0); setChosen(null); setDone(false); setFlash(false);
  }, []);

  const triggerFlash = () => { setFlash(false); requestAnimationFrame(() => setFlash(true)); };

  const pick = useCallback((i) => {
    if (chosen !== null) return;
    setChosen(i);
    const correct = i === q.ans;
    if (correct) setScore(s => s + 1);
    setTimeout(() => {
      const nextIdx = idx + 1;
      if (nextIdx >= QUESTIONS.length) {
        setDone(true);
      } else {
        setIdx(nextIdx);
        setChosen(null);
        triggerFlash();
      }
    }, 1400);
  }, [chosen, idx, q]);

  if (done) {
    const pct = score / QUESTIONS.length;
    return (
      <>
        <GameHeader title="اختبار المعلومات" badge="انتهى" />
        <div className="gm-body">
          <ResultScreen
            icon={pct >= .75 ? '🏆' : pct >= .5 ? '👍' : '📚'}
            score={score}
            total={QUESTIONS.length}
            message={pct >= .75 ? 'ممتاز! أنت خبير في التبرع بالدم 🎉' : pct >= .5 ? 'جيد — هناك المزيد لتتعلمه' : 'راجع معلوماتك وحاول مجدداً 📚'}
            onRetry={restart}
            onAlt={() => onSwitchTab('compat')}
            altLabel="خريطة التوافق 🔬"
          />
        </div>
      </>
    );
  }

  return (
    <>
      <GameHeader
        title="اختبار المعلومات"
        badge={`سؤال ${idx + 1} / ${QUESTIONS.length}`}
        meta={<span>النقاط: <strong>{score}</strong> ⭐</span>}
      />
      <div className={`gm-body ${flash ? 'gm-flash' : ''}`}>
        <Progress current={idx} total={QUESTIONS.length} />
        <div className="gm-qbox">{q.q}</div>
        <div className="gm-opts">
          {q.opts.map((opt, i) => {
            let cls = 'gm-opt';
            if (chosen !== null) {
              if (i === q.ans)              cls += ' correct';
              else if (i === chosen)        cls += ' wrong';
              else                          cls += ' faded';
            }
            return (
              <button key={i} className={cls} disabled={chosen !== null} onClick={() => pick(i)}>
                {opt}
              </button>
            );
          })}
        </div>
        {chosen !== null && (
          <div className="gm-exp">💡 {q.exp}</div>
        )}
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════
//  GAME 2 — BLOOD TYPE MATCH
// ═══════════════════════════════════════════════
function buildMatchRound() {
  const donor      = DONORS[Math.floor(Math.random() * DONORS.length)];
  const receivers  = COMPAT[donor];
  const correct    = receivers[Math.floor(Math.random() * receivers.length)];
  const wrong      = ALL_TYPES.filter(t => !receivers.includes(t));
  const choices    = [correct, ...wrong.sort(() => .5 - Math.random()).slice(0, 3)].sort(() => .5 - Math.random());
  return { donor, receivers, choices };
}

function MatchGame({ onSwitchTab }) {
  const [round,   setRound]   = useState(1);
  const [score,   setScore]   = useState(0);
  const [current, setCurrent] = useState(() => buildMatchRound());
  const [result,  setResult]  = useState(null); // { chosen, correct }
  const [flash,   setFlash]   = useState(false);

  const restart = useCallback(() => {
    setRound(1); setScore(0); setCurrent(buildMatchRound()); setResult(null); setFlash(false);
  }, []);

  const pick = useCallback((t) => {
    if (result) return;
    const correct = current.receivers.includes(t);
    setResult({ chosen: t, correct });
    if (correct) setScore(s => s + 1);
    setTimeout(() => {
      setRound(r => r + 1);
      setCurrent(buildMatchRound());
      setResult(null);
      setFlash(f => !f);
    }, 1700);
  }, [result, current]);

  if (round > 8) {
    const pct = score / 8;
    return (
      <>
        <GameHeader title="مطابقة فصائل الدم" badge="انتهى" />
        <div className="gm-body">
          <ResultScreen
            icon={pct >= .75 ? '🏆' : '👍'}
            score={score}
            total={8}
            message={pct >= .75 ? 'رائع! تعرف توافق الفصائل ممتاز 🎉' : 'راجع خريطة التوافق وحاول تاني'}
            onRetry={restart}
            onAlt={() => onSwitchTab('compat')}
            altLabel="خريطة التوافق 🔬"
          />
        </div>
      </>
    );
  }

  return (
    <>
      <GameHeader
        title="مطابقة فصائل الدم"
        badge={`جولة ${round} / 8`}
        meta={<span>النقاط: <strong>{score}</strong> ⭐</span>}
      />
      <div className="gm-body gm-flash" key={round}>
        <Progress current={round - 1} total={8} />
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 6 }}>فصيلة الدم المتبرع</div>
          <div className="gm-blood-display">{current.donor}</div>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 8 }}>أي فصيلة يمكنها استقبال هذا الدم؟</div>
        </div>
        <div className="gm-opts">
          {current.choices.map(t => {
            let cls = 'gm-opt';
            if (result) {
              if (current.receivers.includes(t))        cls += ' correct';
              else if (t === result.chosen && !result.correct) cls += ' wrong';
              else                                       cls += ' faded';
            }
            return (
              <button
                key={t}
                className={cls}
                disabled={!!result}
                style={{ fontSize: '1.2rem', fontWeight: 900 }}
                onClick={() => pick(t)}
              >
                {t}
              </button>
            );
          })}
        </div>
        {result && (
          <div className="gm-exp" style={{ textAlign: 'center' }}>
            {result.correct ? '✅ صح! ' : '❌ خطأ. '}
            {current.donor} يمكن التبرع لـ:{' '}
            {current.receivers.map(x => <BloodTag key={x} type={x} />).reduce((a, b) => [a, ' ', b])}
          </div>
        )}
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════
//  GAME 3 — SPIN WHEEL
// ═══════════════════════════════════════════════
function SpinGame() {
  const canvasRef   = useRef(null);
  const rafRef      = useRef(null);
  const [deg,       setDeg]       = useState(0);
  const [spinning,  setSpinning]  = useState(false);
  const [result,    setResult]    = useState(null);
  const [count,     setCount]     = useState(0);
  const degRef      = useRef(0);

  const drawWheel = useCallback((angle) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx  = canvas.getContext('2d');
    const cx   = 120, cy = 120, r = 112;
    const n    = CHALLENGES.length;
    const sa   = (2 * Math.PI) / n;
    const rDeg = angle * Math.PI / 180;

    ctx.clearRect(0, 0, 240, 240);
    for (let i = 0; i < n; i++) {
      const start = rDeg + i * sa - Math.PI / 2;
      const end   = start + sa;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = WHEEL_COLORS[i];
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.1)';
      ctx.lineWidth = 1;
      ctx.stroke();
      // emoji
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rDeg + i * sa + sa / 2 - Math.PI / 2);
      ctx.translate(72, 0);
      ctx.rotate(-(rDeg + i * sa + sa / 2 - Math.PI / 2));
      ctx.font = '16px serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(CHALLENGES[i].ico, 0, 0);
      ctx.restore();
    }
    // center
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, 2 * Math.PI);
    ctx.fillStyle = '#fff';
    ctx.fill();
  }, []);

  useEffect(() => {
    drawWheel(degRef.current);
  }, [drawWheel]);

  const spin = useCallback(() => {
    if (spinning) return;
    setSpinning(true);
    setResult(null);
    const extra  = 1440 + Math.floor(Math.random() * 360);
    const target = degRef.current + extra;
    const from   = degRef.current;
    const start  = performance.now();
    const dur    = 3200;

    function frame(now) {
      const t    = Math.min((now - start) / dur, 1);
      const ease = 1 - Math.pow(1 - t, 4);
      const cur  = from + (target - from) * ease;
      drawWheel(cur);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        degRef.current = target % 360;
        setDeg(degRef.current);
        setSpinning(false);
        setCount(c => c + 1);
        const idx = Math.floor(((360 - degRef.current) / 360) * CHALLENGES.length) % CHALLENGES.length;
        setResult(CHALLENGES[idx]);
        drawWheel(degRef.current);
      }
    }
    rafRef.current = requestAnimationFrame(frame);
  }, [spinning, drawWheel]);

  useEffect(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  const colorMap = {
    danger:  { bg: 'rgba(239,68,68,.12)',   txt: '#f87171', bor: 'rgba(239,68,68,.25)'  },
    warning: { bg: 'rgba(245,158,11,.12)',  txt: '#fbbf24', bor: 'rgba(245,158,11,.25)' },
    info:    { bg: 'rgba(59,130,246,.12)',  txt: '#60a5fa', bor: 'rgba(59,130,246,.25)' },
    success: { bg: 'rgba(34,197,94,.12)',   txt: '#4ade80', bor: 'rgba(34,197,94,.25)'  },
  };

  return (
    <>
      <GameHeader
        title="عجلة التحديات"
        badge="يومي"
        meta={<span>الدورات: <strong>{count}</strong></span>}
      />
      <div className="gm-body" style={{ textAlign: 'center' }}>
        <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
          دوّر العجلة واقبل التحدي — هل أنت مستعد؟ 😄
        </p>
        <div className="gm-wheel-wrap">
          <div className="gm-wheel-ptr">▼</div>
          <canvas ref={canvasRef} className="gm-wheel-canvas" width={240} height={240} />
        </div>
        <button
          className="gm-btn primary"
          onClick={spin}
          disabled={spinning}
          style={{ marginBottom: 14 }}
        >
          {spinning ? '🌀 جاري الدوران...' : '🎰 أدوّر العجلة!'}
        </button>
        {result && (() => {
          const col = colorMap[result.color];
          return (
            <div
              className="gm-challenge gm-flash"
              style={{ background: col.bg, borderColor: col.bor }}
            >
              <div className="gm-challenge-ico">{result.ico}</div>
              <div className="gm-challenge-lbl" style={{ color: col.txt }}>تحديك اليوم</div>
              <div className="gm-challenge-txt" style={{ color: col.txt }}>{result.text}</div>
            </div>
          );
        })()}
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════
//  GAME 4 — COMPAT MAP
// ═══════════════════════════════════════════════
function CompatMap() {
  return (
    <>
      <GameHeader
        title="خريطة توافق فصائل الدم"
        meta={
          <>
            <span className="gm-badge g">✅ متوافق</span>
            <span className="gm-badge r">❌ غير متوافق</span>
          </>
        }
      />
      <div className="gm-body">
        <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
          الصفوف = المتبرع · الأعمدة = المستقبل · اضغط على أي خلية للتفاصيل
        </p>
        {DONORS.map(d => (
          <div key={d} style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <BloodTag type={d} />
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                يمكن التبرع لـ {COMPAT[d].length} فصيلة
              </span>
            </div>
            <div className="gm-compat-grid">
              {ALL_TYPES.map(t => {
                const can = COMPAT[d].includes(t);
                return (
                  <div
                    key={t}
                    className={`gm-compat-cell ${can ? 'can' : 'cant'}`}
                    title={`${d} → ${t}: ${can ? 'متوافق ✅' : 'غير متوافق ❌'}`}
                  >
                    {t}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <div className="gm-divider" />
        <div className="gm-section-title">ملاحظات مهمة</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13, color: 'var(--muted)' }}>
          {[
            { type: 'O-',  note: 'المتبرع العالمي — يمكن لأي شخص استقباله في الطوارئ' },
            { type: 'AB+', note: 'المستقبل العالمي — يمكنه استقبال أي فصيلة دم'        },
            { type: 'O-',  note: 'أندر الفصائل — لا يزيد عن 7% من سكان العالم'        },
          ].map((n, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <BloodTag type={n.type} />
              {n.note}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════
//  GAME 5 — FACTS
// ═══════════════════════════════════════════════
function Facts() {
  return (
    <>
      <GameHeader title="أرقام ومعلومات عن الدم" badge="مرجع سريع" />
      <div className="gm-body">
        <div className="gm-section-title">أرقام مهمة</div>
        <div className="gm-info-grid">
          {FACTS.map((f, i) => (
            <div key={i} className="gm-info-card">
              <div className="gm-info-num">
                {f.num}
                <span style={{ fontSize: 14, fontWeight: 400, color: 'var(--muted)' }}> {f.unit}</span>
              </div>
              <div className="gm-info-lbl">{f.label}</div>
            </div>
          ))}
        </div>

        <div className="gm-divider" />
        <div className="gm-section-title">رحلة التبرع — خطوة بخطوة</div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {TIMELINE.map((t, i) => (
            <div key={i} className="gm-tl-card">
              <div className="gm-tl-title">{t.step}</div>
              {t.items.map((item, j) => (
                <div key={j} className="gm-tl-item">
                  <span style={{ color: 'var(--rg)', flexShrink: 0 }}>•</span>
                  {item}
                </div>
              ))}
            </div>
          ))}
        </div>

        <div className="gm-divider" />
        <div className="gm-section-title">من لا يستطيع التبرع؟</div>
        <div className="gm-cant-grid">
          {CANT_DONATE.map((item, i) => (
            <div key={i} className="gm-cant-item">
              <span style={{ color: 'var(--red-txt)', flexShrink: 0 }}>✗</span>
              {item}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════
//  MAIN EXPORT
// ═══════════════════════════════════════════════
const TABS = [
  { id: 'quiz',   ico: '🧠', label: 'اختبار المعلومات', desc: '8 أسئلة عن التبرع بالدم'      },
  { id: 'match',  ico: '🩸', label: 'مطابقة الفصائل',   desc: 'توافق فصائل الدم — 8 جولات'  },
  { id: 'spin',   ico: '🎰', label: 'عجلة التحديات',    desc: 'تحديات يومية للمتبرعين'       },
  { id: 'compat', ico: '🔬', label: 'خريطة التوافق',    desc: 'مرجع كامل لكل فصائل الدم'    },
  { id: 'facts',  ico: '📊', label: 'أرقام ومعلومات',   desc: 'حقائق مثيرة عن الدم'         },
];

export default function Games() {
  useInjectCSS();
  const [active, setActive] = useState('quiz');
  const [quizKey, setQuizKey] = useState(0);

  const switchTab = useCallback((id) => {
    setActive(id);
    if (id === 'quiz') setQuizKey(k => k + 1);
  }, []);

  const gameComponent = {
    quiz:   <QuizGame  key={quizKey} onSwitchTab={switchTab} />,
    match:  <MatchGame key={active}  onSwitchTab={switchTab} />,
    spin:   <SpinGame  key="spin" />,
    compat: <CompatMap />,
    facts:  <Facts     />,
  }[active];

  return (
    <div className="gm-root" dir="rtl">
      <h1 className="gm-h1">🎮 ألعاب تعليمية</h1>
      <p className="gm-sub">تعلّم عن التبرع بالدم بطريقة ممتعة — اختر لعبة وابدأ</p>

      <div className="gm-tab-bar">
        {TABS.map(t => (
          <div
            key={t.id}
            className={`gm-tab ${active === t.id ? 'on' : ''}`}
            onClick={() => switchTab(t.id)}
          >
            <div>
              <span style={{ marginLeft: 6 }}>{t.ico}</span>
              <span className="gm-tab-label">{t.label}</span>
            </div>
            <div className="gm-tab-desc">{t.desc}</div>
          </div>
        ))}
      </div>

      <div className="gm-area">
        {gameComponent}
      </div>
    </div>
  );
}