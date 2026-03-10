import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Habit, useHabitStore } from '../../store/useHabitStore';

const ROW_H = 32; // px — must match TickGridPanel row height

interface HabitListPanelProps {
  habits: Habit[];
  riskAlerts: any[];
  weakestHabit: any;
}

export const HabitListPanel: React.FC<HabitListPanelProps> = ({
  habits,
  riskAlerts,
  weakestHabit,
}) => {
  const { habitLogs } = useHabitStore();

  const habitWeeklyRates = useMemo(() => {
    const today = new Date();
    const dates: string[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    const map: Record<string, number> = {};
    for (const h of habits) {
      const done = dates.filter(date =>
        habitLogs.some(l => l.habitId === h.id && l.date === date && l.status === 'done')
      ).length;
      map[h.id] = Math.round((done / 7) * 100);
    }
    return map;
  }, [habits, habitLogs]);

  return (
    <div className="flex flex-col h-full">
      {/* Header row — same height as tick grid header */}
      <div
        className="flex items-center justify-between mb-0 pb-2"
        style={{ borderBottom: '1px solid rgba(55,65,81,0.35)' }}
      >
        <span
          className="text-[10px] font-semibold uppercase tracking-widest"
          style={{ color: 'rgba(148,163,184,0.7)' }}
        >
          Habit
        </span>
        <span
          className="text-[10px] tabular-nums font-medium"
          style={{ color: 'rgba(99,102,241,0.9)' }}
        >
          {habits.length}
        </span>
      </div>

      {/* Habit rows — fixed height matching tick cells */}
      <div className="flex flex-col">
        {habits.map((habit, index) => {
          const hasRisk = riskAlerts.some(a => a.habitId === habit.id);
          const isWeakest = weakestHabit?.habit?.id === habit.id;
          const weekPct = habitWeeklyRates[habit.id] ?? 0;
          const r = 7;
          const circ = 2 * Math.PI * r;
          const offset = circ - (weekPct / 100) * circ;
          const accentColor = hasRisk ? '#ef4444' : isWeakest ? '#fbbf24' : '#6366f1';

          return (
            <motion.div
              key={habit.id}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.03, duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex items-center gap-2 px-1"
              style={{ height: ROW_H }}
            >
              {/* Risk accent bar */}
              <div
                className="w-0.5 rounded-full flex-shrink-0"
                style={{
                  height: 16,
                  backgroundColor: (hasRisk || isWeakest) ? accentColor : 'transparent',
                  opacity: 0.7,
                }}
              />

              {/* Icon */}
              <span className="text-sm leading-none flex-shrink-0">{habit.icon}</span>

              {/* Name + tag */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1 min-w-0">
                  <span
                    className="text-xs font-medium truncate"
                    style={{ color: habit.isPriority ? 'rgb(251,191,36)' : 'rgb(209,213,219)' }}
                  >
                    {habit.name}
                  </span>
                </div>
                {(hasRisk || isWeakest) && (
                  <div
                    className="text-[10px] font-semibold uppercase tracking-wider leading-none mt-0.5"
                    style={{ color: hasRisk ? 'rgba(239,68,68,0.85)' : 'rgba(251,191,36,0.85)' }}
                  >
                    {hasRisk ? 'risk' : 'weak'}
                  </div>
                )}
              </div>

              {/* Mini arc ring */}
              <div className="relative flex-shrink-0" style={{ width: 20, height: 20 }}>
                <svg width="20" height="20" style={{ transform: 'rotate(-90deg)' }}>
                  <circle cx="10" cy="10" r={r} stroke="rgba(55,65,81,0.5)" strokeWidth="2" fill="none" />
                  <motion.circle
                    cx="10" cy="10" r={r}
                    stroke={accentColor}
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    initial={{ strokeDashoffset: circ }}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 0.7, delay: index * 0.04, ease: 'easeOut' }}
                    style={{ opacity: 0.9 }}
                  />
                </svg>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Footer: two stat pills, borderless */}
      {habits.length > 0 && (
        <div
          className="mt-auto pt-2 flex items-center gap-3"
          style={{ borderTop: '1px solid rgba(55,65,81,0.3)' }}
        >
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold tabular-nums" style={{ color: 'rgb(99,102,241)' }}>
              {habits.filter(h => h.isPriority).length}
            </span>
            <span className="text-[9px] uppercase tracking-wider" style={{ color: 'rgba(148,163,184,0.6)' }}>priority</span>
          </div>
          <div className="w-px h-3" style={{ backgroundColor: 'rgba(55,65,81,0.5)' }} />
          <div className="flex items-center gap-1">
            <span
              className="text-xs font-bold tabular-nums"
              style={{ color: riskAlerts.length > 0 ? 'rgb(239,68,68)' : 'rgba(148,163,184,0.7)' }}
            >
              {riskAlerts.length}
            </span>
            <span className="text-[9px] uppercase tracking-wider" style={{ color: 'rgba(148,163,184,0.6)' }}>at risk</span>
          </div>
        </div>
      )}
    </div>
  );
};
