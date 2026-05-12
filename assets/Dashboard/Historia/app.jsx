// Historia GHP — Flutter dashboard prototype (rendered in HTML/React for review)
const { useState, useEffect, useRef, useMemo } = React;

// ─── Design tokens ──────────────────────────────────────────────
const C = {
  bg:       '#121212',
  surface:  '#1E1E1E',
  copper:   '#D2661E',
  gold:     '#D4AF37',
  success:  '#2E7D32',
  error:    '#C62828',
  warning:  '#F9A825',
  onSurface:'#ECECEC',
  onSurfaceDim: 'rgba(236,236,236,0.62)',
  onSurfaceFaint: 'rgba(236,236,236,0.38)',
};

// Glassmorphism card (matches Flutter recipe: blur 12, fill 5%, border 15%)
function Glass({ children, style = {}, fillPct = 5, borderPct = 15, radius = 16, hoverable = false, onClick, padding = 16 }) {
  const [hover, setHover] = useState(false);
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        position: 'relative',
        borderRadius: radius,
        padding,
        background: `rgba(255,255,255,${(fillPct + (hover && hoverable ? 2 : 0)) / 100})`,
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        border: `1px solid rgba(255,255,255,${borderPct / 100})`,
        boxShadow: hover && hoverable
          ? '0 8px 24px rgba(0,0,0,0.35)'
          : '0 2px 8px rgba(0,0,0,0.25)',
        transition: 'background 160ms ease, box-shadow 160ms ease',
        cursor: onClick ? 'pointer' : 'default',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ─── Icons (inline SVG, monoline) ───────────────────────────────
const Ico = {
  back: (s = 24, c = C.onSurface) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <path d="M15 18l-6-6 6-6" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  search: (s = 22, c = C.onSurface) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <circle cx="11" cy="11" r="7" stroke={c} strokeWidth="2"/>
      <path d="M20 20l-3.5-3.5" stroke={c} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  more: (s = 22, c = C.onSurface) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill={c}>
      <circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>
    </svg>
  ),
  check: (s = 28, c = '#fff') => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="11" fill={c === '#fff' ? C.success : 'transparent'} stroke={c === '#fff' ? 'none' : c} strokeWidth="2"/>
      <path d="M7 12.5l3.2 3.2L17 9" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  xCircle: (s = 28) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="11" fill={C.error}/>
      <path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#fff" strokeWidth="2.4" strokeLinecap="round"/>
    </svg>
  ),
  chevron: (s = 18, c = C.onSurfaceDim) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <path d="M9 6l6 6-6 6" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ),
  trash: (s = 22, c = C.error) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <path d="M4 7h16M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M10 11v7M14 11v7" stroke={c} strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  // category placeholder glyphs (PNG slot stand-ins)
  catPersonel: (s = 24) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="3.5" stroke="#FFB779" strokeWidth="2"/>
      <path d="M5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5" stroke="#FFB779" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  ),
  catPomieszczenia: (s = 24) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <path d="M4 10l8-5 8 5v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1v-9z" stroke="#6FE3D2" strokeWidth="2" strokeLinejoin="round"/>
    </svg>
  ),
  catKonserwacja: (s = 24) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <path d="M14.5 3.5a4 4 0 0 0-5 5l-6 6v4h4l6-6a4 4 0 0 0 5-5l-2.5 2.5-2-2 2.5-2.5z" stroke="#FFD27A" strokeWidth="2" strokeLinejoin="round"/>
    </svg>
  ),
  catChemia: (s = 24) => (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none">
      <path d="M9 3h6M10 3v6L5 19a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 19l-5-10V3" stroke="#FF8A80" strokeWidth="2" strokeLinejoin="round"/>
      <circle cx="11" cy="16" r="1" fill="#FF8A80"/>
      <circle cx="14" cy="18" r="0.8" fill="#FF8A80"/>
    </svg>
  ),
};

