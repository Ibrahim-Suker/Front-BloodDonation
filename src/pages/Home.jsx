import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// ─── DATA ────────────────────────────────────────────────────
const STATS = [
  { num: '12,480', label: 'متبرع مسجل',    suffix: '+' },
  { num: '3,260',  label: 'تبرع ناجح',      suffix: '+' },
  { num: '48',     label: 'حملة نشطة',      suffix: ''  },
  { num: '8',      label: 'فصائل دم',        suffix: ''  },
];

const FEATURES = [
  { icon: '🩸', title: 'تبرع بسهولة',       desc: 'سجّل تبرعك بالدم الكامل أو البلازما وتابع الموافقة مباشرة'        },
  { icon: '🆘', title: 'اطلب الدم فوراً',    desc: 'أرسل طلب عاجل مع تحديد المستشفى والمدينة والكمية المطلوبة'       },
  { icon: '🔔', title: 'إشعارات فورية',      desc: 'يصلك إشعار لحظي لما يكون في طلب عاجل لفصيلة دمك في منطقتك'    },
  { icon: '📍', title: 'حملات التبرع',       desc: 'اكتشف أقرب حملات التبرع بالموقع الجغرافي الدقيق على الخريطة'   },
  { icon: '📰', title: 'محتوى توعوي',        desc: 'مقالات طبية متخصصة ونظام تعليمي تفاعلي عن التبرع بالدم'        },
  { icon: '🛡', title: 'آمان كامل',          desc: 'JWT + ASP.NET Identity — نظام أدوار متكامل: متبرع / محتاج / أدمن' },
];

const STEPS = [
  { n: '01', title: 'سجّل حسابك',     desc: 'أنشئ حساباً كمتبرع أو كمحتاج للدم في دقيقة واحدة',   icon: '👤' },
  { n: '02', title: 'أكمل ملفك',      desc: 'أضف فصيلة دمك ومعلوماتك لنوصلك بالأشخاص المناسبين', icon: '📋' },
  { n: '03', title: 'تبرع أو اطلب',   desc: 'سجّل تبرعك أو أرسل طلب دم عاجل في ثوانٍ',            icon: '🩸' },
  { n: '04', title: 'أنقذ حياة',      desc: 'تبرعك الواحد يمكن أن ينقذ حياة 3 أشخاص',              icon: '❤️' },
];

const TESTIMONIALS = [
  { name: 'أحمد محمد',   role: 'متبرع منذ 2022',  blood: 'A+',  text: 'المنصة سهّلت عليّ جداً تتبع تبرعاتي ومعرفة مواعيد التبرع القادمة. أنصح كل شخص بالتسجيل.' },
  { name: 'سارة علي',    role: 'محتاجة دم',        blood: 'O-',  text: 'في وقت الأزمة وجدنا متبرعاً مناسباً خلال ساعات بسبب نظام الإشعارات. شكراً من القلب.' },
  { name: 'كريم سامي',   role: 'متبرع منذ 2021',  blood: 'B+',  text: 'سهولة الاستخدام رائعة والإشعارات الفورية خلّتني أعرف على طول لو في حاجة عاجلة قريبة مني.' },
];

const BLOOD_TYPES = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

// API base — غيّرها حسب الـ port بتاعك
const API = import.meta.env.VITE_API_URL ?? 'https://localhost:7085';

const URGENT_TICKERS = [
  '🚨 طلب عاجل: فصيلة O- في مستشفى القاهرة التخصصي',
  '🚨 طلب عاجل: فصيلة AB+ في مستشفى الدمرداش',
  '🚨 طلب عاجل: فصيلة B- في مستشفى أبو الريش',
  '📣 حملة تبرع جديدة في الجيزة — 25 يونيو',
  '✅ تم إنقاذ 3 أشخاص اليوم بفضل متبرعينا',
];

const FOOTER_LINKS = {
  'روابط سريعة': [
    { label: 'الرئيسية',   to: '/'          },
    { label: 'الحملات',    to: '/campaigns' },
    { label: 'المدونة',    to: '/blog'      },
    { label: 'سجّل الآن', to: '/register'  },
  ],
  'تعلّم أكثر': [
    { label: 'عن التبرع بالدم', to: '/info/blood'       },
    { label: 'عن البلازما',     to: '/info/plasma'      },
    { label: 'فصائل الدم',      to: '/info/blood-types' },
    { label: 'العب واتعلم',     to: '/games'            },
  ],
  'حسابك': [
    { label: 'تسجيل الدخول', to: '/login'    },
    { label: 'إنشاء حساب',   to: '/register' },
    { label: 'ملفي الشخصي',  to: '/profile'  },
  ],
};

// ─── ANIMATED COUNTER ─────────────────────────────────────
function Counter({ value, suffix }) {
  const [display, setDisplay] = useState('0');
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const raw    = parseInt(value.replace(/,/g, ''), 10);
          const dur    = 1800;
          const steps  = 60;
          const inc    = raw / steps;
          let  cur     = 0;
          const timer  = setInterval(() => {
            cur += inc;
            if (cur >= raw) { cur = raw; clearInterval(timer); }
            setDisplay(Math.floor(cur).toLocaleString('ar-EG').replace(/٠-٩/g, d => d));
          }, dur / steps);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value]);

  return <span ref={ref}>{display}{suffix}</span>;
}

