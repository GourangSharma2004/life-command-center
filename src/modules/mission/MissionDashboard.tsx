import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGoalStore, GoalTimeframe } from '../../store/useGoalStore';
import { useGoalIntelligence } from '../../hooks/useGoalIntelligence';
import { GoalCard } from './GoalCard';
import { SmartInsightsPanel } from './SmartInsightsPanel';
import { YearFuturescape } from './YearFuturescape';
import { GoalCreationModal } from './GoalCreationModal';

const TIMEFRAMES: { value: GoalTimeframe | 'all'; label: string }[] = [
  { value: 'all',    label: 'All' },
  { value: 'week',   label: 'Week' },
  { value: 'sprint', label: 'Sprint' },
  { value: 'month',  label: 'Month' },
  { value: 'year',   label: 'Year' },
  { value: 'custom', label: 'Custom' },
];

const MissionDashboard: React.FC = () => {
  const { goals } = useGoalStore();
  const computed = useGoalIntelligence(goals);
  const [activeFrame, setActiveFrame] = useState<GoalTimeframe | 'all'>('all');
  const [showModal, setShowModal] = useState(false);

  const filtered = activeFrame === 'all'
    ? computed
    : computed.filter(g => g.timeframeType === activeFrame);

  const isYearView = activeFrame === 'year';

  return (
    <div className="flex flex-col h-full" style={{ minHeight: 0 }}>
      {/* ── Header ── */}
      <div
        className="px-8 pt-7 pb-5 flex items-center justify-between"
        style={{
          background: 'linear-gradient(180deg, rgba(10,18,36,0.5) 0%, transparent 100%)',
          borderBottom: '1px solid rgba(255,255,255,0.055)',
        }}
      >
        {/* Left */}
        <div>
          <p className="overline-accent" style={{ marginBottom: '4px' }}>Mission Control</p>
          <h1 style={{ fontSize: '24px', fontWeight: 800, color: 'rgba(255, 255, 255, 0.96)', letterSpacing: '-0.02em', lineHeight: 1 }}>
            Goal Intelligence
          </h1>
        </div>

        {/* Right — stats + CTA */}
        <div className="flex items-center gap-6">
          {computed.length > 0 && (
            <div className="flex items-stretch gap-5">
              {[
                { label: 'Active', val: computed.filter(g => g.status !== 'behind').length, color: 'rgb(74,222,128)' },
                { label: 'At Risk', val: computed.filter(g => g.riskLevel !== 'low').length, color: 'rgb(251,191,36)' },
                { label: 'Total',  val: computed.length, color: 'rgba(255, 255, 255, 0.96)' },
              ].map(({ label, val, color }, i, arr) => (
                <React.Fragment key={label}>
                  <div className="text-right">
                    <p style={{ fontSize: '22px', fontWeight: 800, color, lineHeight: 1, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums' }}>{val}</p>
                    <p className="stat-label">{label}</p>
                  </div>
                  {i < arr.length - 1 && <div className="vdivider" />}
                </React.Fragment>
              ))}
            </div>
          )}

          <motion.button
            onClick={() => setShowModal(true)}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="cta-btn"
          >
            <span style={{ fontSize: '16px', lineHeight: 1, marginTop: '-1px' }}>+</span>
            New Goal
          </motion.button>
        </div>
      </div>

      {/* ── Timeframe Switcher ── */}
      <div
        className="px-8 py-3 flex items-center gap-2"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.045)' }}
      >
        {TIMEFRAMES.map((tf) => {
          const isActive = activeFrame === tf.value;
          const count = tf.value === 'all' ? computed.length : computed.filter(g => g.timeframeType === tf.value).length;
          return (
            <button
              key={tf.value}
              onClick={() => setActiveFrame(tf.value)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all"
              style={
                isActive
                  ? {
                      background: 'linear-gradient(135deg, rgba(34,211,238,0.18), rgba(167,139,250,0.12))',
                      border: '1px solid rgba(34,211,238,0.35)',
                      color: 'rgb(34,211,238)',
                      fontWeight: 700,
                    }
                  : {
                      background: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      color: 'rgba(255, 255, 255, 0.68)',
                    }
              }
            >
              <span style={{ fontSize: '11px', fontWeight: 700, minWidth: '12px', textAlign: 'center' }}>{count}</span>
              <span>{tf.label}</span>
              {count > 0 && (
                <span
                  className="rounded-full px-1.5 py-0.5 tabular-nums"
                  style={{
                    fontSize: '9px',
                    fontWeight: 700,
                    backgroundColor: isActive ? 'rgba(34,211,238,0.2)' : 'rgba(55,65,81,0.4)',
                    color: isActive ? 'rgb(34,211,238)' : 'rgba(255, 255, 255, 0.68)',
                    minWidth: '16px',
                    textAlign: 'center',
                  }}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ── Body ── */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Main content area */}
        <div className="flex-1 overflow-y-auto px-8 py-6" style={{ minWidth: 0 }}>
          <AnimatePresence mode="wait">
            {computed.length === 0 ? (
              /* Empty state */
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center h-full text-center py-20"
              >
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                  style={{
                    background: 'radial-gradient(circle, rgba(34,211,238,0.1), transparent)',
                    border: '1px solid rgba(34,211,238,0.15)',
                  }}
                >
                  <span style={{ fontSize: '36px' }}>🎯</span>
                </div>
                <h2 style={{ fontSize: '18px', fontWeight: 700, color: 'rgb(226,232,240)', marginBottom: '8px' }}>
                  No Goals Defined
                </h2>
                <p style={{ fontSize: '13px', color: 'rgba(100,116,139,0.55)', maxWidth: '320px', lineHeight: 1.6, marginBottom: '24px' }}>
                  Define your first goal to activate the intelligence system. Link habits to auto-track execution.
                </p>
                <motion.button
                  onClick={() => setShowModal(true)}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="px-6 py-2.5 rounded-xl text-sm font-semibold"
                  style={{
                    background: 'linear-gradient(135deg, rgba(34,211,238,0.2), rgba(167,139,250,0.2))',
                    border: '1px solid rgba(34,211,238,0.3)',
                    color: 'rgb(226,232,240)',
                  }}
                >
                  Define First Goal
                </motion.button>
              </motion.div>
            ) : isYearView ? (
              /* Year Futurescape */
              <motion.div
                key="year"
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="flex flex-col items-center"
              >
                <div className="mb-4 text-center">
                  <p style={{ fontSize: '11px', color: 'rgba(100,116,139,0.5)', letterSpacing: '0.06em' }}>
                    Orbital view of your yearly mission landscape
                  </p>
                </div>
                <YearFuturescape goals={filtered} />
              </motion.div>
            ) : filtered.length === 0 ? (
              /* Empty for this timeframe */
              <motion.div
                key="empty-frame"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center justify-center py-20 text-center"
              >
                <p style={{ fontSize: '24px', marginBottom: '12px', opacity: 0.3 }}>◎</p>
                <p style={{ fontSize: '13px', color: 'rgba(100,116,139,0.5)' }}>
                  No {activeFrame} goals yet.
                </p>
                <button
                  onClick={() => setShowModal(true)}
                  style={{ marginTop: '16px', fontSize: '12px', color: 'rgba(34,211,238,0.6)', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}
                >
                  Create one
                </button>
              </motion.div>
            ) : (
              /* Goal cards grid */
              <motion.div
                key={activeFrame}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="grid gap-4"
                style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))' }}
              >
                {filtered.map((goal, i) => (
                  <GoalCard key={goal.id} goal={goal} index={i} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Right: Smart Insights Panel ── */}
        <div
          className="w-72 flex-shrink-0 overflow-hidden"
          style={{ borderLeft: '1px solid rgba(55,65,81,0.25)' }}
        >
          <SmartInsightsPanel goals={computed} />
        </div>
      </div>

      {/* Goal Creation Modal */}
      <GoalCreationModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </div>
  );
};

export default MissionDashboard;