// ─── Data ───────────────────────────────────────────────────────
const CATEGORIES = {
  Personel:       { color: '#FFB779', icon: Ico.catPersonel,       accent: C.copper },
  Pomieszczenia:  { color: '#6FE3D2', icon: Ico.catPomieszczenia,  accent: C.gold   },
  Konserwacja:    { color: '#FFD27A', icon: Ico.catKonserwacja,    accent: C.copper },
  Chemia:         { color: '#FF8A80', icon: Ico.catChemia,         accent: C.gold   },
};

const FILTERS = ['Wszystkie', 'Personel', 'Pomieszczenia', 'Konserwacja', 'Chemia'];

const INITIAL_LOGS = [
  { id: 1, cat: 'Personel',      date: '10.05.2026 08:30', answers: [1,1,1,0,1] },
  { id: 2, cat: 'Pomieszczenia', date: '09.05.2026 14:00', answers: [1,1,1,1,1,1] },
  { id: 3, cat: 'Konserwacja',   date: '08.05.2026 09:15', answers: [1,0,0] },
  { id: 4, cat: 'Chemia',        date: '07.05.2026 11:00', answers: [1,1,1,1] },
  { id: 5, cat: 'Personel',      date: '06.05.2026 08:20', answers: [1,1,1,1,1,1,1,1] }, // +N overflow
  { id: 6, cat: 'Pomieszczenia', date: '05.05.2026 16:45', answers: [1,1,1,0,1,1] },
  { id: 7, cat: 'Chemia',        date: '04.05.2026 10:30', answers: [1,1,1] },
  { id: 8, cat: 'Konserwacja',   date: '03.05.2026 14:10', answers: [1,1,1,1,1] },
];

// ─── Stat chip ──────────────────────────────────────────────────
function StatChip({ label, value, color }) {
  return (
    <div style={{
      flex: 1, minWidth: 0,
      padding: '12px 14px',
      borderRadius: 14,
      background: 'rgba(255,255,255,0.04)',
      border: `1px solid ${color}55`,
      display: 'flex', flexDirection: 'column', gap: 4,
    }}>
      <div style={{
        fontSize: 11, fontWeight: 600, letterSpacing: 1.8,
        color: color, textTransform: 'uppercase',
      }}>{label}</div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span style={{ fontSize: 28, fontWeight: 600, color: C.onSurface, fontVariantNumeric: 'tabular-nums' }}>{value}</span>
        <span style={{ fontSize: 11, color: C.onSurfaceFaint, letterSpacing: 0.5 }}>30 DNI</span>
      </div>
    </div>
  );
}

// ─── Answer badge ───────────────────────────────────────────────
function AnswerBadge({ ok, n }) {
  const bg = n != null
    ? 'rgba(255,255,255,0.08)'
    : ok ? C.success : C.error;
  const fg = n != null ? C.onSurfaceDim : '#fff';
  return (
    <div style={{
      width: 28, height: 28, borderRadius: 8,
      background: bg,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexShrink: 0,
      border: n != null ? '1px solid rgba(255,255,255,0.10)' : 'none',
    }}>
      {n != null ? (
        <span style={{ fontSize: 11, fontWeight: 700, color: fg, letterSpacing: 0.3 }}>+{n}</span>
      ) : ok ? (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
          <path d="M5 12.5l4.5 4.5L19 7.5" stroke={fg} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      ) : (
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
          <path d="M5 5l14 14M19 5L5 19" stroke={fg} strokeWidth="3" strokeLinecap="round"/>
        </svg>
      )}
    </div>
  );
}

