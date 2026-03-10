import React from 'react';
import { motion } from 'framer-motion';
import { ComputedGoal } from '../../hooks/useGoalIntelligence';
import { useGoalStore } from '../../store/useGoalStore';

interface Props {
  goal: ComputedGoal;
  index: number;
}

const riskColors = {
  low:    { glow: 'rgba(74,222,128,0.18)',  border: 'rgba(74,222,128,0.25)',  text: 'rgb(74,222,128)',   dot: '#4ade80' },
  medium: { glow: 'rgba(251,191,36,0.15)',  border: 'rgba(251,191,36,0.25)',  text: 'rgb(251,191,36)',   dot: '#fbbf24' },
  high:   { glow: 'rgba(248,113,113,0.15)', border: 'rgba(248,113,113,0.25)', text: 'rgb(248,113,113)',  dot: '#f87171' },
};

const momentumIcons = {
  rising:  { icon: '↗', color: 'rgb(74,222,128)' },
  stable:  { icon: '→', color: 'rgba(148,163,184,0.9)' },
  falling: { icon: '↘', color: 'rgb(248,113,113)' },
};

const priorityColors = {
  critical:  'rgb(248,113,113)',
  important: 'rgb(251,191,36)',
  passive:   'rgba(148,163,184,0.8)',
};

function ProgressRing({ progress, risk, size = 56 }: { progress: number; risk: 'low' | 'medium' | 'high'; size?: number }) {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (progress / 100) * circ;
  const color = riskColors[risk].dot;

  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', flexShrink: 0 }}>
      {/* Track */}
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none"
        stroke="rgba(55,65,81,0.4)"
        strokeWidth={3}
      />
      {/* Progress */}
      <circle
        cx={size / 2} cy={size / 2} r={r}
        fill="none"
        stroke={color}
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={offset}
        style={{
          filter: `drop-shadow(0 0 4px ${color})`,
          transition: 'stroke-dashoffset 0.8s ease',
        }}
      />
      {/* Center text — rotated back */}
      <text
        x={size / 2} y={size / 2}
        textAnchor="middle"
        dominantBaseline="central"
        style={{ transform: `rotate(90deg)`, transformOrigin: `${size / 2}px ${size / 2}px`, fill: color, fontSize: '11px', fontWeight: 700 }}
      >
        {progress}%
      </text>
    </svg>
  );
}

