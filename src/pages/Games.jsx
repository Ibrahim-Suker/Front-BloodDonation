import { useState, useEffect, useCallback } from 'react';

// ═══════════════════════════════════════════════
//  GAME 1 — Quiz اختبار المعلومات
// ═══════════════════════════════════════════════
const quizQuestions = [
  { q: 'كل كم يوم يمكن للرجل التبرع بالدم الكامل؟', opts: ['30 يوم', '60 يوم', '90 يوم', '120 يوم'], ans: 2 },
  { q: 'كم شخصاً تنقذ وحدة الدم الواحدة؟', opts: ['شخص واحد', 'شخصين', '3 أشخاص', '5 أشخاص'], ans: 2 },
  { q: 'ما هي فصيلة الدم المتبرع العام؟', opts: ['A+', 'B-', 'AB+', 'O-'], ans: 3 },
  { q: 'ما هو أقل وزن مطلوب للتبرع بالدم؟', opts: ['40 كيلو', '50 كيلو', '60 كيلو', '70 كيلو'], ans: 1 },
  { q: 'كم دقيقة تستغرق عملية التبرع بالدم؟', opts: ['2-3 دقائق', '5-7 دقائق', '8-10 دقائق', '20-30 دقيقة'], ans: 2 },
  { q: 'ما هي فصيلة الدم المستقبل العام؟', opts: ['O+', 'AB+', 'AB-', 'A+'], ans: 1 },
  { q: 'كم يوم تحتاج البلازما للتعافي بعد التبرع؟', opts: ['24-48 ساعة', '7 أيام', '14 يوم', '30 يوم'], ans: 0 },
  { q: 'ما نسبة الماء في البلازما؟', opts: ['50%', '70%', '90%', '100%'], ans: 2 },
];

