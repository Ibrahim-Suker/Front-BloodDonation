import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, BLOOD_TYPES, ROLE_LABELS, ROLE_ICONS } from '../context/AuthContext';
import api from '../services/api';

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [campaigns, setCampaigns] = useState([]);
  const [posts,     setPosts]     = useState([]);
  const [stats,     setStats]     = useState(null);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    const fetches = [
      api.get('/api/campaigns').then(r => setCampaigns(r.data.slice(0, 3))).catch(() => {}),
      api.get('/api/blog').then(r => setPosts(r.data.slice(0, 3))).catch(() => {}),
    ];

    // لو Admin مسجّل دخول → جيب الإحصائيات الحقيقية
    if (user?.role === 'Admin') {
      fetches.push(
        api.get('/api/admin/dashboard').then(r => setStats(r.data)).catch(() => {})
      );
    }

    Promise.all(fetches).finally(() => setLoading(false));
  }, [user]);

  // ─── الـ role الـ destination ─────────────────
  const roleDest = user?.role === 'Admin' ? '/admin'
    : user?.role === 'Donor'    ? '/donor'
    : user?.role === 'Receiver' ? '/receiver'
    : null;

  // ─── Stats display ────────────────────────────
  // لو Admin → أرقام حقيقية | لو مش مسجّل → أرقام ثابتة
  const displayStats = stats
    ? [
        { num: stats.totalUsers,        lbl: 'مستخدم مسجّل' },
        { num: stats.totalDonations,    lbl: 'تبرع ناجح' },
        { num: stats.activeCampaigns,   lbl: 'حملة نشطة' },
        { num: stats.totalBloodRequests, lbl: 'طلب دم معالج' },
      ]
    : [
        { num: '12,480', lbl: 'متبرع مسجّل' },
        { num: '3,260',  lbl: 'تبرع ناجح' },
        { num: '48',     lbl: 'حملة نشطة' },
        { num: '142',    lbl: 'طلب دم معالج' },
      ];

  return (
    <div className="pg">

      {/* ══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      <div className="hero">
        <div className="hero-bg" />
        <div className="hero-grid" />
        <div className="hero-orb orb1" />
        <div className="hero-orb orb2" />

        <div className="hero-content">

          {/* ─── مش مسجّل دخول ─── */}
          {!user && (
            <>
              <div className="hero-badge">🩸 المنصة الأولى للتبرع بالدم في مصر</div>
              <h1 className="hero-h1">
                تبرعك اليوم
                <em>ينقذ حياة الغد</em>
              </h1>
              <p className="hero-sub">
                منصة متكاملة تربط المتبرعين بالدم بالمحتاجين،
                بشكل آمن وسريع وفعّال
              </p>
              <div className="hero-btns">
                <Link to="/register" className="cta">🩸 سجّل كمتبرع</Link>
                <Link to="/register" className="cta2">🆘 أحتاج دماً</Link>
                <Link to="/login" style={{ color: 'var(--muted)', fontSize: '.85rem', textDecoration: 'underline', padding: '.75rem .5rem' }}>
                  تسجيل الدخول
                </Link>
              </div>
            </>
          )}

          {/* ─── مسجّل دخول ─── */}
          {user && (
            <>
              <div className="hero-badge">
                {ROLE_ICONS[user.role]} مرحباً بك في DamPlus
              </div>
              <h1 className="hero-h1">
                أهلاً، {user.fullName.split(' ')[0]}
                <em>نسعد بوجودك معنا</em>
              </h1>
              <p className="hero-sub">
                فصيلة دمك: <strong style={{ color: 'var(--rg)' }}>{BLOOD_TYPES[user.bloodType]}</strong>
                &nbsp;·&nbsp;
                {ROLE_LABELS[user.role]}
              </p>
              <div className="hero-btns">
                <button className="cta" onClick={() => navigate(roleDest)}>
                  📊 لوحة التحكم
                </button>
                {user.role === 'Donor' && (
                  <button className="cta2" onClick={() => navigate('/donor/donate')}>
                    🩸 تبرع الآن
                  </button>
                )}
                {user.role === 'Receiver' && (
                  <button className="cta2" onClick={() => navigate('/receiver/request')}>
                    🆘 طلب دم جديد
                  </button>
                )}
              </div>
            </>
          )}

          {/* ─── Stats ─── */}
          <div className="stats-row">
            {displayStats.map((s) => (
              <div key={s.lbl} className="st-item">
                <span className="st-num">{s.num}</span>
                <span className="st-lbl">{s.lbl}</span>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* ══════════════════════════════════════
          CAMPAIGNS — من الـ API
      ══════════════════════════════════════ */}
      <div className="section">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '.5rem' }}>
          <div>
            <div style={{ fontSize: '.68rem', color: 'var(--r)', letterSpacing: '3px', textTransform: 'uppercase', marginBottom: '.3rem' }}>الحملات</div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 900 }}>أحدث حملات التبرع النشطة</h2>
          </div>
          <Link to="/campaigns" className="btn-g" style={{ fontSize: '.8rem' }}>عرض الكل ←</Link>
        </div>

        {loading && <div className="loading"><div className="spinner" /></div>}

        {!loading && campaigns.length === 0 && (
          <div className="empty"><div className="empty-ico">📭</div>لا توجد حملات نشطة حالياً</div>
        )}

        {!loading && campaigns.length > 0 && (
          <div className="camp-grid">
            {campaigns.map(c => (
              <div key={c.id} className="camp-card">
                <div className="camp-img">
                  {c.imageUrl ? <img src={c.imageUrl} alt={c.title} /> : '📍'}
                  <span className="camp-urgbadge">نشطة</span>
                </div>
                <div className="camp-body">
                  <div className="camp-title">{c.title}</div>
                  <div className="camp-loc">📍 {c.location}</div>
                  <div className="camp-dates">
                    <span>📅 {new Date(c.startDate).toLocaleDateString('ar-EG')}</span>
                    <span>🏁 {new Date(c.endDate).toLocaleDateString('ar-EG')}</span>
                  </div>
                  {c.description && (
                    <p style={{ fontSize: '.75rem', color: 'var(--muted)', marginTop: '.6rem', lineHeight: 1.6 }}>
                      {c.description.substring(0, 90)}{c.description.length > 90 ? '...' : ''}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════
          BLOG — من الـ API
      ══════════════════════════════════════ */}
      <div style={{ background: 'var(--bg2)', borderTop: '1px solid var(--bor2)', borderBottom: '1px solid var(--bor2)' }}>
        <div className="section">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '.5rem' }}>
            <div>
              <div style={{ fontSize: '.68rem', color: 'var(--r)', letterSpacing: '3px', textTransform: 'uppercase', marginBottom: '.3rem' }}>المدونة</div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 900 }}>أحدث المقالات الطبية</h2>
            </div>
            <Link to="/blog" className="btn-g" style={{ fontSize: '.8rem' }}>عرض الكل ←</Link>
          </div>

          {loading && <div className="loading"><div className="spinner" /></div>}

          {!loading && posts.length === 0 && (
            <div className="empty"><div className="empty-ico">📭</div>لا توجد مقالات بعد</div>
          )}

          {!loading && posts.length > 0 && (
            <div className="blog-grid">
              {posts.map(p => (
                <Link key={p.id} to={`/blog/${p.id}`} style={{ textDecoration: 'none' }}>
                  <div className="blog-card">
                    <div className="blog-img">
                      {p.imageUrl ? <img src={p.imageUrl} alt={p.title} /> : '📰'}
                    </div>
                    <div className="blog-body">
                      <div className="blog-tag">مقالة</div>
                      <div className="blog-title">{p.title}</div>
                      <div className="blog-exc">
                        {p.content?.substring(0, 100)}{p.content?.length > 100 ? '...' : ''}
                      </div>
                      <div className="blog-meta">
                        <span>✍️ فريق DamPlus</span>
                        <span>
                          {new Date(p.createdAt).toLocaleDateString('ar-EG')}
                          &nbsp;·&nbsp;
                          {p.comments?.length ?? 0} تعليق
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════
          CTA — بس لو مش مسجّل دخول
      ══════════════════════════════════════ */}
      {!user && (
        <div style={{ background: 'linear-gradient(135deg,#1a0008,#0d0d20,#100018)', borderTop: '1px solid var(--bor)', borderBottom: '1px solid var(--bor)' }}>
          <div className="section" style={{ textAlign: 'center', padding: '3rem 2rem' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🩸</div>
            <h2 style={{ fontFamily: "'Syne',sans-serif", fontSize: 'clamp(1.5rem,4vw,2.2rem)', fontWeight: 800, marginBottom: '.8rem' }}>
              جاهز تنقذ حياة؟
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '.92rem', maxWidth: 400, margin: '0 auto 2rem' }}>
              انضم لآلاف المتبرعين ومحتاجي الدم على منصة DamPlus
            </p>
            <div style={{ display: 'flex', gap: '.8rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" className="cta" style={{ fontSize: '1rem', padding: '.8rem 2.2rem' }}>
                🩸 ابدأ الآن مجاناً
              </Link>
              <Link to="/campaigns" className="cta2" style={{ fontSize: '1rem', padding: '.8rem 2.2rem' }}>
                📍 اكتشف الحملات
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════
          FOOTER
      ══════════════════════════════════════ */}
      <footer style={{ background: 'var(--bg2)', borderTop: '1px solid var(--bor2)', padding: '2.5rem 2rem', textAlign: 'center' }}>
        <div style={{ fontFamily: "'Syne',sans-serif", fontSize: '1.3rem', fontWeight: 800, color: 'var(--rg)', marginBottom: '.4rem' }}>
          DamPlus
        </div>
        <p style={{ fontSize: '.78rem', color: 'var(--muted)', marginBottom: '1.2rem' }}>
          المنصة الأولى للتبرع بالدم في مصر
        </p>
        <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          {[
            ['/', 'الرئيسية'],
            ['/campaigns', 'الحملات'],
            ['/blog', 'المدونة'],
            ...(!user ? [['/register', 'إنشاء حساب'], ['/login', 'تسجيل الدخول']] : [[roleDest, 'لوحة التحكم'], ['/profile', 'ملفي الشخصي']]),
          ].map(([to, label]) => (
            <Link key={to} to={to}
              style={{ fontSize: '.8rem', color: 'var(--muted)', textDecoration: 'none', transition: '.2s' }}
              onMouseEnter={e => e.target.style.color = 'var(--rg)'}
              onMouseLeave={e => e.target.style.color = 'var(--muted)'}
            >
              {label}
            </Link>
          ))}
        </div>
        <div style={{ fontSize: '.72rem', color: '#444', borderTop: '1px solid var(--bor2)', paddingTop: '1rem' }}>
          © 2026 DamPlus — جميع الحقوق محفوظة · مشروع تخرج
        </div>
      </footer>

    </div>
  );
}