export const GoalCard: React.FC<Props> = ({ goal, index }) => {
  const { deleteGoal } = useGoalStore();
  const rc = riskColors[goal.riskLevel];
  const mc = momentumIcons[goal.momentum];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -2 }}
      className="relative group glass-card"
      style={{
        padding: '20px',
        border: `1px solid ${rc.border}`,
        boxShadow: `0 4px 24px rgba(0,0,0,0.35), 0 0 0 1px ${rc.border}, inset 0 1px 0 rgba(255,255,255,0.04)`,
        cursor: 'default',
      }}
    >
      {/* Risk glow line at top */}
      <div style={{ position: 'absolute', top: 0, left: '20%', right: '20%', height: '1px', background: `linear-gradient(90deg, transparent, ${rc.dot}, transparent)`, borderRadius: '1px' }} />

      {/* Delete button */}
      <button
        onClick={() => deleteGoal(goal.id)}
        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
        style={{ color: 'rgba(100,116,139,0.5)', fontSize: '14px', lineHeight: 1 }}
        title="Delete goal"
      >
        ✕
      </button>

      {/* Top row: title + ring */}
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          {/* Priority + type badges */}
          <div className="flex items-center gap-2 mb-1.5">
            <span style={{ fontSize: '9px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: priorityColors[goal.priority] }}>
              {goal.priority}
            </span>
            <span style={{ fontSize: '9px', color: 'rgba(255, 255, 255, 0.5)' }}>·</span>
            <span style={{ fontSize: '9px', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.82)' }}>
              {goal.type}
            </span>
          </div>

          <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'rgba(255, 255, 255, 0.96)', lineHeight: 1.3, marginBottom: '5px', letterSpacing: '-0.01em' }}>
            {goal.title}
          </h3>

          {goal.description && (
            <p style={{ fontSize: '12px', color: 'rgba(255, 255, 255, 0.68)', lineHeight: 1.5, marginBottom: '8px' }} className="line-clamp-2">
              {goal.description}
            </p>
          )}
        </div>

        {/* Progress ring */}
        <ProgressRing progress={goal.progress} risk={goal.riskLevel} />
      </div>

      {/* Stats row */}
      <div className="flex items-start gap-4 mt-4" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '14px' }}>
        {/* Execution score */}
        <div style={{ minWidth: 0 }}>
          <p className="overline" style={{ marginBottom: '4px', fontSize: '9px', color: 'rgba(255,255,255,0.58)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Execution</p>
          <p style={{ fontSize: '15px', fontWeight: 800, color: 'rgba(255,255,255,0.96)', lineHeight: 1, fontVariantNumeric: 'tabular-nums', display: 'flex', alignItems: 'baseline', gap: '1px' }}>
            {goal.executionScore}<span style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.65)' }}>%</span>
          </p>
        </div>

        <div style={{ width: '1px', background: 'rgba(255,255,255,0.12)', height: '32px', marginTop: '2px', flexShrink: 0 }} />

        {/* Momentum */}
        <div style={{ minWidth: 0 }}>
          <p className="overline" style={{ marginBottom: '4px', fontSize: '9px', color: 'rgba(255,255,255,0.58)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Momentum</p>
          <p style={{ fontSize: '12px', fontWeight: 700, color: mc.color, lineHeight: 1, whiteSpace: 'nowrap' }}>
            {mc.icon} {goal.momentum}
          </p>
        </div>

        <div style={{ width: '1px', background: 'rgba(255,255,255,0.12)', height: '32px', marginTop: '2px', flexShrink: 0 }} />

        {/* Risk */}
        <div style={{ minWidth: 0 }}>
          <p className="overline" style={{ marginBottom: '4px', fontSize: '9px', color: 'rgba(255,255,255,0.58)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Risk</p>
          <p style={{ fontSize: '12px', fontWeight: 700, color: rc.text, lineHeight: 1 }}>{goal.riskLevel}</p>
        </div>

        {/* Days remaining — pushed right */}
        <div className="ml-auto text-right" style={{ minWidth: 0, flexShrink: 0 }}>
          <p className="overline" style={{ marginBottom: '4px', fontSize: '9px', color: 'rgba(255,255,255,0.58)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Remaining</p>
          <p style={{ fontSize: '15px', fontWeight: 800, color: 'rgba(255,255,255,0.96)', lineHeight: 1, fontVariantNumeric: 'tabular-nums', display: 'flex', alignItems: 'baseline', gap: '1px', justifyContent: 'flex-end' }}>
            {goal.daysRemaining}<span style={{ fontSize: '10px', fontWeight: 600, color: 'rgba(255,255,255,0.65)' }}>d</span>
          </p>
        </div>
      </div>

      {/* Linked habits */}
      {goal.linkedHabitNames.length > 0 && (
        <div className="mt-3 flex items-center gap-1.5 flex-wrap">
          <span style={{ fontSize: '9px', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.65)' }}>Linked</span>
          {goal.linkedHabitNames.map((name) => (
            <span
              key={name}
              style={{
                fontSize: '10px',
                backgroundColor: 'rgba(167,139,250,0.15)',
                border: '1px solid rgba(167,139,250,0.3)',
                color: 'rgba(167,139,250,0.9)',
                borderRadius: '6px',
                padding: '1px 7px',
              }}
            >
              {name}
            </span>
          ))}
        </div>
      )}

      {/* Timeframe bar */}
      <div className="mt-3">
        <div style={{ height: '2px', backgroundColor: 'rgba(55,65,81,0.3)', borderRadius: '2px', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${goal.timeProgress}%`,
              background: `linear-gradient(90deg, rgba(34,211,238,0.5), ${rc.dot})`,
              borderRadius: '2px',
              transition: 'width 0.6s ease',
            }}
          />
        </div>
        <div className="flex justify-between mt-1">
          <span style={{ fontSize: '10px', color: 'rgba(148,163,184,0.7)' }}>
            {new Date(goal.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
          <span style={{ fontSize: '10px', color: 'rgba(148,163,184,0.65)' }}>
            {goal.timeProgress}% elapsed
          </span>
          <span style={{ fontSize: '10px', color: 'rgba(148,163,184,0.7)' }}>
            {new Date(goal.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default GoalCard;