// ─── GHP log card ───────────────────────────────────────────────
function GhpLogCard({ log, onDelete, onOpen, accentVariant }) {
  const meta = CATEGORIES[log.cat];
  const allOk = log.answers.every(a => a === 1);
  const visible = log.answers.slice(0, 6);
  const overflow = Math.max(0, log.answers.length - 6);

  return (
    <Glass radius={18} padding={0} hoverable onClick={onOpen} style={{ overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'stretch', minHeight: 96 }}>
        {/* vertical accent line */}
        <div style={{
          width: 3, alignSelf: 'stretch', margin: '14px 0 14px 0',
          background: meta.accent, borderRadius: 2,
          marginLeft: 14,
        }} />

        {/* category icon block */}
        <div style={{
          width: 44, height: 44, borderRadius: 12, alignSelf: 'center',
          marginLeft: 12, marginRight: 14,
          background: '#181818',
          border: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          {meta.icon(26)}
        </div>

        {/* center */}
        <div style={{ flex: 1, minWidth: 0, padding: '14px 8px 14px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 15, fontWeight: 600, color: C.onSurface, letterSpacing: 0.2 }}>{log.cat}</span>
            <span style={{ fontSize: 12, color: C.onSurfaceDim, fontVariantNumeric: 'tabular-nums' }}>{log.date}</span>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {visible.map((a, i) => <AnswerBadge key={i} ok={a === 1} />)}
            {overflow > 0 && <AnswerBadge n={overflow} />}
          </div>
        </div>

        {/* status + chevron + delete */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 2,
          padding: '0 6px 0 4px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36 }}>
            {allOk ? Ico.check(28) : Ico.xCircle(28)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 20 }}>
            {Ico.chevron()}
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(log); }}
            aria-label="Usuń wpis"
            style={{
              width: 60, height: 60, minWidth: 60, minHeight: 60,
              border: 'none', background: 'transparent',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'pointer', borderRadius: 12,
              opacity: 0.95,
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(198,40,40,0.10)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            <span style={{ opacity: 0.40 }}>{Ico.trash(22)}</span>
          </button>
        </div>
      </div>
    </Glass>
  );
}

// ─── Filter pill ────────────────────────────────────────────────
function FilterPill({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        flexShrink: 0,
        padding: '9px 16px',
        borderRadius: 999,
        border: active ? '1px solid transparent' : '1px solid rgba(255,255,255,0.15)',
        background: active ? C.copper : 'rgba(255,255,255,0.04)',
        backdropFilter: 'blur(12px)',
        color: active ? '#fff' : C.onSurface,
        fontFamily: '"Work Sans", system-ui, sans-serif',
        fontSize: 13, fontWeight: active ? 600 : 500,
        letterSpacing: 0.3,
        cursor: 'pointer',
        boxShadow: active ? '0 4px 14px rgba(210,102,30,0.35)' : 'none',
        transition: 'all 140ms ease',
      }}
    >{label}</button>
  );
}

// ─── Snackbar ───────────────────────────────────────────────────
function Snackbar({ msg, onUndo, onClose }) {
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(onClose, 3600);
    return () => clearTimeout(t);
  }, [msg]);

  return (
    <div style={{
      position: 'absolute', left: 12, right: 12, bottom: 28,
      transform: msg ? 'translateY(0)' : 'translateY(80px)',
      opacity: msg ? 1 : 0,
      transition: 'all 220ms ease',
      pointerEvents: msg ? 'auto' : 'none',
      zIndex: 20,
    }}>
      <div style={{
        background: '#2A2A2A',
        border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 12,
        padding: '12px 14px 12px 16px',
        display: 'flex', alignItems: 'center', gap: 12,
        boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
        fontFamily: '"Work Sans", system-ui, sans-serif',
      }}>
        <span style={{ fontSize: 14, color: C.onSurface, flex: 1 }}>{msg || ''}</span>
        <button
          onClick={onUndo}
          style={{
            background: 'transparent', border: 'none',
            color: C.copper, fontWeight: 700, fontSize: 13,
            letterSpacing: 1.2, textTransform: 'uppercase',
            cursor: 'pointer', padding: '6px 10px',
            fontFamily: 'inherit',
          }}
        >COFNIJ</button>
      </div>
    </div>
  );
}