// ─── BLOOD DROP SVG ───────────────────────────────────────
function BloodDrop({ size = 40, opacity = 1, animated = false }) {
  return (
    <svg width={size} height={size * 1.2} viewBox="0 0 40 48" fill="none"
      style={{ opacity, animation: animated ? 'dropFloat 3s ease-in-out infinite' : 'none' }}>
      <path d="M20 2 C20 2 4 20 4 30 C4 39.4 11.2 46 20 46 C28.8 46 36 39.4 36 30 C36 20 20 2 20 2Z"
        fill="url(#dg)" />
      <defs>
        <linearGradient id="dg" x1="20" y1="2" x2="20" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF2244" />
          <stop offset="100%" stopColor="#8B000F" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// ─── URGENT TICKER ────────────────────────────────────────
function UrgentTicker() {
  const [idx, setIdx] = useState(0);
  const [fade, setFade] = useState(true);

  useEffect(() => {
    const t = setInterval(() => {
      setFade(false);
      setTimeout(() => {
        setIdx(i => (i + 1) % URGENT_TICKERS.length);
        setFade(true);
      }, 300);
    }, 3500);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="ticker">
      <span className="ticker-label">LIVE</span>
      <span className="ticker-dot" />
      <span className="ticker-text" style={{ opacity: fade ? 1 : 0, transition: 'opacity .3s' }}>
        {URGENT_TICKERS[idx]}
      </span>
    </div>
  );
}

// ─── HOME ─────────────────────────────────────────────────
export default function Home() {
  const { user } = useAuth();
  const [activeBlood, setActiveBlood] = useState(null);

  // ── Campaigns — GET /api/campaigns ──────────────────────
  const [campaigns,     setCampaigns]     = useState([]);
  const [campLoading,   setCampLoading]   = useState(true);

  // ── Blog — GET /api/blog ─────────────────────────────────
  const [posts,         setPosts]         = useState([]);
  const [blogLoading,   setBlogLoading]   = useState(true);

  useEffect(() => {
    fetch(`${API}/api/campaigns`)
      .then(r => r.ok ? r.json() : [])
      .then(data => setCampaigns((data ?? []).slice(0, 3)))
      .catch(() => setCampaigns([]))
      .finally(() => setCampLoading(false));

    fetch(`${API}/api/blog`)
      .then(r => r.ok ? r.json() : [])
      .then(data => setPosts((data ?? []).slice(0, 3)))
      .catch(() => setPosts([]))
      .finally(() => setBlogLoading(false));
  }, []);

  const donorLink    = user?.role === 'Donor'    ? '/donor'    : '/register';
  const receiverLink = user?.role === 'Receiver' ? '/receiver' : '/register';

  return (
    <div className="home" dir="rtl">

      {/* ════════════════════════════════════════
          URGENT TICKER
      ════════════════════════════════════════ */}
      <UrgentTicker />

      {/* ════════════════════════════════════════
          HERO
      ════════════════════════════════════════ */}
      <section className="hero-section">

        {/* BG layers */}
        <div className="hero-grid"  aria-hidden />
        <div className="hero-glow1" aria-hidden />
        <div className="hero-glow2" aria-hidden />

        {/* floating drops */}
        <div className="hero-drops" aria-hidden>
          {[
            { s:28, t:'12%', r:'8%',  op:.18, del:'0s'   },
            { s:18, t:'25%', r:'18%', op:.12, del:'1.2s' },
            { s:22, t:'60%', r:'4%',  op:.15, del:'2.1s' },
            { s:14, t:'72%', r:'22%', op:.1,  del:'.7s'  },
            { s:32, t:'40%', l:'5%',  op:.14, del:'1.8s' },
            { s:16, t:'20%', l:'15%', op:.1,  del:'3s'   },
          ].map((d, i) => (
            <div key={i} style={{
              position:'absolute', top:d.t,
              right: d.r, left: d.l,
              animationDelay: d.del,
            }}>
              <BloodDrop size={d.s} opacity={d.op} animated />
            </div>
          ))}
        </div>

        <div className="hero-content">
          <div className="hero-badge">
            <BloodDrop size={14} opacity={1} />
            المنصة الأولى للتبرع بالدم في مصر
          </div>

          <h1 className="hero-h1">
            تبرعك اليوم
            <span className="hero-h1-accent">ينقذ حياة الغد</span>
          </h1>

          <p className="hero-sub">
            منصة متكاملة تربط المتبرعين بالدم بالمحتاجين إليه —
            بنظام إشعارات فوري، وحملات تبرع، ومحتوى توعوي شامل
          </p>

          <div className="hero-ctas">
            <Link to={donorLink} className="cta-primary">
              <BloodDrop size={18} opacity={1} />
              أنا متبرع
            </Link>
            <Link to={receiverLink} className="cta-secondary">
              🆘 أحتاج دماً
            </Link>
            {!user && (
              <Link to="/login" className="cta-ghost">تسجيل الدخول</Link>
            )}
          </div>

          {/* Stats */}
          <div className="hero-stats">
            {STATS.map((s, i) => (
              <div key={i} className="hero-stat">
                <span className="hero-stat-num">
                  <Counter value={s.num} suffix={s.suffix} />
                </span>
                <span className="hero-stat-lbl">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* scroll hint */}
        <div className="hero-scroll" aria-hidden>
          <div className="hero-scroll-line" />
          <span>اكتشف أكثر</span>
        </div>
      </section>

      {/* ════════════════════════════════════════
          BLOOD TYPES STRIP
      ════════════════════════════════════════ */}
      <section className="blood-strip">
        <div className="blood-strip-inner">
          <p className="blood-strip-label">فصائل الدم المدعومة</p>
          <div className="blood-strip-types">
            {BLOOD_TYPES.map(t => (
              <button
                key={t}
                className={`blood-chip${activeBlood === t ? ' active' : ''}`}
                onClick={() => setActiveBlood(activeBlood === t ? null : t)}
              >
                {t}
              </button>
            ))}
          </div>
          {activeBlood && (
            <p className="blood-strip-info">
              {activeBlood === 'O-'  && '⭐ المتبرع العالمي — يمكنه التبرع لأي فصيلة في الطوارئ'}
              {activeBlood === 'AB+' && '⭐ المستقبل العالمي — يمكنه استقبال أي فصيلة دم'}
              {activeBlood === 'O+'  && 'يمكن التبرع لـ A+, B+, AB+, O+'}
              {activeBlood === 'A+'  && 'يمكن التبرع لـ A+, AB+ فقط'}
              {activeBlood === 'A-'  && 'يمكن التبرع لـ A+, A-, AB+, AB-'}
              {activeBlood === 'B+'  && 'يمكن التبرع لـ B+, AB+ فقط'}
              {activeBlood === 'B-'  && 'يمكن التبرع لـ B+, B-, AB+, AB-'}
              {activeBlood === 'AB-' && 'يمكن التبرع لـ AB+, AB- فقط'}
            </p>
          )}
        </div>
      </section>

      {/* ════════════════════════════════════════
          FEATURES
      ════════════════════════════════════════ */}
      <section className="section features-section">
        <div className="section-inner">
          <div className="section-head">
            <span className="section-eyebrow">المميزات</span>
            <h2 className="section-title">كل ما تحتاجه في مكان واحد</h2>
            <p className="section-sub">
              نظام متكامل يخدم المتبرعين والمحتاجين والإداريين بواجهة سهلة وسريعة
            </p>
          </div>
          <div className="features-grid">
            {FEATURES.map((f, i) => (
              <div key={i} className="feature-card" style={{ '--delay': `${i * 80}ms` }}>
                <div className="feature-icon">{f.icon}</div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
                <div className="feature-line" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          HOW IT WORKS
      ════════════════════════════════════════ */}
      <section className="section steps-section">
        <div className="section-inner">
          <div className="section-head">
            <span className="section-eyebrow">كيف تعمل</span>
            <h2 className="section-title">أربع خطوات وكفى</h2>
          </div>
          <div className="steps-grid">
            {STEPS.map((s, i) => (
              <div key={i} className="step-card">
                <div className="step-number">{s.n}</div>
                <div className="step-icon">{s.icon}</div>
                <h3 className="step-title">{s.title}</h3>
                <p className="step-desc">{s.desc}</p>
                {i < STEPS.length - 1 && <div className="step-arrow" aria-hidden>→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          IMPACT BANNER
      ════════════════════════════════════════ */}
      <section className="impact-section">
        <div className="impact-inner">
          <div className="impact-drop"><BloodDrop size={60} opacity={0.35} animated /></div>
          <div className="impact-text">
            <h2 className="impact-title">كل 2 ثانية يحتاج شخص ما للدم</h2>
            <p className="impact-sub">
              في مصر يُحتاج إلى أكثر من 1.5 مليون وحدة دم سنوياً.
              تبرعك ليس مجرد سائل — هو حياة، هو أمل، هو ثانية تنفس إضافية.
            </p>
            <Link to={donorLink} className="cta-primary">ابدأ رحلة التبرع الآن</Link>
          </div>
          <div className="impact-stat-col">
            <div className="impact-stat"><span>1.5M+</span><small>وحدة دم محتاجة سنوياً في مصر</small></div>
            <div className="impact-stat"><span>3</span><small>أشخاص تنقذهم كل وحدة دم</small></div>
            <div className="impact-stat"><span>90</span><small>يوم فترة التعافي بين التبرعات</small></div>
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          TESTIMONIALS
      ════════════════════════════════════════ */}
      <section className="section testimonials-section">
        <div className="section-inner">
          <div className="section-head">
            <span className="section-eyebrow">قصص حقيقية</span>
            <h2 className="section-title">كلام أهل الثقة</h2>
          </div>
          <div className="testimonials-grid">
            {TESTIMONIALS.map((t, i) => (
              <div key={i} className="tcard">
                <div className="tcard-quote">"</div>
                <p className="tcard-text">{t.text}</p>
                <div className="tcard-author">
                  <div className="tcard-avatar">{t.name[0]}</div>
                  <div>
                    <div className="tcard-name">{t.name}</div>
                    <div className="tcard-role">{t.role}</div>
                  </div>
                  <span className="tcard-blood">{t.blood}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ════════════════════════════════════════
          CAMPAIGNS PREVIEW
      ════════════════════════════════════════ */}
      {(campLoading || campaigns.length > 0) && (
      <section className="section campaigns-section">
        <div className="section-inner">
          <div className="section-head">
            <span className="section-eyebrow">حملات نشطة</span>
            <h2 className="section-title">أقرب حملات التبرع إليك</h2>
            <p className="section-sub">حملات منظمة في أماكن مختلفة — انضم وكن جزءاً من التغيير</p>
          </div>

          {campLoading ? (
            <div className="cards-skeleton">
              {[1,2,3].map(i => <div key={i} className="skeleton-card" />)}
            </div>
          ) : (
            <div className="camp-grid">
              {campaigns.map(c => (
                <div key={c.id} className="camp-card">
                  <div className="camp-img">
                    {c.imageUrl
                      ? <img src={c.imageUrl} alt={c.title} style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                      : '📍'
                    }
                  </div>
                  <div className="camp-body">
                    <h3 className="camp-title">{c.title}</h3>
                    <p className="camp-loc">📍 {c.location}</p>
                    <div className="camp-dates">
                      <span>📅 {new Date(c.startDate).toLocaleDateString('ar-EG', { day:'numeric', month:'long' })}</span>
                      <span>🏁 {new Date(c.endDate).toLocaleDateString('ar-EG', { day:'numeric', month:'long' })}</span>
                    </div>
                    {c.description && (
                      <p className="camp-desc">{c.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ textAlign:'center', marginTop:'2rem' }}>
            <Link to="/campaigns" className="cta-ghost">عرض كل الحملات ←</Link>
          </div>
        </div>
      </section>
      )}

      {/* ════════════════════════════════════════
          BLOG PREVIEW
      ════════════════════════════════════════ */}
      {(blogLoading || posts.length > 0) && (
      <section className="section blog-section">
        <div className="section-inner">
          <div className="section-head">
            <span className="section-eyebrow">المدونة</span>
            <h2 className="section-title">آخر المقالات الطبية</h2>
            <p className="section-sub">محتوى توعوي متخصص كتبه أطباء وخبراء في مجال التبرع بالدم</p>
          </div>

          {blogLoading ? (
            <div className="cards-skeleton">
              {[1,2,3].map(i => <div key={i} className="skeleton-card" />)}
            </div>
          ) : (
            <div className="blog-grid">
              {posts.map(p => (
                <Link key={p.id} to={`/blog/${p.id}`} className="blog-card">
                  <div className="blog-img">
                    {p.imageUrl
                      ? <img src={p.imageUrl} alt={p.title} style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                      : '📰'
                    }
                  </div>
                  <div className="blog-body">
                    <span className="blog-tag">مقال</span>
                    <h3 className="blog-title">{p.title}</h3>
                    <div className="blog-meta">
                      <span>📅 {new Date(p.createdAt).toLocaleDateString('ar-EG', { day:'numeric', month:'long', year:'numeric' })}</span>
                      <span>💬 {p.comments?.length ?? 0} تعليق</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <div style={{ textAlign:'center', marginTop:'2rem' }}>
            <Link to="/blog" className="cta-ghost">قراءة المزيد ←</Link>
          </div>
        </div>
      </section>
      )}

      {/* ════════════════════════════════════════
          CTA FINAL
      ════════════════════════════════════════ */}
      <section className="cta-section">
        <div className="cta-section-inner">
          <div className="cta-bg-drops" aria-hidden>
            <BloodDrop size={120} opacity={0.06} animated />
          </div>
          <h2 className="cta-section-title">
            انضم اليوم وكن سبباً في إنقاذ حياة
          </h2>
          <p className="cta-section-sub">
            سجّل مجاناً الآن واختر دورك — متبرع أو محتاج للدم
          </p>
          <div className="cta-section-btns">
            <Link to="/register" className="cta-primary cta-lg">إنشاء حساب مجاني</Link>
            <Link to="/campaigns" className="cta-ghost cta-lg">استعرض الحملات</Link>
          </div>
          <p className="cta-section-note">
            لديك حساب بالفعل؟{' '}
            <Link to="/login" style={{ color: 'var(--rg)', textDecoration: 'underline' }}>
              سجّل دخولك
            </Link>
          </p>
        </div>
      </section>

      {/* ════════════════════════════════════════
          FOOTER
      ════════════════════════════════════════ */}
      <footer className="footer">
        <div className="footer-inner">

          {/* Brand */}
          <div className="footer-brand">
            <div className="footer-logo">
              <BloodDrop size={22} opacity={1} />
              DamPlus
            </div>
            <p className="footer-tagline">
              منصة التبرع بالدم الأولى في مصر —<br />
              نربط المتبرعين بالمحتاجين بشكل آمن وسريع
            </p>
            <div className="footer-socials">
              {['𝕏','in','f','▶'].map((s, i) => (
                <button key={i} className="footer-social">{s}</button>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title} className="footer-col">
              <h4 className="footer-col-title">{title}</h4>
              {links.map(l => (
                <Link key={l.to} to={l.to} className="footer-link">{l.label}</Link>
              ))}
            </div>
          ))}

          {/* Contact */}
          <div className="footer-col">
            <h4 className="footer-col-title">تواصل معنا</h4>
            <div className="footer-contact">
              <span>📧 info@damplus.eg</span>
              <span>📞 19XXX</span>
              <span>📍 القاهرة، مصر</span>
            </div>
            <div className="footer-badges">
              <span className="footer-badge">🔒 JWT Secured</span>
              <span className="footer-badge">✅ ASP.NET Core</span>
            </div>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} DamPlus — جميع الحقوق محفوظة</span>
          <div className="footer-bottom-links">
            <span>سياسة الخصوصية</span>
            <span>·</span>
            <span>شروط الاستخدام</span>
          </div>
        </div>
      </footer>

      {/* ════════════════════════════════════════
          STYLES
      ════════════════════════════════════════ */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@300;400;600;700;900&family=Syne:wght@700;800;900&display=swap');

        .home {
          --r: #C8102E;
          --rd: #8B000F;
          --rg: #FF2040;
          --bg:   #080810;
          --bg2:  #0E0E18;
          --bg3:  #141420;
          --sur:  #1A1A26;
          --sur2: #20202C;
          --bor:  rgba(200,16,46,.22);
          --bor2: rgba(255,255,255,.07);
          --txt:  #EDEAF5;
          --muted:#7874A0;
          --hint: #504C6A;
          --radius: 10px;
          --radius-lg: 16px;
          font-family: 'Cairo', sans-serif;
          background: var(--bg);
          color: var(--txt);
          overflow-x: hidden;
        }

        /* ── KEYFRAMES ── */
        @keyframes dropFloat {
          0%,100% { transform: translateY(0px) rotate(-3deg); }
          50%      { transform: translateY(-12px) rotate(3deg); }
        }
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(22px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes scrollLine {
          0%   { transform: scaleY(0); transform-origin: top; }
          50%  { transform: scaleY(1); transform-origin: top; }
          51%  { transform: scaleY(1); transform-origin: bottom; }
          100% { transform: scaleY(0); transform-origin: bottom; }
        }
        @keyframes pulse {
          0%,100% { opacity:.6; transform:scale(1);   }
          50%      { opacity:1;  transform:scale(1.06); }
        }

        /* ═══ HERO ══════════════════════════════════ */
        .hero-section {
          position: relative;
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 5rem 1.5rem 4rem;
          text-align: center;
          overflow: hidden;
        }
        .hero-grid {
          position: absolute; inset: 0;
          background-image:
            linear-gradient(rgba(200,16,46,.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(200,16,46,.04) 1px, transparent 1px);
          background-size: 52px 52px;
        }
        .hero-glow1 {
          position: absolute; top:-15%; right:-10%;
          width: 55vw; height: 55vw; border-radius: 50%;
          background: radial-gradient(circle, rgba(200,16,46,.18), transparent 65%);
          animation: pulse 5s ease-in-out infinite;
        }
        .hero-glow2 {
          position: absolute; bottom:-10%; left:-8%;
          width: 40vw; height: 40vw; border-radius: 50%;
          background: radial-gradient(circle, rgba(200,16,46,.12), transparent 65%);
          animation: pulse 6s ease-in-out infinite reverse;
        }
        .hero-drops { position: absolute; inset: 0; pointer-events: none; }
        .hero-content {
          position: relative;
          max-width: 780px;
          animation: fadeUp .7s ease both;
        }
        .hero-badge {
          display: inline-flex; align-items: center; gap: .5rem;
          background: rgba(200,16,46,.1);
          border: 1px solid var(--bor);
          border-radius: 50px;
          padding: .3rem 1rem;
          font-size: .78rem;
          color: #FF7A90;
          margin-bottom: 1.6rem;
        }
        .hero-h1 {
          font-family: 'Syne', sans-serif;
          font-size: clamp(2.4rem, 6vw, 5rem);
          font-weight: 900;
          line-height: 1.1;
          margin-bottom: 1.4rem;
        }
        .hero-h1-accent {
          display: block;
          background: linear-gradient(135deg, var(--rg), #FF8A60);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .hero-sub {
          font-size: 1.05rem;
          color: var(--muted);
          max-width: 520px;
          margin: 0 auto 2.4rem;
          line-height: 1.9;
        }

        /* CTAs */
        .hero-ctas { display: flex; gap: .8rem; justify-content: center; flex-wrap: wrap; margin-bottom: 3rem; }
        .cta-primary {
          display: inline-flex; align-items: center; gap: .5rem;
          background: linear-gradient(135deg, var(--r), var(--rd));
          border: none; cursor: pointer;
          padding: .75rem 1.9rem; border-radius: var(--radius-lg);
          font-family: 'Cairo', sans-serif; font-size: .95rem; font-weight: 700;
          color: #fff; text-decoration: none; transition: .25s;
          box-shadow: 0 4px 28px rgba(200,16,46,.4);
        }
        .cta-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 36px rgba(200,16,46,.6); }
        .cta-primary.cta-lg { padding: .9rem 2.4rem; font-size: 1rem; }
        .cta-secondary {
          display: inline-flex; align-items: center; gap: .5rem;
          background: rgba(200,16,46,.1);
          border: 1px solid var(--bor);
          cursor: pointer; padding: .75rem 1.9rem; border-radius: var(--radius-lg);
          font-family: 'Cairo', sans-serif; font-size: .95rem; font-weight: 700;
          color: #FF7A90; text-decoration: none; transition: .25s;
        }
        .cta-secondary:hover { background: rgba(200,16,46,.18); border-color: rgba(200,16,46,.4); }
        .cta-ghost {
          display: inline-flex; align-items: center;
          background: none;
          border: 1px solid rgba(237,234,245,.12);
          cursor: pointer; padding: .75rem 1.9rem; border-radius: var(--radius-lg);
          font-family: 'Cairo', sans-serif; font-size: .95rem;
          color: var(--muted); text-decoration: none; transition: .25s;
        }
        .cta-ghost:hover { border-color: var(--bor); color: var(--txt); }
        .cta-ghost.cta-lg { padding: .9rem 2.4rem; font-size: 1rem; }

        /* Stats */
        .hero-stats {
          display: flex; gap: 2.5rem; justify-content: center; flex-wrap: wrap;
          padding-top: 2.5rem;
          border-top: 1px solid var(--bor2);
        }
        .hero-stat { text-align: center; }
        .hero-stat-num {
          display: block;
          font-family: 'Syne', sans-serif;
          font-size: 2rem; font-weight: 900;
          background: linear-gradient(135deg, var(--rg), #FF8A60);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .hero-stat-lbl { font-size: .78rem; color: var(--muted); }

        /* Scroll hint */
        .hero-scroll {
          position: absolute; bottom: 2rem; left: 50%; transform: translateX(-50%);
          display: flex; flex-direction: column; align-items: center; gap: .4rem;
          font-size: .7rem; color: var(--hint); letter-spacing: 1px;
        }
        .hero-scroll-line {
          width: 1px; height: 36px;
          background: linear-gradient(to bottom, transparent, var(--r));
          animation: scrollLine 2s ease-in-out infinite;
        }

        /* ═══ BLOOD STRIP ════════════════════════════ */
        .blood-strip {
          background: var(--bg2);
          border-top: 1px solid var(--bor2);
          border-bottom: 1px solid var(--bor2);
          padding: 1.4rem 1.5rem;
        }
        .blood-strip-inner { max-width: 900px; margin: 0 auto; text-align: center; }
        .blood-strip-label { font-size: .72rem; color: var(--hint); letter-spacing: 2px; text-transform: uppercase; margin-bottom: .9rem; }
        .blood-strip-types { display: flex; flex-wrap: wrap; gap: .5rem; justify-content: center; }
        .blood-chip {
          background: rgba(200,16,46,.08); border: 1px solid var(--bor2);
          border-radius: 8px; padding: .35rem .8rem;
          font-size: .82rem; font-weight: 900; color: var(--muted);
          cursor: pointer; transition: .2s; font-family: 'Cairo', sans-serif;
        }
        .blood-chip:hover { border-color: var(--bor); color: var(--txt); }
        .blood-chip.active { background: rgba(200,16,46,.18); border-color: var(--r); color: var(--rg); box-shadow: 0 0 14px rgba(200,16,46,.25); }
        .blood-strip-info { margin-top: .9rem; font-size: .82rem; color: #FF7A90; animation: fadeUp .2s ease; }

        /* ═══ SECTIONS ───────────────────────────── */
        .section { padding: 5rem 1.5rem; }
        .section-inner { max-width: 1060px; margin: 0 auto; }
        .section-head { text-align: center; margin-bottom: 3rem; }
        .section-eyebrow {
          font-size: .7rem; color: var(--r); letter-spacing: 3px;
          text-transform: uppercase; font-weight: 700; display: block; margin-bottom: .6rem;
        }
        .section-title { font-family: 'Syne', sans-serif; font-size: clamp(1.6rem, 3.5vw, 2.4rem); font-weight: 800; margin-bottom: .7rem; }
        .section-sub { font-size: .92rem; color: var(--muted); max-width: 480px; margin: 0 auto; line-height: 1.8; }

        /* ═══ FEATURES ═══════════════════════════ */
        .features-section { background: var(--bg2); }
        .features-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.1rem; }
        .feature-card {
          background: var(--sur); border: 1px solid var(--bor2);
          border-radius: var(--radius-lg); padding: 1.6rem;
          position: relative; overflow: hidden;
          transition: .25s; animation: fadeUp .5s ease both;
          animation-delay: var(--delay);
        }
        .feature-card:hover { border-color: var(--bor); transform: translateY(-4px); box-shadow: 0 10px 32px rgba(200,16,46,.12); }
        .feature-line {
          position: absolute; bottom: 0; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, transparent, var(--r), transparent);
          opacity: 0; transition: .3s;
        }
        .feature-card:hover .feature-line { opacity: 1; }
        .feature-icon { font-size: 1.9rem; margin-bottom: .9rem; }
        .feature-title { font-size: .95rem; font-weight: 800; margin-bottom: .45rem; }
        .feature-desc { font-size: .82rem; color: var(--muted); line-height: 1.75; }

        /* ═══ STEPS ══════════════════════════════ */
        .steps-section { background: var(--bg); }
        .steps-grid {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 1.2rem; position: relative;
        }
        .step-card {
          background: var(--sur2); border: 1px solid var(--bor2);
          border-radius: var(--radius-lg); padding: 1.8rem 1.4rem;
          text-align: center; position: relative;
        }
        .step-number {
          font-family: 'Syne', sans-serif; font-size: 2.8rem; font-weight: 900;
          background: linear-gradient(135deg, var(--r), var(--rd));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
          opacity: .25; line-height: 1; margin-bottom: .5rem;
        }
        .step-icon { font-size: 1.8rem; margin-bottom: .7rem; }
        .step-title { font-size: .95rem; font-weight: 800; margin-bottom: .4rem; }
        .step-desc { font-size: .8rem; color: var(--muted); line-height: 1.7; }
        .step-arrow {
          position: absolute; top: 50%; right: -16px;
          transform: translateY(-50%);
          font-size: 1.2rem; color: var(--r); z-index: 1;
        }
        @media (max-width: 640px) { .step-arrow { display: none; } }

        /* ═══ IMPACT ═════════════════════════════ */
        .impact-section {
          background: linear-gradient(135deg, #0E0008, #180010, #0A0A18);
          border-top: 1px solid var(--bor);
          border-bottom: 1px solid var(--bor);
          padding: 4.5rem 1.5rem;
        }
        .impact-inner {
          max-width: 1060px; margin: 0 auto;
          display: grid; grid-template-columns: auto 1fr auto;
          gap: 2.5rem; align-items: center;
        }
        .impact-drop { display: flex; align-items: center; }
        .impact-title { font-family: 'Syne', sans-serif; font-size: clamp(1.4rem, 3vw, 2.2rem); font-weight: 900; margin-bottom: .8rem; }
        .impact-sub { font-size: .88rem; color: var(--muted); line-height: 1.85; margin-bottom: 1.4rem; max-width: 500px; }
        .impact-stat-col { display: flex; flex-direction: column; gap: 1rem; min-width: 160px; }
        .impact-stat span { display: block; font-family: 'Syne', sans-serif; font-size: 1.8rem; font-weight: 900; color: var(--rg); }
        .impact-stat small { font-size: .74rem; color: var(--muted); }
        @media (max-width: 768px) {
          .impact-inner { grid-template-columns: 1fr; text-align: center; }
          .impact-drop { justify-content: center; }
          .impact-stat-col { flex-direction: row; justify-content: center; flex-wrap: wrap; }
          .impact-stat { text-align: center; min-width: 100px; }
        }

        /* ═══ TESTIMONIALS ═══════════════════════ */
        .testimonials-section { background: var(--bg2); }
        .testimonials-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.2rem; }
        .tcard {
          background: var(--sur); border: 1px solid var(--bor2);
          border-radius: var(--radius-lg); padding: 1.6rem;
          position: relative; overflow: hidden; transition: .25s;
        }
        .tcard:hover { border-color: var(--bor); transform: translateY(-3px); }
        .tcard-quote {
          font-family: 'Syne', sans-serif; font-size: 4rem; line-height: .8;
          color: var(--r); opacity: .35; margin-bottom: .8rem;
        }
        .tcard-text { font-size: .86rem; color: var(--muted); line-height: 1.85; margin-bottom: 1.2rem; }
        .tcard-author { display: flex; align-items: center; gap: .8rem; }
        .tcard-avatar {
          width: 36px; height: 36px; border-radius: 50%;
          background: linear-gradient(135deg, var(--r), var(--rd));
          display: flex; align-items: center; justify-content: center;
          font-size: .85rem; font-weight: 800; color: #fff; flex-shrink: 0;
        }
        .tcard-name { font-size: .85rem; font-weight: 800; }
        .tcard-role { font-size: .72rem; color: var(--hint); }
        .tcard-blood {
          margin-right: auto;
          background: rgba(200,16,46,.15); border: 1px solid var(--bor);
          border-radius: 6px; padding: .18rem .6rem;
          font-size: .75rem; font-weight: 900; color: var(--rg);
        }

        /* ═══ CTA FINAL ═══════════════════════════ */
        .cta-section {
          padding: 5rem 1.5rem;
          background: var(--bg);
          text-align: center;
          position: relative;
          overflow: hidden;
        }
        .cta-bg-drops {
          position: absolute; top: 50%; left: 50%;
          transform: translate(-50%, -50%);
          pointer-events: none;
        }
        .cta-section-inner { position: relative; max-width: 640px; margin: 0 auto; }
        .cta-section-title { font-family: 'Syne', sans-serif; font-size: clamp(1.6rem, 3.5vw, 2.4rem); font-weight: 900; margin-bottom: .9rem; }
        .cta-section-sub { font-size: .92rem; color: var(--muted); line-height: 1.8; margin-bottom: 2rem; }
        .cta-section-btns { display: flex; gap: .8rem; justify-content: center; flex-wrap: wrap; margin-bottom: 1.2rem; }
        .cta-section-note { font-size: .8rem; color: var(--hint); }

        /* ═══ RESPONSIVE ═════════════════════════ */
        @media (max-width: 600px) {
          .hero-stats { gap: 1.2rem; }
          .hero-stat-num { font-size: 1.5rem; }
          .section { padding: 3.5rem 1rem; }
          .cta-primary, .cta-secondary, .cta-ghost { padding: .65rem 1.4rem; font-size: .88rem; }
        }

        /* ═══ SKELETON ════════════════════════════ */
        @keyframes shimmer {
          0%   { background-position: -600px 0; }
          100% { background-position:  600px 0; }
        }
        .cards-skeleton { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px,1fr)); gap: 1.1rem; }
        .skeleton-card {
          height: 220px; border-radius: var(--radius-lg);
          background: linear-gradient(90deg, var(--sur) 25%, var(--sur2) 50%, var(--sur) 75%);
          background-size: 600px 100%;
          animation: shimmer 1.4s infinite linear;
          border: 1px solid var(--bor2);
        }
        .camp-desc { font-size: .75rem; color: var(--hint); line-height: 1.6; margin-top: .5rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

        /* ═══ TICKER ══════════════════════════════ */
        .ticker {
          background: rgba(200,16,46,.1);
          border-bottom: 1px solid var(--bor);
          padding: .5rem 1.5rem;
          display: flex; align-items: center; gap: .7rem;
          font-size: .78rem; overflow: hidden;
        }
        .ticker-label {
          background: var(--r); color: #fff;
          padding: .15rem .5rem; border-radius: 4px;
          font-size: .65rem; font-weight: 900; letter-spacing: 1px;
          flex-shrink: 0; animation: tickerPulse 1.5s ease-in-out infinite;
        }
        @keyframes tickerPulse { 0%,100%{opacity:1} 50%{opacity:.6} }
        .ticker-dot { width:5px; height:5px; border-radius:50%; background:var(--r); flex-shrink:0; }
        .ticker-text { color: #FF7A90; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

        /* ═══ CAMPAIGNS ═══════════════════════════ */
        .campaigns-section { background: var(--bg); }
        .camp-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px,1fr)); gap: 1.1rem; }
        .camp-card {
          background: var(--sur); border: 1px solid var(--bor2);
          border-radius: var(--radius-lg); overflow: hidden;
          transition: .25s; cursor: pointer;
        }
        .camp-card:hover { border-color: var(--bor); transform: translateY(-4px); box-shadow: 0 10px 28px rgba(200,16,46,.12); }
        .camp-img {
          height: 120px; background: linear-gradient(135deg, #1A0008, #0D0D1A);
          display: flex; align-items: center; justify-content: center;
          font-size: 2.8rem; position: relative;
        }
        .camp-urgent {
          position: absolute; top: .5rem; right: .5rem;
          background: var(--r); border-radius: 50px;
          padding: .15rem .55rem; font-size: .65rem; color: #fff; font-weight: 700;
        }
        .camp-body { padding: 1rem 1.1rem; }
        .camp-title { font-size: .9rem; font-weight: 800; margin-bottom: .3rem; }
        .camp-loc { font-size: .75rem; color: var(--muted); margin-bottom: .5rem; }
        .camp-dates { display: flex; gap: .4rem; flex-wrap: wrap; }
        .camp-dates span { background: var(--bg3); padding: .18rem .5rem; border-radius: 5px; font-size: .67rem; color: var(--muted); }

        /* ═══ BLOG ════════════════════════════════ */
        .blog-section { background: var(--bg2); }
        .blog-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px,1fr)); gap: 1.1rem; }
        .blog-card {
          background: var(--sur); border: 1px solid var(--bor2);
          border-radius: var(--radius-lg); overflow: hidden;
          text-decoration: none; color: inherit; transition: .25s; display: block;
        }
        .blog-card:hover { border-color: var(--bor); transform: translateY(-4px); box-shadow: 0 10px 28px rgba(200,16,46,.1); }
        .blog-img {
          height: 140px; background: linear-gradient(135deg, var(--bg3), #0A0A18);
          display: flex; align-items: center; justify-content: center;
          font-size: 3rem; border-bottom: 1px solid var(--bor2);
        }
        .blog-body { padding: 1.1rem; }
        .blog-tag { font-size: .65rem; color: var(--r); letter-spacing: 1.5px; text-transform: uppercase; font-weight: 700; display: block; margin-bottom: .4rem; }
        .blog-title { font-size: .9rem; font-weight: 800; line-height: 1.5; margin-bottom: .7rem; }
        .blog-meta { display: flex; justify-content: space-between; font-size: .7rem; color: var(--muted); }

        /* ═══ FOOTER ══════════════════════════════ */
        .footer {
          background: var(--bg2);
          border-top: 1px solid var(--bor2);
        }
        .footer-inner {
          max-width: 1060px; margin: 0 auto;
          padding: 3.5rem 1.5rem 2.5rem;
          display: grid;
          grid-template-columns: 1.6fr repeat(4, 1fr);
          gap: 2rem;
        }
        .footer-logo {
          display: flex; align-items: center; gap: .5rem;
          font-family: 'Syne', sans-serif; font-size: 1.3rem; font-weight: 800;
          color: var(--rg); margin-bottom: .8rem;
        }
        .footer-tagline { font-size: .8rem; color: var(--muted); line-height: 1.8; margin-bottom: 1rem; }
        .footer-socials { display: flex; gap: .4rem; }
        .footer-social {
          width: 32px; height: 32px; border-radius: 8px;
          background: var(--sur); border: 1px solid var(--bor2);
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          font-size: .8rem; color: var(--muted); transition: .2s;
        }
        .footer-social:hover { border-color: var(--bor); color: var(--txt); }
        .footer-col-title { font-size: .72rem; color: var(--txt); font-weight: 800; letter-spacing: 1px; text-transform: uppercase; margin-bottom: .9rem; }
        .footer-link {
          display: block; font-size: .82rem; color: var(--muted);
          text-decoration: none; margin-bottom: .5rem; transition: .15s;
        }
        .footer-link:hover { color: var(--rg); }
        .footer-contact { display: flex; flex-direction: column; gap: .45rem; font-size: .8rem; color: var(--muted); margin-bottom: 1rem; }
        .footer-badges { display: flex; flex-direction: column; gap: .35rem; }
        .footer-badge {
          font-size: .68rem; color: var(--hint);
          background: var(--sur); border: 1px solid var(--bor2);
          border-radius: 6px; padding: .2rem .6rem; display: inline-block;
        }
        .footer-bottom {
          max-width: 1060px; margin: 0 auto;
          padding: 1.2rem 1.5rem;
          border-top: 1px solid var(--bor2);
          display: flex; justify-content: space-between; align-items: center;
          flex-wrap: wrap; gap: .8rem;
          font-size: .75rem; color: var(--hint);
        }
        .footer-bottom-links { display: flex; gap: .6rem; }
        @media (max-width: 900px) {
          .footer-inner { grid-template-columns: 1fr 1fr; }
          .footer-brand { grid-column: 1 / -1; }
        }
        @media (max-width: 560px) {
          .footer-inner { grid-template-columns: 1fr; }
          .footer-bottom { flex-direction: column; text-align: center; }
        }
      `}</style>

    </div>
  );
}