function QuizGame() {
  const [idx,     setIdx]     = useState(0);
  const [score,   setScore]   = useState(0);
  const [chosen,  setChosen]  = useState(null);
  const [done,    setDone]    = useState(false);
  const [answers, setAnswers] = useState([]);

  const q = quizQuestions[idx];

  const pick = (i) => {
    if (chosen !== null) return;
    setChosen(i);
    const correct = i === q.ans;
    if (correct) setScore(s => s + 1);
    setAnswers(p => [...p, { correct, chosen: i, ans: q.ans }]);
    setTimeout(() => {
      if (idx + 1 < quizQuestions.length) { setIdx(i2 => i2 + 1); setChosen(null); }
      else setDone(true);
    }, 1000);
  };

  const restart = () => { setIdx(0); setScore(0); setChosen(null); setDone(false); setAnswers([]); };

  if (done) return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <div style={{ fontSize: '3rem', marginBottom: '.8rem' }}>
        {score >= 6 ? '🏆' : score >= 4 ? '👍' : '📚'}
      </div>
      <div style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '.4rem' }}>
        {score} / {quizQuestions.length}
      </div>
      <div style={{ color: 'var(--muted)', fontSize: '.85rem', marginBottom: '1.5rem' }}>
        {score >= 6 ? 'ممتاز! أنت خبير في التبرع بالدم 🎉' : score >= 4 ? 'جيد! لكن هناك المزيد لتتعلمه' : 'راجع صفحات المعلومات وحاول مجدداً'}
      </div>
      <button className="btn-p" onClick={restart}>إعادة المحاولة 🔄</button>
    </div>
  );

  return (
    <div>
      {/* Progress */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '.8rem', fontSize: '.75rem', color: 'var(--muted)' }}>
        <span>سؤال {idx + 1} من {quizQuestions.length}</span>
        <span>النقاط: {score} ⭐</span>
      </div>
      <div className="prg" style={{ marginBottom: '1.2rem' }}>
        <div className="prg-fill" style={{ width: `${((idx) / quizQuestions.length) * 100}%`, transition: 'width .3s' }} />
      </div>

      {/* Question */}
      <div style={{ background: 'var(--bg3)', borderRadius: 10, padding: '1.2rem', marginBottom: '1rem', fontSize: '.95rem', fontWeight: 700, lineHeight: 1.6 }}>
        {q.q}
      </div>

      {/* Options */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.6rem' }}>
        {q.opts.map((opt, i) => {
          let bg = 'var(--sur)';
          let border = 'var(--bor2)';
          let color = 'var(--txt)';
          if (chosen !== null) {
            if (i === q.ans) { bg = 'rgba(34,197,94,.12)'; border = '#22c55e'; color = '#4ade80'; }
            else if (i === chosen && chosen !== q.ans) { bg = 'rgba(239,68,68,.12)'; border = '#ef4444'; color = '#f87171'; }
            else { bg = 'var(--bg3)'; color = 'var(--muted)'; }
          }
          return (
            <button key={i} onClick={() => pick(i)}
              style={{ background: bg, border: `1px solid ${border}`, borderRadius: 8, padding: '.7rem', cursor: chosen !== null ? 'default' : 'pointer', color, fontSize: '.82rem', fontFamily: "'Cairo',sans-serif", transition: '.2s', textAlign: 'center' }}>
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
//  GAME 2 — Blood Type Matcher
// ═══════════════════════════════════════════════
const matchPairs = [
  { donor: 'O-',  receivers: ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'] },
  { donor: 'AB+', receivers: ['AB+'] },
  { donor: 'O+',  receivers: ['A+', 'B+', 'O+', 'AB+'] },
  { donor: 'A-',  receivers: ['A+', 'A-', 'AB+', 'AB-'] },
];

function MatchGame() {
  const [q,       setQ]       = useState(() => matchPairs[Math.floor(Math.random() * matchPairs.length)]);
  const [choices, setChoices] = useState([]);
  const [result,  setResult]  = useState(null);
  const [score,   setScore]   = useState(0);
  const [round,   setRound]   = useState(1);

  const allTypes = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

  useEffect(() => {
    // اختار 4 خيارات عشوائية تشمل إجابة صح واحدة
    const correct = q.receivers[Math.floor(Math.random() * q.receivers.length)];
    const wrong   = allTypes.filter(t => !q.receivers.includes(t));
    const shuffled = [correct, ...wrong.sort(() => .5 - Math.random()).slice(0, 3)].sort(() => .5 - Math.random());
    setChoices(shuffled);
    setResult(null);
  }, [q]);

  const pick = (t) => {
    if (result) return;
    const correct = q.receivers.includes(t);
    setResult({ chosen: t, correct });
    if (correct) setScore(s => s + 1);
    setTimeout(() => {
      setRound(r => r + 1);
      setQ(matchPairs[Math.floor(Math.random() * matchPairs.length)]);
    }, 1200);
  };

  if (round > 8) return (
    <div style={{ textAlign: 'center', padding: '2rem' }}>
      <div style={{ fontSize: '3rem', marginBottom: '.8rem' }}>{score >= 6 ? '🏆' : '👍'}</div>
      <div style={{ fontSize: '1.5rem', fontWeight: 900, marginBottom: '.4rem' }}>{score} / 8</div>
      <div style={{ color: 'var(--muted)', fontSize: '.85rem', marginBottom: '1.5rem' }}>
        {score >= 6 ? 'رائع! تعرف توافق فصائل الدم كويس جداً' : 'راجع دليل فصائل الدم وحاول تاني'}
      </div>
      <button className="btn-p" onClick={() => { setRound(1); setScore(0); }}>العب تاني 🔄</button>
    </div>
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '.75rem', color: 'var(--muted)' }}>
        <span>جولة {round} من 8</span>
        <span>النقاط: {score} ⭐</span>
      </div>
      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <div style={{ fontSize: '.82rem', color: 'var(--muted)', marginBottom: '.5rem' }}>
          فصيلة الدم المتبرع:
        </div>
        <div style={{ display: 'inline-block', background: 'rgba(200,16,46,.15)', border: '2px solid var(--r)', borderRadius: 12, padding: '.8rem 2rem', fontSize: '2rem', fontWeight: 900, color: 'var(--rg)', fontFamily: "'Syne',sans-serif" }}>
          {q.donor}
        </div>
        <div style={{ fontSize: '.82rem', color: 'var(--muted)', marginTop: '.8rem' }}>
          أي من هذه الفصائل يمكنه استقبال هذا الدم؟
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '.7rem' }}>
        {choices.map(t => {
          const isCorrect = q.receivers.includes(t);
          const isChosen  = result?.chosen === t;
          let bg = 'var(--sur)'; let border = 'var(--bor2)'; let color = 'var(--txt)';
          if (result) {
            if (isChosen && isCorrect)  { bg = 'rgba(34,197,94,.12)'; border = '#22c55e'; color = '#4ade80'; }
            if (isChosen && !isCorrect) { bg = 'rgba(239,68,68,.12)'; border = '#ef4444'; color = '#f87171'; }
          }
          return (
            <button key={t} onClick={() => pick(t)}
              style={{ background: bg, border: `2px solid ${border}`, borderRadius: 10, padding: '.9rem', cursor: result ? 'default' : 'pointer', color, fontSize: '1.1rem', fontWeight: 900, fontFamily: "'Syne',sans-serif", transition: '.2s' }}>
              {t}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════
//  GAME 3 — Spin the Wheel نتيجة عشوائية
// ═══════════════════════════════════════════════
const challenges = [
  { ico: '🩸', text: 'احجز موعد تبرع خلال أسبوع!', color: '#ef4444' },
  { ico: '📤', text: 'شارك موقع DamPlus مع 3 أصدقاء', color: '#f97316' },
  { ico: '📚', text: 'اقرأ صفحة معلومات التبرع كاملة', color: '#eab308' },
  { ico: '💬', text: 'اكتب تعليقاً على مقال في المدونة', color: '#22c55e' },
  { ico: '🎯', text: 'أجب على كل أسئلة الاختبار صح', color: '#3b82f6' },
  { ico: '👥', text: 'اقنع صديق بالتسجيل في DamPlus', color: '#8b5cf6' },
  { ico: '🏆', text: 'تبرع بالدم وشارك تجربتك!', color: '#ec4899' },
  { ico: '⭐', text: 'أكمل ملفك الشخصي بالكامل', color: '#14b8a6' },
];

function SpinGame() {
  const [spinning,  setSpinning]  = useState(false);
  const [result,    setResult]    = useState(null);
  const [deg,       setDeg]       = useState(0);

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setResult(null);
    const extra  = 1440 + Math.floor(Math.random() * 360);
    const newDeg = deg + extra;
    setDeg(newDeg);
    setTimeout(() => {
      const idx = Math.floor(((360 - (newDeg % 360)) / 360) * challenges.length) % challenges.length;
      setResult(challenges[idx]);
      setSpinning(false);
    }, 3000);
  };

  const sliceAngle = 360 / challenges.length;

  return (
    <div style={{ textAlign: 'center' }}>
      <p style={{ color: 'var(--muted)', fontSize: '.82rem', marginBottom: '1.2rem' }}>
        العجلة هتكلفك بتحدي — هل تقبل؟ 😄
      </p>

      {/* Wheel */}
      <div style={{ position: 'relative', width: 220, height: 220, margin: '0 auto 1.2rem' }}>
        {/* Pointer */}
        <div style={{ position: 'absolute', top: -10, left: '50%', transform: 'translateX(-50%)', zIndex: 10, fontSize: '1.5rem' }}>▼</div>

        <div style={{
          width: 220, height: 220, borderRadius: '50%',
          border: '4px solid var(--bor2)',
          transform: `rotate(${deg}deg)`,
          transition: spinning ? 'transform 3s cubic-bezier(.17,.67,.12,.99)' : 'none',
          position: 'relative', overflow: 'hidden',
          background: `conic-gradient(${challenges.map((c, i) => `${c.color} ${i * sliceAngle}deg ${(i + 1) * sliceAngle}deg`).join(', ')})`,
        }}>
          {challenges.map((c, i) => (
            <div key={i} style={{
              position: 'absolute', top: '50%', left: '50%',
              transform: `rotate(${i * sliceAngle + sliceAngle / 2}deg) translateY(-70px)`,
              transformOrigin: '0 0',
              fontSize: '1.1rem',
            }}>
              {c.ico}
            </div>
          ))}
        </div>
      </div>

      <button className="btn-p" onClick={spin} disabled={spinning} style={{ marginBottom: '1.2rem' }}>
        {spinning ? '🌀 جاري الدوران...' : '🎰 أدوّر العجلة!'}
      </button>

      {result && (
        <div style={{ background: `${result.color}15`, border: `1px solid ${result.color}44`, borderRadius: 12, padding: '1.2rem', animation: 'pgIn .3s ease' }}>
          <div style={{ fontSize: '2rem', marginBottom: '.5rem' }}>{result.ico}</div>
          <div style={{ fontWeight: 800, fontSize: '.95rem', marginBottom: '.3rem', color: result.color }}>تحديك اليوم!</div>
          <div style={{ fontSize: '.85rem', color: 'var(--muted)' }}>{result.text}</div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════
//  MAIN GAMES PAGE
// ═══════════════════════════════════════════════
export default function Games() {
  const [activeGame, setActiveGame] = useState('quiz');

  const games = [
    { id: 'quiz',  label: '🧠 اختبار المعلومات',  desc: '8 أسئلة عن التبرع بالدم' },
    { id: 'match', label: '🩸 مطابقة الفصائل',    desc: 'مين يقدر يستقبل منين؟' },
    { id: 'spin',  label: '🎰 عجلة التحديات',      desc: 'تحديات ممتعة للمتبرعين' },
  ];

  const components = { quiz: <QuizGame />, match: <MatchGame />, spin: <SpinGame /> };

  return (
    <div className="pg">
      <div className="pg-head">
        <h1>🎮 ألعاب تعليمية</h1>
        <p>تعلّم عن التبرع بالدم بطريقة ممتعة</p>
      </div>

      {/* Game selector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '.8rem', marginBottom: '1.5rem' }}>
        {games.map(g => (
          <button key={g.id} onClick={() => setActiveGame(g.id)}
            style={{
              background: activeGame === g.id ? 'rgba(200,16,46,.12)' : 'var(--sur)',
              border: `1px solid ${activeGame === g.id ? 'var(--r)' : 'var(--bor2)'}`,
              borderRadius: 12, padding: '1rem', cursor: 'pointer', textAlign: 'center', transition: '.2s',
            }}>
            <div style={{ fontSize: '.95rem', fontWeight: 700, color: activeGame === g.id ? 'var(--rg)' : 'var(--txt)', marginBottom: '.2rem' }}>
              {g.label}
            </div>
            <div style={{ fontSize: '.72rem', color: 'var(--muted)' }}>{g.desc}</div>
          </button>
        ))}
      </div>

      {/* Game area */}
      <div style={{ background: 'var(--sur)', border: '1px solid var(--bor2)', borderRadius: 14, padding: '1.5rem', maxWidth: 520 }}>
        {components[activeGame]}
      </div>
    </div>
  );
}