// ─── App bar ────────────────────────────────────────────────────
function GhpAppBar() {
  return (
    <div style={{
      padding: '10px 6px 10px 6px',
      display: 'flex', alignItems: 'center', gap: 4,
      background: C.bg,
      borderBottom: '1px solid rgba(255,255,255,0.04)',
    }}>
      <button style={ghpIconBtn}>{Ico.back(22)}</button>
      <h1 style={{
        flex: 1, margin: 0,
        fontSize: 19, fontWeight: 600, color: C.onSurface,
        letterSpacing: 0.3,
        fontFamily: '"Work Sans", system-ui, sans-serif',
      }}>Historia GHP</h1>
      <button style={ghpIconBtn}>{Ico.search(22)}</button>
      <button style={ghpIconBtn}>{Ico.more(22)}</button>
    </div>
  );
}
const ghpIconBtn = {
  width: 44, height: 44, borderRadius: 22,
  border: 'none', background: 'transparent',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  cursor: 'pointer',
};

// ─── Section title ─────────────────────────────────────────────
function SectionTitle({ children, count }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
      padding: '4px 4px 14px',
    }}>
      <h2 style={{
        margin: 0, fontSize: 12, fontWeight: 700,
        letterSpacing: 2.5, textTransform: 'uppercase',
        color: C.onSurfaceDim,
        fontFamily: '"Work Sans", system-ui, sans-serif',
      }}>{children}</h2>
      {count != null && (
        <span style={{
          fontSize: 11, letterSpacing: 1.8, color: C.onSurfaceFaint,
          fontVariantNumeric: 'tabular-nums', fontWeight: 600,
        }}>{count} WPISÓW</span>
      )}
    </div>
  );
}

// ─── Background ambient glow ───────────────────────────────────
function AmbientBg({ accent }) {
  return (
    <div style={{
      position: 'absolute', inset: 0, pointerEvents: 'none',
      background: `
        radial-gradient(700px 400px at -10% -5%, ${accent}22, transparent 60%),
        radial-gradient(600px 360px at 110% 30%, ${C.gold}15, transparent 60%),
        radial-gradient(900px 500px at 50% 110%, ${accent}18, transparent 60%),
        #121212
      `,
    }}/>
  );
}

