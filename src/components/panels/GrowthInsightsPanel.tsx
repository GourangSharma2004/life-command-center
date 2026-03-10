import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Habit, HabitLog } from '../../store/useHabitStore';

// ─── smooth SVG path helper ──────────────────────────────────────────────────
function smoothPath(pts: [number, number][]): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1];
    const [x1, y1] = pts[i];
    const cpx = (x0 + x1) / 2;
    d += ` C ${cpx} ${y0}, ${cpx} ${y1}, ${x1} ${y1}`;
  }
  return d;
}

function polar(angle: number, r: number, cx = 50, cy = 50): [number, number] {
  return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
}

// ─── ChartModal – fullscreen zoom overlay ────────────────────────────────────
const ChartModal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.75)',
        backdropFilter: 'blur(12px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '24px',
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.88, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.88 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        onClick={e => e.stopPropagation()}
        style={{
          background: 'linear-gradient(135deg, rgba(15,20,40,0.98) 0%, rgba(10,14,30,0.99) 100%)',
          border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '20px',
          padding: '24px 28px 28px',
          width: '100%',
          maxWidth: '760px',
          maxHeight: '88vh',
          overflowY: 'auto',
          boxShadow: '0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(34,211,238,0.08)',
        }}
      >
        {/* Modal header */}
        <div className="flex items-center justify-between" style={{ marginBottom: '20px' }}>
          <span style={{ fontSize: '13px', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgb(34,211,238)' }}>
            {title}
          </span>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px', color: 'rgba(255,255,255,0.6)', cursor: 'pointer',
              fontSize: '14px', fontWeight: 700, padding: '4px 10px', lineHeight: 1,
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.12)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.06)')}
          >
            ✕
          </button>
        </div>
        {children}
      </motion.div>
    </motion.div>
  );
};

// ─── ZoomableChart – click-to-expand wrapper ──────────────────────────────────
const ZoomableChart: React.FC<{
  title: string;
  preview: React.ReactNode;
  expanded: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ title, preview, expanded, style }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div
        onClick={() => setOpen(true)}
        style={{ cursor: 'zoom-in', position: 'relative', height: '100%', ...style }}
        title="Click to expand"
      >
        {preview}
      </div>
      {open && (
        <ChartModal title={title} onClose={() => setOpen(false)}>
          {expanded}
        </ChartModal>
      )}
    </>
  );
};

// ─── Glass Card wrapper ──────────────────────────────────────────────────────
const Card: React.FC<{ children: React.ReactNode; className?: string; style?: React.CSSProperties; delay?: number }> = ({
  children, className = '', style = {}, delay = 0,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, delay, ease: [0.22, 1, 0.36, 1] }}
    className={className}
    style={{
      background: 'linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.02) 100%)',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: '14px',
      padding: '14px 16px',
      backdropFilter: 'blur(8px)',
      ...style,
    }}
  >
    {children}
  </motion.div>
);

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <p style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.55)', marginBottom: '10px' }}>
    {children}
  </p>
);

