import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ComputedGoal } from '../../hooks/useGoalIntelligence';

interface Props {
  goals: ComputedGoal[];
}

const riskColors = {
  low:    { glow: '#4ade80', ring: 'rgba(74,222,128,0.3)',  node: 'rgba(74,222,128,0.85)' },
  medium: { glow: '#fbbf24', ring: 'rgba(251,191,36,0.3)',  node: 'rgba(251,191,36,0.85)' },
  high:   { glow: '#f87171', ring: 'rgba(248,113,113,0.3)', node: 'rgba(248,113,113,0.85)' },
};

export const YearFuturescape: React.FC<Props> = ({ goals }) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (goals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-80 text-center">
        <p style={{ fontSize: '48px', marginBottom: '16px', opacity: 0.3 }}>◎</p>
        <p style={{ fontSize: '13px', color: 'rgba(100,116,139,0.5)' }}>No yearly goals defined yet.</p>
        <p style={{ fontSize: '11px', color: 'rgba(100,116,139,0.35)', marginTop: '6px' }}>Create a goal with Year timeframe to see it here.</p>
      </div>
    );
  }

  const cx = 260;
  const cy = 260;
  const orbits = [110, 165, 210];
  const svgSize = 520;

  // Distribute goals across orbits
  const placed = goals.map((goal, i) => {
    const orbit = orbits[i % orbits.length];
    const angleStep = (2 * Math.PI) / Math.max(goals.filter((_, j) => j % orbits.length === i % orbits.length).length, 1);
    const sameOrbit = goals.filter((_, j) => j % orbits.length === i % orbits.length);
    const orbitIndex = sameOrbit.indexOf(goal);
    const angle = orbitIndex * angleStep - Math.PI / 2;
    const x = cx + orbit * Math.cos(angle);
    const y = cy + orbit * Math.sin(angle);
    return { goal, x, y, orbit, angle };
  });

  return (
    <div className="relative flex flex-col items-center">
      <svg width={svgSize} height={svgSize} style={{ overflow: 'visible' }}>
        <defs>
          {orbits.map((_r, i) => (
            <radialGradient key={i} id={`orbit-grad-${i}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(34,211,238,0.04)" />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          ))}
          <filter id="glow-filter">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Central core */}
        <motion.circle
          cx={cx} cy={cy} r={28}
          fill="rgba(34,211,238,0.06)"
          stroke="rgba(34,211,238,0.2)"
          strokeWidth={1}
          animate={{ r: [28, 32, 28] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.circle
          cx={cx} cy={cy} r={18}
          fill="rgba(34,211,238,0.1)"
          stroke="rgba(34,211,238,0.35)"
          strokeWidth={1.5}
          animate={{ opacity: [1, 0.5, 1] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        />
        <circle cx={cx} cy={cy} r={5} fill="rgb(34,211,238)" filter="url(#glow-filter)" />
        <text x={cx} y={cy + 42} textAnchor="middle" style={{ fontSize: '9px', fill: 'rgba(34,211,238,0.5)', letterSpacing: '0.14em', textTransform: 'uppercase', fontWeight: 600 }}>
          MISSION CORE
        </text>

        {/* Orbit rings */}
        {orbits.map((r, i) => (
          <circle
            key={i}
            cx={cx} cy={cy} r={r}
            fill="none"
            stroke="rgba(55,65,81,0.25)"
            strokeWidth={1}
            strokeDasharray="4 6"
          />
        ))}

        {/* Connector lines from core to nodes */}
        {placed.map(({ goal, x, y }) => {
          const rc = riskColors[goal.riskLevel];
          const isHovered = hoveredId === goal.id;
          return (
            <line
              key={`line-${goal.id}`}
              x1={cx} y1={cy} x2={x} y2={y}
              stroke={isHovered ? rc.glow : 'rgba(55,65,81,0.2)'}
              strokeWidth={isHovered ? 1.5 : 0.8}
              strokeDasharray="3 5"
              style={{ transition: 'stroke 0.2s, stroke-width 0.2s' }}
            />
          );
        })}

        {/* Goal nodes */}
        {placed.map(({ goal, x, y }, _i) => {
          const rc = riskColors[goal.riskLevel];
          const isHovered = hoveredId === goal.id;
          const nodeR = goal.priority === 'critical' ? 14 : goal.priority === 'important' ? 11 : 9;
          const circ = 2 * Math.PI * (nodeR + 5);
          const offset = circ - (goal.progress / 100) * circ;

          return (
            <g key={goal.id} onMouseEnter={() => setHoveredId(goal.id)} onMouseLeave={() => setHoveredId(null)} style={{ cursor: 'pointer' }}>
              {/* Orbit progress ring */}
              <circle
                cx={x} cy={y} r={nodeR + 5}
                fill="none"
                stroke="rgba(55,65,81,0.3)"
                strokeWidth={2}
              />
              <circle
                cx={x} cy={y} r={nodeR + 5}
                fill="none"
                stroke={rc.glow}
                strokeWidth={2}
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={offset}
                style={{
                  transform: `rotate(-90deg)`,
                  transformOrigin: `${x}px ${y}px`,
                  filter: isHovered ? `drop-shadow(0 0 6px ${rc.glow})` : 'none',
                  transition: 'filter 0.2s',
                }}
              />

              {/* Node glow */}
              {isHovered && (
                <circle cx={x} cy={y} r={nodeR + 10} fill={`${rc.glow}15`} />
              )}

              {/* Node body */}
              <motion.circle
                cx={x} cy={y} r={nodeR}
                fill={`${rc.glow}22`}
                stroke={rc.node}
                strokeWidth={1.5}
                animate={isHovered ? { r: nodeR + 2 } : { r: nodeR }}
                transition={{ duration: 0.15 }}
                style={{ filter: isHovered ? `drop-shadow(0 0 8px ${rc.glow})` : 'none' }}
              />

              {/* Progress % inside node */}
              <text
                x={x} y={y}
                textAnchor="middle"
                dominantBaseline="central"
                style={{ fontSize: '8px', fontWeight: 700, fill: rc.node, pointerEvents: 'none' }}
              >
                {goal.progress}%
              </text>

              {/* Goal title label */}
              <text
                x={x}
                y={y + nodeR + 14}
                textAnchor="middle"
                style={{
                  fontSize: '9px',
                  fontWeight: 600,
                  fill: isHovered ? 'rgb(226,232,240)' : 'rgba(148,163,184,0.65)',
                  pointerEvents: 'none',
                  transition: 'fill 0.2s',
                }}
              >
                {goal.title.length > 16 ? goal.title.slice(0, 14) + '…' : goal.title}
              </text>

              {/* Hover tooltip */}
              {isHovered && (
                <g>
                  <rect
                    x={x - 70} y={y - nodeR - 58}
                    width={140} height={48}
                    rx={6}
                    fill="rgb(13,17,27)"
                    stroke={rc.node}
                    strokeWidth={0.8}
                    opacity={0.97}
                  />
                  <text x={x} y={y - nodeR - 44} textAnchor="middle" style={{ fontSize: '10px', fontWeight: 700, fill: 'rgb(226,232,240)' }}>
                    {goal.title.length > 18 ? goal.title.slice(0, 16) + '…' : goal.title}
                  </text>
                  <text x={x} y={y - nodeR - 30} textAnchor="middle" style={{ fontSize: '9px', fill: rc.node }}>
                    {goal.executionScore}% exec · {goal.daysRemaining}d left
                  </text>
                  <text x={x} y={y - nodeR - 18} textAnchor="middle" style={{ fontSize: '9px', fill: 'rgba(100,116,139,0.6)' }}>
                    {goal.momentum} · {goal.riskLevel} risk
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="flex items-center gap-5 mt-2">
        {[
          { label: 'On Track', color: '#4ade80' },
          { label: 'At Risk', color: '#fbbf24' },
          { label: 'Behind', color: '#f87171' },
        ].map(({ label, color }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div style={{ width: 7, height: 7, borderRadius: '50%', backgroundColor: color, boxShadow: `0 0 6px ${color}` }} />
            <span style={{ fontSize: '10px', color: 'rgba(100,116,139,0.5)' }}>{label}</span>
          </div>
        ))}
        <span style={{ fontSize: '10px', color: 'rgba(100,116,139,0.35)' }}>· Node size = priority · Ring = progress</span>
      </div>
    </div>
  );
};

export default YearFuturescape;