// ─── Main screen ───────────────────────────────────────────────
function HistoriaGHP({ t }) {
  const [filter, setFilter] = useState('Wszystkie');
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [snack, setSnack] = useState(null); // { msg, restore }

  const counts = useMemo(() => {
    const out = { Personel: 0, Pomieszczenia: 0, Konserwacja: 0, Chemia: 0 };
    logs.forEach(l => { out[l.cat] = (out[l.cat] || 0) + 1; });
    return out;
  }, [logs]);

  const filtered = useMemo(
    () => filter === 'Wszystkie' ? logs : logs.filter(l => l.cat === filter),
    [logs, filter]
  );

  const onDelete = (log) => {
    const snapshot = logs;
    setLogs(prev => prev.filter(l => l.id !== log.id));
    setSnack({
      msg: `Usunięto wpis: ${log.cat} · ${log.date.split(' ')[0]}`,
      restore: () => setLogs(snapshot),
    });
  };

  const chips = [
    { label: 'Personel',      v: counts.Personel,      color: C.copper },
    { label: 'Pomieszczenia', v: counts.Pomieszczenia, color: C.gold   },
    { label: 'Konserwacja',   v: counts.Konserwacja,   color: C.copper },
    { label: 'Chemia',        v: counts.Chemia,        color: C.gold   },
  ];

  // Tweakable layout
  const chipsGrid = t.chipsLayout === '2x2';

  return (
    <div style={{
      position: 'relative',
      height: '100%', display: 'flex', flexDirection: 'column',
      fontFamily: '"Work Sans", system-ui, sans-serif',
      color: C.onSurface,
      background: C.bg,
      overflow: 'hidden',
    }}>
      <AmbientBg accent={C.copper} />

      <div style={{ position: 'relative', zIndex: 1 }}>
        <GhpAppBar />
      </div>

      <div style={{
        flex: 1, overflowY: 'auto', overflowX: 'hidden',
        position: 'relative', zIndex: 1,
        padding: '14px 14px 100px',
      }}>
        {/* Header glass card with stat chips */}
        <Glass radius={20} padding={14} style={{ marginBottom: 18 }}>
          <div style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'baseline',
            marginBottom: 12,
          }}>
            <div style={{
              fontSize: 11, fontWeight: 700, letterSpacing: 2.5,
              color: C.onSurfaceDim, textTransform: 'uppercase',
            }}>Podsumowanie</div>
            <div style={{ fontSize: 11, color: C.onSurfaceFaint, letterSpacing: 1, fontWeight: 600 }}>
              {logs.length} WPISÓW · 30 DNI
            </div>
          </div>
          {chipsGrid ? (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {chips.map(c => <StatChip key={c.label} label={c.label} value={c.v} color={c.color} />)}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto' }}>
              {chips.map(c => <StatChip key={c.label} label={c.label} value={c.v} color={c.color} />)}
            </div>
          )}
        </Glass>

        {/* Filter row */}
        <div style={{
          display: 'flex', gap: 8, overflowX: 'auto',
          padding: '2px 0 16px',
          margin: '0 -14px',
          paddingLeft: 14, paddingRight: 14,
          scrollbarWidth: 'none',
        }} className="no-scroll">
          {FILTERS.map(f => (
            <FilterPill key={f} label={f} active={filter === f} onClick={() => setFilter(f)} />
          ))}
        </div>

        {/* Section title */}
        <SectionTitle count={filtered.length}>Ostatnie wpisy</SectionTitle>

        {/* List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.length === 0 && (
            <Glass padding={28} radius={18} style={{ textAlign: 'center' }}>
              <div style={{ color: C.onSurfaceDim, fontSize: 14, letterSpacing: 0.3 }}>
                Brak wpisów w wybranej kategorii.
              </div>
            </Glass>
          )}
          {filtered.map(log => (
            <GhpLogCard
              key={log.id}
              log={log}
              onDelete={onDelete}
              onOpen={() => {}}
              accentVariant={t.accentVariant}
            />
          ))}
        </div>
      </div>

      <Snackbar
        msg={snack && snack.msg}
        onUndo={() => { if (snack) snack.restore(); setSnack(null); }}
        onClose={() => setSnack(null)}
      />
    </div>
  );
}

// ─── Tweaks defaults ──────────────────────────────────────────
const TWEAKS_DEFAULTS = /*EDITMODE-BEGIN*/{
  "chipsLayout": "2x2",
  "accentVariant": "copper"
}/*EDITMODE-END*/;

// ─── App shell ────────────────────────────────────────────────
function App() {
  const [t, setTweak] = useTweaks(TWEAKS_DEFAULTS);

  // device scaling
  const wrapRef = useRef(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => {
      const W = window.innerWidth, H = window.innerHeight;
      const s = Math.min((W - 40) / 412, (H - 40) / 892, 1);
      setScale(Math.max(0.3, s));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);

  return (
    <div style={{
      minHeight: '100vh', width: '100%',
      background: 'radial-gradient(1200px 800px at 30% 20%, #1a1612, #0a0a0a 60%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 20, boxSizing: 'border-box',
      fontFamily: '"Work Sans", system-ui, sans-serif',
    }}>
      <div ref={wrapRef} style={{ transform: `scale(${scale})`, transformOrigin: 'center center' }}>
        <AndroidDevice width={412} height={892} dark={true}>
          <HistoriaGHP t={t} />
        </AndroidDevice>
      </div>

      <TweaksPanel title="Tweaks">
        <TweakSection label="Layout">
          <TweakRadio
            label="Stat chips"
            value={t.chipsLayout}
            options={[
              { value: '2x2', label: '2×2 grid' },
              { value: 'row', label: 'Scroll row' },
            ]}
            onChange={(v) => setTweak('chipsLayout', v)}
          />
        </TweakSection>
      </TweaksPanel>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