// ─── 1. ConsistencyCard ──────────────────────────────────────────────────────
const ConsistencyCard: React.FC<{ score: number; trend: 'up' | 'down' | 'flat' }> = ({ score, trend }) => {
  const trendColor = trend === 'up' ? 'rgb(74,222,128)' : trend === 'down' ? 'rgb(248,113,113)' : 'rgba(255,255,255,0.45)';
  const trendIcon  = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→';
  const trendLabel = trend === 'up' ? 'Improving' : trend === 'down' ? 'Declining' : 'Stable';
  return (
    <Card delay={0.05} style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <SectionLabel>Consistency</SectionLabel>
      <div className="flex items-center justify-between" style={{ flex: 1 }}>
        <div>
          <p style={{ fontSize: '32px', fontWeight: 900, lineHeight: 1, letterSpacing: '-0.03em', color: 'rgba(255,255,255,0.96)', fontVariantNumeric: 'tabular-nums', display: 'flex', alignItems: 'baseline', gap: '1px' }}>
            {score}<span style={{ fontSize: '18px', fontWeight: 700 }}>%</span>
          </p>
          <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.6)', marginTop: '3px' }}>Execution stability</p>
          <p style={{ fontSize: '11px', fontWeight: 600, color: trendColor, marginTop: '2px' }}>{trendIcon} {trendLabel}</p>
        </div>
      </div>
      {/* mini bar */}
      <div style={{ marginTop: '10px', height: '3px', borderRadius: '99px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
        <motion.div
          style={{ height: '100%', borderRadius: '99px', background: 'linear-gradient(90deg, rgb(34,211,238), rgb(167,139,250))' }}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </Card>
  );
};

// ─── 2. MomentumCard ─────────────────────────────────────────────────────────
const MomentumCard: React.FC<{ current: number; previous: number }> = ({ current, previous }) => {
  const delta = current - previous;
  const state = delta > 0 ? 'Rising' : delta < 0 ? 'Declining' : 'Flat';
  const color = delta > 0 ? 'rgb(74,222,128)' : delta < 0 ? 'rgb(248,113,113)' : 'rgba(255,255,255,0.55)';
  const glow  = delta > 0 ? 'rgba(74,222,128,0.25)' : delta < 0 ? 'rgba(248,113,113,0.25)' : 'transparent';
  const icon  = delta > 0 ? '▲' : delta < 0 ? '▼' : '●';
  return (
    <Card delay={0.08} style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <SectionLabel>Momentum</SectionLabel>
      <div className="flex items-center justify-between" style={{ flex: 1 }}>
        <div>
          <p style={{ fontSize: '20px', fontWeight: 900, lineHeight: 1, color, filter: `drop-shadow(0 0 6px ${glow})` }}>{icon}</p>
          <p style={{ fontSize: '14px', fontWeight: 700, color, marginTop: '3px' }}>{state}</p>
          <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.58)', marginTop: '2px' }}>
            {Math.abs(delta)} {delta >= 0 ? 'gained' : 'lost'}
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.6)' }}>This week</p>
          <p style={{ fontSize: '26px', fontWeight: 800, color: 'rgba(255,255,255,0.96)', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{current}</p>
          <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.55)', marginTop: '4px' }}>Last week</p>
          <p style={{ fontSize: '16px', fontWeight: 600, color: 'rgba(255,255,255,0.72)', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{previous}</p>
        </div>
      </div>
    </Card>
  );
};

// ─── 3. DisciplineDonut ──────────────────────────────────────────────────────
const DisciplineDonut: React.FC<{ completed: number; missed: number; skipped: number }> = ({ completed, missed, skipped }) => {
  const total = completed + missed + skipped || 1;
  const pct   = Math.round((completed / total) * 100);
  const R = 22; const r = 14; const CX = 32; const CY = 32;

  const segments = [
    { value: completed, color: 'rgb(74,222,128)',   label: 'Done',   bg: 'rgba(74,222,128,0.15)' },
    { value: missed,    color: 'rgb(248,113,113)',   label: 'Missed', bg: 'rgba(248,113,113,0.15)' },
    { value: skipped,   color: 'rgba(148,163,184,0.85)', label: 'Skip', bg: 'rgba(148,163,184,0.1)' },
  ];

  const arc = (start: number, end: number, _color: string) => {
    const s = (start / total) * 2 * Math.PI - Math.PI / 2;
    const e = (end   / total) * 2 * Math.PI - Math.PI / 2;
    const large = end - start > total / 2 ? 1 : 0;
    const [x1, y1] = [CX + r * Math.cos(s), CY + r * Math.sin(s)];
    const [x2, y2] = [CX + R * Math.cos(s), CY + R * Math.sin(s)];
    const [x3, y3] = [CX + R * Math.cos(e), CY + R * Math.sin(e)];
    const [x4, y4] = [CX + r * Math.cos(e), CY + r * Math.sin(e)];
    return `M ${x1} ${y1} L ${x2} ${y2} A ${R} ${R} 0 ${large} 1 ${x3} ${y3} L ${x4} ${y4} A ${r} ${r} 0 ${large} 0 ${x1} ${y1} Z`;
  };

  let acc = 0;
  return (
    <Card delay={0.11} style={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
      <SectionLabel>Discipline Balance</SectionLabel>
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 64 64" style={{ width: 64, height: 64, flexShrink: 0 }}>
          {segments.map(seg => {
            if (seg.value === 0) { acc += seg.value; return null; }
            const start = acc; acc += seg.value;
            return <path key={seg.label} d={arc(start, acc, seg.color)} fill={seg.color} />;
          })}
          <text x={CX} y={CY - 2} textAnchor="middle" fontSize="10" fontWeight="800" fill="rgba(255,255,255,1)">{pct}%</text>
          <text x={CX} y={CY + 8} textAnchor="middle" fontSize="4.5" fill="rgba(255,255,255,0.55)">done</text>
        </svg>
        <div className="flex-1 space-y-2">
          {segments.map(seg => (
            <div key={seg.label} className="flex items-center justify-between" style={{ gap: '10px' }}>
              <div className="flex items-center gap-1.5" style={{ minWidth: 0 }}>
                <span style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: seg.color, display: 'inline-block', flexShrink: 0 }} />
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.88)', whiteSpace: 'nowrap' }}>{seg.label}</span>
              </div>
              <span style={{ fontSize: '13px', fontWeight: 800, color: 'rgba(255,255,255,1)', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                {Math.round((seg.value / total) * 100)}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
};

// ─── 4. TrendAreaChart ───────────────────────────────────────────────────────
const TrendAreaChart: React.FC<{ data: { score: number; date: string }[] }> = ({ data }) => {
  const W = 300; const H = 80;
  const max = Math.max(...data.map(d => d.score), 1);
  const pts: [number, number][] = data.map((d, i) => [
    (i / (data.length - 1)) * W,
    H - 8 - ((d.score / max) * (H - 16)),
  ]);
  const linePath = smoothPath(pts);
  const fillPath = pts.length > 1
    ? linePath + ` L ${W} ${H} L 0 ${H} Z`
    : '';
  const avg = Math.round(data.reduce((s, d) => s + d.score, 0) / data.length);
  const latest = data[data.length - 1]?.score ?? 0;
  const isUp = latest >= avg;

  return (
    <Card delay={0.14} style={{ flex: 1, height: '100%' }}>
      <div className="flex items-center justify-between" style={{ marginBottom: '12px' }}>
        <div>
          <SectionLabel>Execution Trend</SectionLabel>
          <p style={{ fontSize: '20px', fontWeight: 800, color: 'rgba(255,255,255,0.96)', lineHeight: 1, letterSpacing: '-0.02em' }}>
            {Math.round(latest)}%
            <span style={{ fontSize: '11px', fontWeight: 500, color: isUp ? 'rgb(74,222,128)' : 'rgb(248,113,113)', marginLeft: '6px' }}>
              {isUp ? '↑' : '↓'} {Math.abs(Math.round(latest - avg))}% vs avg
            </span>
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ fontSize: '10px', color: 'rgba(255,255,255,0.55)' }}>14-day avg</p>
          <p style={{ fontSize: '14px', fontWeight: 700, color: 'rgba(255,255,255,0.82)' }}>{avg}%</p>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 80 }}>
        <defs>
          <linearGradient id="trend-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgb(34,211,238)" />
            <stop offset="100%" stopColor="rgb(167,139,250)" />
          </linearGradient>
          <linearGradient id="trend-fill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgb(34,211,238)" stopOpacity="0.22" />
            <stop offset="100%" stopColor="rgb(34,211,238)" stopOpacity="0" />
          </linearGradient>
          <filter id="glow-line">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {fillPath && <path d={fillPath} fill="url(#trend-fill)" />}
        {linePath && (
          <path d={linePath} fill="none" stroke="url(#trend-stroke)" strokeWidth="2" strokeLinecap="round" filter="url(#glow-line)" />
        )}
        {pts.length > 0 && (
          <>
            <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="4" fill="rgb(167,139,250)" style={{ filter: 'drop-shadow(0 0 5px rgba(167,139,250,0.8))' }} />
            <circle cx={pts[pts.length - 1][0]} cy={pts[pts.length - 1][1]} r="2" fill="white" />
          </>
        )}
        {/* x-axis date labels every ~4 days */}
        {data.filter((_, i) => i % 4 === 0 || i === data.length - 1).map((d, _, arr) => {
          const idx = data.indexOf(d);
          const x = (idx / (data.length - 1)) * W;
          const label = d.date.slice(5).replace('-', '/');
          return (
            <text key={d.date} x={x} y={H - 1} textAnchor="middle" fontSize="6" fill="rgba(255,255,255,0.5)">{label}</text>
          );
          void arr;
        })}
      </svg>
    </Card>
  );
};

// ─── 5. WeeklyRadial ─────────────────────────────────────────────────────────
const WeeklyRadial: React.FC<{ data: { day: string; score: number }[] }> = ({ data }) => {
  const R = 72; const LABEL_R = 88; const n = data.length;

  // Sort best → worst for ranked list
  const sorted = [...data].sort((a, b) => b.score - a.score);
  const best  = sorted[0];
  const worst = sorted[sorted.length - 1];
  const bestScore  = best?.score  ?? 1;
  const worstScore = worst?.score ?? 0;
  const gap = Math.round(bestScore - worstScore);

  // colour per rank position
  const rankColor = (rank: number) => {
    if (rank === 0) return 'rgb(74,222,128)';
    if (rank === 1) return 'rgb(34,211,238)';
    if (rank === 2) return 'rgb(167,139,250)';
    if (rank === data.length - 1) return 'rgb(248,113,113)';
    return 'rgba(255,255,255,0.55)';
  };

  const CX = 100; const CY = 100;
  // Normalize to best score so the shape always fills the chart
  const norm = bestScore > 0 ? bestScore : 100;
  const dataPoints = data.map((d, i) => {
    const a = (i / n) * 2 * Math.PI - Math.PI / 2;
    return polar(a, (d.score / norm) * R, CX, CY);
  });
  const dataPolygon = dataPoints.map(p => p.join(',')).join(' ');
  const gridRings = [0.25, 0.5, 0.75, 1].map(t =>
    Array.from({ length: n }, (_, i) => polar((i / n) * 2 * Math.PI - Math.PI / 2, R * t, CX, CY).join(',')).join(' ')
  );
  const labels = data.map((d, i) => {
    const a = (i / n) * 2 * Math.PI - Math.PI / 2;
    const [lx, ly] = polar(a, LABEL_R, CX, CY);
    const rank = sorted.findIndex(s => s.day === d.day);
    return { ...d, x: lx, y: ly, rank };
  });

  return (
    <Card delay={0.17} style={{ flex: 1 }}>
      <SectionLabel>Weekly Pattern</SectionLabel>

      {/* Summary line */}
      <div className="flex items-center justify-between" style={{ marginBottom: '8px' }}>
        <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.55)' }}>
          Best <span style={{ color: 'rgb(74,222,128)', fontWeight: 700 }}>{best?.day}</span>
          <span style={{ color: 'rgba(255,255,255,0.35)', margin: '0 4px' }}>vs</span>
          Worst <span style={{ color: 'rgb(248,113,113)', fontWeight: 700 }}>{worst?.day}</span>
        </p>
        <span style={{ fontSize: '11px', fontWeight: 700, color: 'rgb(251,191,36)' }}>
          {gap}% gap
        </span>
      </div>

      {/* Full-width radar */}
      <svg viewBox="0 0 200 200" className="w-full" style={{ height: 220 }}>
        <defs>
          <radialGradient id="radar-fill" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgb(34,211,238)" stopOpacity="0.28" />
            <stop offset="100%" stopColor="rgb(167,139,250)" stopOpacity="0.08" />
          </radialGradient>
          <filter id="radar-glow">
            <feGaussianBlur stdDeviation="1.2" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {gridRings.map((pts, i) => (
          <polygon key={i} points={pts} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="0.8" />
        ))}
        {data.map((_, i) => {
          const a = (i / n) * 2 * Math.PI - Math.PI / 2;
          const [ex, ey] = polar(a, R, CX, CY);
          return <line key={i} x1={CX} y1={CY} x2={ex} y2={ey} stroke="rgba(255,255,255,0.08)" strokeWidth="0.8" />;
        })}
        <polygon points={dataPolygon} fill="url(#radar-fill)" stroke="rgba(34,211,238,0.75)" strokeWidth="1.5" strokeLinejoin="round" filter="url(#radar-glow)" />
        {/* Vertex dots */}
        {dataPoints.map(([px, py], i) => {
          const rank = sorted.findIndex(s => s.day === data[i].day);
          const isHighlight = rank === 0 || rank === data.length - 1;
          return data[i].score > 0 ? (
            <circle key={i} cx={px} cy={py}
              r={isHighlight ? 5 : 3}
              fill={rankColor(rank)}
              style={isHighlight ? { filter: `drop-shadow(0 0 6px ${rankColor(rank)})` } : {}}
            />
          ) : null;
        })}
        {/* Day labels */}
        {labels.map(({ day, x, y, rank }) => (
          <text key={day} x={x} y={y} textAnchor="middle" dominantBaseline="middle"
            fontSize={rank === 0 || rank === data.length - 1 ? '10' : '8.5'}
            fontWeight={rank === 0 || rank === data.length - 1 ? '700' : '500'}
            fill={rankColor(rank)}
          >
            {day}
          </text>
        ))}
        {/* Score labels next to best/worst */}
        {labels.filter(l => l.rank === 0 || l.rank === data.length - 1).map(({ day, x, y, score, rank }) => (
          <text key={`score-${day}`}
            x={x} y={y + 9}
            textAnchor="middle" dominantBaseline="middle"
            fontSize="8" fontWeight="700"
            fill={rankColor(rank)}
            opacity="0.8"
          >
            {Math.round(score)}%
          </text>
        ))}
      </svg>

      {/* Ranked bars: best → worst */}
      <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '7px' }}>
        {sorted.map((d, rank) => {
          const pct = bestScore > 0 ? Math.round((d.score / bestScore) * 100) : 0;
          const color = rankColor(rank);
          const diffVsBest = rank === 0 ? null : Math.round(d.score - bestScore);
          return (
            <div key={d.day}>
              <div className="flex items-center justify-between" style={{ marginBottom: '3px' }}>
                <div className="flex items-center gap-2">
                  <span style={{ fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.52)', width: '16px', textAlign: 'right' }}>
                    #{rank + 1}
                  </span>
                  <span style={{ fontSize: '12px', fontWeight: rank === 0 ? 700 : 500, color: rank === 0 ? color : 'rgba(255,255,255,0.85)' }}>
                    {d.day}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {diffVsBest !== null && (
                    <span style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(248,113,113,0.8)' }}>
                      {diffVsBest}%
                    </span>
                  )}
                  <span style={{ fontSize: '12px', fontWeight: 800, color, fontVariantNumeric: 'tabular-nums' }}>
                    {Math.round(d.score)}%
                  </span>
                </div>
              </div>
              <div style={{ height: '5px', borderRadius: '99px', background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
                <motion.div
                  style={{ height: '100%', borderRadius: '99px', backgroundColor: color, opacity: rank === 0 ? 1 : 0.7 }}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.7, delay: 0.17 + rank * 0.06, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};

// ─── 6. HabitImpactList ──────────────────────────────────────────────────────
const HabitImpactList: React.FC<{ habits: { name: string; influence: number; color: string }[] }> = ({ habits }) => {
  const max = Math.max(...habits.map(h => h.influence), 1);
  return (
    <Card delay={0.2} style={{ flex: 1, height: '100%' }}>
      <SectionLabel>Habit Impact</SectionLabel>
      <div className="space-y-3">
        {habits.slice(0, 5).map((h, i) => (
          <div key={h.name}>
            <div className="flex items-center justify-between" style={{ marginBottom: '4px' }}>
              <div className="flex items-center gap-2">
                <span style={{
                  fontSize: '10px', fontWeight: 700, color: 'rgba(255,255,255,0.45)',
                  width: '14px', textAlign: 'center',
                }}>#{i + 1}</span>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'rgba(255,255,255,0.92)' }}
                  className="truncate"
                >{h.name}</span>
              </div>
              <span style={{ fontSize: '11px', fontWeight: 700, color: h.color, fontVariantNumeric: 'tabular-nums' }}>
                {h.influence}%
              </span>
            </div>
            <div style={{ height: '4px', borderRadius: '99px', background: 'rgba(255,255,255,0.05)', overflow: 'hidden' }}>
              <motion.div
                style={{ height: '100%', borderRadius: '99px', backgroundColor: h.color, opacity: 0.8 }}
                initial={{ width: 0 }}
                animate={{ width: `${(h.influence / max) * 100}%` }}
                transition={{ duration: 0.9, delay: 0.2 + i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        ))}
        {habits.length === 0 && (
          <p style={{ fontSize: '12px', color: 'rgba(255,255,255,0.38)', textAlign: 'center', padding: '8px 0' }}>
            Track habits to see impact
          </p>
        )}
      </div>
    </Card>
  );
};

// ─── 7. MomentumFlow (dual-line chart) ───────────────────────────────────────
const MomentumFlow: React.FC<{ thisWeek: number[]; lastWeek: number[] }> = ({ thisWeek, lastWeek }) => {
  const W = 200; const H = 56;
  const allVals = [...thisWeek, ...lastWeek];
  const max = Math.max(...allVals, 1);

  const toPath = (vals: number[]) => {
    if (vals.length < 2) return '';
    const pts: [number, number][] = vals.map((v, i) => [
      (i / (vals.length - 1)) * W,
      H - 4 - ((v / max) * (H - 8)),
    ]);
    return smoothPath(pts);
  };

  const thisPath = toPath(thisWeek);
  const lastPath = toPath(lastWeek);
  const thisFill = thisPath + ` L ${W} ${H} L 0 ${H} Z`;

  return (
    <Card delay={0.23}>
      <div className="flex items-center justify-between" style={{ marginBottom: '10px' }}>
        <SectionLabel>Momentum Flow</SectionLabel>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1"><span style={{ width: 8, height: 2, backgroundColor: 'rgb(34,211,238)', display: 'inline-block', borderRadius: 1 }} /><span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.7)' }}>This week</span></div>
          <div className="flex items-center gap-1"><span style={{ width: 8, height: 2, backgroundColor: 'rgba(167,139,250,0.8)', display: 'inline-block', borderRadius: 1 }} /><span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.55)' }}>Last week</span></div>
        </div>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ height: 56 }}>
        <defs>
          <linearGradient id="mf-fill" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgb(34,211,238)" stopOpacity="0.15" />
            <stop offset="100%" stopColor="rgb(34,211,238)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {thisFill && <path d={thisFill} fill="url(#mf-fill)" />}
        {lastPath && <path d={lastPath} fill="none" stroke="rgba(167,139,250,0.5)" strokeWidth="1.2" strokeDasharray="3 2" strokeLinecap="round" />}
        {thisPath && <path d={thisPath} fill="none" stroke="rgb(34,211,238)" strokeWidth="1.8" strokeLinecap="round" />}
        {/* day labels */}
        {['M','T','W','T','F','S','S'].map((d, i) => (
          <text key={i} x={(i / 6) * W} y={H} textAnchor="middle" fontSize="6" fill="rgba(255,255,255,0.5)">{d}</text>
        ))}
      </svg>
    </Card>
  );
};

const FocusInsightCard: React.FC<{ insight: string; detail: string; type: 'warning' | 'success' | 'info' }> = ({ insight, detail, type }) => {
  const colors = {
    warning: { border: 'rgba(251,191,36,0.25)', bg: 'rgba(251,191,36,0.07)', icon: '⚡', text: 'rgb(251,191,36)' },
    success: { border: 'rgba(74,222,128,0.25)',  bg: 'rgba(74,222,128,0.07)',  icon: '✦', text: 'rgb(74,222,128)' },
    info:    { border: 'rgba(34,211,238,0.25)',   bg: 'rgba(34,211,238,0.07)', icon: '◈', text: 'rgb(34,211,238)' },
  }[type];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
      style={{
        background: colors.bg,
        border: `1px solid ${colors.border}`,
        borderRadius: '12px',
        padding: '12px 14px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '10px',
      }}
    >
      <span style={{ fontSize: '16px', lineHeight: 1, marginTop: '1px', flexShrink: 0 }}>{colors.icon}</span>
      <div>
        <p style={{ fontSize: '12px', fontWeight: 700, color: colors.text, marginBottom: '3px' }}>{insight}</p>
        <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.72)', lineHeight: 1.5 }}>{detail}</p>
      </div>
    </motion.div>
  );
};

interface GrowthInsightsPanelProps {
  habits: Habit[];
  habitLogs: HabitLog[];
  completionPct: number;
  momentum: any;
  timeframeMetrics: any;
}

// ─── Main Panel ──────────────────────────────────────────────────────────────
export const GrowthInsightsPanel: React.FC<GrowthInsightsPanelProps> = ({ habits, habitLogs }) => {
  const active = habits.filter(h => h.active);

  // 14-day trend data
  const trendData = useMemo(() => Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (13 - i));
    const ds = d.toISOString().split('T')[0];
    const done = active.filter(h => habitLogs.some(l => l.habitId === h.id && l.date === ds && l.status === 'done')).length;
    return { score: active.length ? (done / active.length) * 100 : 0, date: ds };
  }), [active, habitLogs]);

  // Weekly radar data
  const radarData = useMemo(() => {
    const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    return days.map((day, idx) => {
      const dow = (idx + 1) % 7;
      const dates = Array.from({ length: 4 }, (_, w) => {
        const d = new Date();
        const diff = (dow - d.getDay() + 7) % 7 - w * 7;
        d.setDate(d.getDate() + diff);
        return d.toISOString().split('T')[0];
      });
      const done = dates.reduce((s, date) =>
        s + active.filter(h => habitLogs.some(l => l.habitId === h.id && l.date === date && l.status === 'done')).length, 0);
      const total = dates.length * active.length;
      return { day, score: total ? (done / total) * 100 : 0 };
    });
  }, [active, habitLogs]);

  // 7-day discipline balance
  const balanceData = useMemo(() => {
    const dates = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (6 - i));
      return d.toISOString().split('T')[0];
    });
    let completed = 0, missed = 0, skipped = 0;
    dates.forEach(date => active.forEach(habit => {
      const log = habitLogs.find(l => l.habitId === habit.id && l.date === date);
      if (log?.status === 'done') completed++;
      else if (log?.status === 'missed') missed++;
      else skipped++;
    }));
    return { completed, missed, skipped };
  }, [active, habitLogs]);

  // Weekly score helper
  const weekScore = (startOffset: number, endOffset: number) => {
    const dates = Array.from({ length: endOffset - startOffset }, (_, i) => {
      const d = new Date(); d.setDate(d.getDate() - (endOffset - 1 - i));
      return d.toISOString().split('T')[0];
    });
    return dates.reduce((s, date) =>
      s + active.filter(h => habitLogs.some(l => l.habitId === h.id && l.date === date && l.status === 'done')).length, 0);
  };

  const momentumData = useMemo(() => ({
    current: weekScore(0, 7),
    previous: weekScore(7, 14),
  }), [active, habitLogs]);

  // Daily scores for this week and last week (for dual-line chart)
  const weeklyDailyData = useMemo(() => {
    const dayScores = (startDaysAgo: number) =>
      Array.from({ length: 7 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() - (startDaysAgo - i));
        const ds = d.toISOString().split('T')[0];
        return active.filter(h => habitLogs.some(l => l.habitId === h.id && l.date === ds && l.status === 'done')).length;
      });
    return { thisWeek: dayScores(6), lastWeek: dayScores(13) };
  }, [active, habitLogs]);

  // Consistency score = avg of last 14 days
  const consistencyScore = useMemo(() => {
    const avg = trendData.reduce((s, d) => s + d.score, 0) / trendData.length;
    return Math.round(avg);
  }, [trendData]);

  // Trend direction: compare last 7 vs prev 7
  const trendDirection = useMemo((): 'up' | 'down' | 'flat' => {
    const last7  = trendData.slice(7).reduce((s, d) => s + d.score, 0) / 7;
    const prev7  = trendData.slice(0, 7).reduce((s, d) => s + d.score, 0) / 7;
    if (last7 > prev7 + 5) return 'up';
    if (last7 < prev7 - 5) return 'down';
    return 'flat';
  }, [trendData]);

  // Habit impact: ranked by 14-day completion rate
  const habitImpact = useMemo(() => {
    const IMPACT_COLORS = ['rgb(34,211,238)', 'rgb(167,139,250)', 'rgb(74,222,128)', 'rgb(251,191,36)', 'rgb(249,115,22)'];
    return active
      .map(h => {
        const done = trendData.filter(({ date }) =>
          habitLogs.some(l => l.habitId === h.id && l.date === date && l.status === 'done')
        ).length;
        return { name: h.name, influence: Math.round((done / 14) * 100) };
      })
      .sort((a, b) => b.influence - a.influence)
      .map((h, i) => ({ ...h, color: IMPACT_COLORS[i % IMPACT_COLORS.length] }));
  }, [active, habitLogs, trendData]);

  // Focus insight
  const focusInsight = useMemo(() => {
    const worstHabit = habitImpact[habitImpact.length - 1];
    if (!worstHabit) return { insight: 'Start tracking habits', detail: 'Add your first habit to begin seeing performance intelligence.', type: 'info' as const };
    if (trendDirection === 'down') return { insight: 'Execution declining', detail: `Your last 7 days are below your 14-day average. Prioritise consistency over intensity.`, type: 'warning' as const };
    if (trendDirection === 'up')   return { insight: 'Momentum building', detail: `You're trending above your average. Maintain this rhythm for 3 more days to lock it in.`, type: 'success' as const };
    const bestDay = radarData.reduce((a, b) => b.score > a.score ? b : a, radarData[0]);
    return { insight: `${bestDay?.day} is your peak day`, detail: `Schedule your hardest habits on ${bestDay?.day} to leverage your natural performance rhythm.`, type: 'info' as const };
  }, [habitImpact, trendDirection, radarData]);

  return (
    <div className="flex flex-col h-full overflow-y-auto" style={{ gap: 12, padding: '2px 0' }}>

      {/* ── HEADER ── */}
      <div className="flex items-center justify-between" style={{ paddingBottom: 8, borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="flex items-center gap-2">
          <motion.div
            style={{ width: 6, height: 6, borderRadius: '50%', background: 'rgb(34,211,238)', boxShadow: '0 0 8px rgba(34,211,238,0.6)' }}
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <span style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgb(34,211,238)' }}>
            Performance Intelligence
          </span>
        </div>
        <span style={{ fontSize: '10px', color: 'rgba(255,255,255,0.35)', fontWeight: 500 }}>14-day window</span>
      </div>

      {/* ── TOP STRIP: 3 Summary Cards ── */}
      <div className="flex gap-2 items-stretch">
        <ZoomableChart
          title="Consistency Score"
          preview={<ConsistencyCard score={consistencyScore} trend={trendDirection} />}
          expanded={<ConsistencyCard score={consistencyScore} trend={trendDirection} />}
          style={{ flex: 1 }}
        />
        <ZoomableChart
          title="Momentum Index"
          preview={<MomentumCard current={momentumData.current} previous={momentumData.previous} />}
          expanded={<MomentumCard current={momentumData.current} previous={momentumData.previous} />}
          style={{ flex: 1 }}
        />
        <ZoomableChart
          title="Discipline Balance"
          preview={<DisciplineDonut completed={balanceData.completed} missed={balanceData.missed} skipped={balanceData.skipped} />}
          expanded={<DisciplineDonut completed={balanceData.completed} missed={balanceData.missed} skipped={balanceData.skipped} />}
          style={{ flex: 1 }}
        />
      </div>

      {/* ── FOCUS INSIGHT ── */}
      <FocusInsightCard insight={focusInsight.insight} detail={focusInsight.detail} type={focusInsight.type} />

      {/* ── TREND AREA CHART + HABIT IMPACT ── */}
      <div className="flex gap-2 items-stretch">
        <ZoomableChart
          title="Execution Trend — 14 Days"
          preview={<TrendAreaChart data={trendData} />}
          expanded={<TrendAreaChart data={trendData} />}
          style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
        />
        <ZoomableChart
          title="Habit Impact — Top Drivers"
          preview={<HabitImpactList habits={habitImpact} />}
          expanded={<HabitImpactList habits={habitImpact} />}
          style={{ flex: 1, display: 'flex', flexDirection: 'column' }}
        />
      </div>

      {/* ── WEEKLY PATTERN (full width) ── */}
      <ZoomableChart
        title="Weekly Pattern — Day Comparison"
        preview={<WeeklyRadial data={radarData} />}
        expanded={<WeeklyRadial data={radarData} />}
      />

      {/* ── MOMENTUM FLOW ── */}
      <ZoomableChart
        title="Momentum Flow — This Week vs Last"
        preview={<MomentumFlow thisWeek={weeklyDailyData.thisWeek} lastWeek={weeklyDailyData.lastWeek} />}
        expanded={<MomentumFlow thisWeek={weeklyDailyData.thisWeek} lastWeek={weeklyDailyData.lastWeek} />}
      />

    </div>
  );
};


