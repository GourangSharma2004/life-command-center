import React from 'react';
import { motion } from 'framer-motion';
import { ComputedGoal } from '../../hooks/useGoalIntelligence';

interface Props {
  goals: ComputedGoal[];
}

function InsightRow({ icon, label, value, sub, color }: {
  icon: string; label: string; value: string; sub?: string; color: string;
}) {
  return (
    <div className="flex items-start gap-3 py-3" style={{ borderBottom: '1px solid rgba(55,65,81,0.2)' }}>
      <div
        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
        style={{ backgroundColor: `${color}18`, border: `1px solid ${color}30` }}
      >
        <span style={{ fontSize: '13px' }}>{icon}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p style={{ fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)', marginBottom: '2px' }}>{label}</p>
        <p style={{ fontSize: '13px', fontWeight: 600, color: 'rgba(255,255,255,0.96)', lineHeight: 1.3 }}>{value}</p>
        {sub && <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.68)', marginTop: '2px', lineHeight: 1.3 }}>{sub}</p>}
      </div>
    </div>
  );
}

export const SmartInsightsPanel: React.FC<Props> = ({ goals }) => {
  if (goals.length === 0) {
    return (
      <div
        className="h-full flex flex-col items-center justify-center text-center px-6"
        style={{ color: 'rgba(255,255,255,0.68)' }}
      >
        <p style={{ fontSize: '28px', marginBottom: '12px' }}>🎯</p>
        <p style={{ fontSize: '14px', lineHeight: 1.6, fontWeight: 500 }}>Create your first goal to see intelligence insights appear here.</p>
      </div>
    );
  }

  const atRisk = goals.filter(g => g.riskLevel === 'high' || g.status === 'behind');
  const topPerforming = [...goals].sort((a, b) => b.executionScore - a.executionScore)[0];
  const stagnant = goals.filter(g => g.momentum === 'falling');
  const rising = goals.filter(g => g.momentum === 'rising');

  // Suggested focus: highest priority goal that's at risk or low execution
  const suggestedFocus = goals
    .filter(g => g.status !== 'onTrack' || g.executionScore < 60)
    .sort((a, b) => {
      const pScore = { critical: 3, important: 2, passive: 1 };
      return pScore[b.priority] - pScore[a.priority];
    })[0] ?? goals[0];

  // Overall system health
  const avgExecution = Math.round(goals.reduce((s, g) => s + g.executionScore, 0) / goals.length);
  const healthColor = avgExecution >= 70 ? 'rgb(74,222,128)' : avgExecution >= 45 ? 'rgb(251,191,36)' : 'rgb(248,113,113)';
  const healthLabel = avgExecution >= 70 ? 'On Course' : avgExecution >= 45 ? 'Needs Attention' : 'Off Track';

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <p className="overline-accent" style={{ marginBottom: '3px' }}>Intelligence</p>
        <h3 style={{ fontSize: '15px', fontWeight: 700, color: 'rgb(226,232,240)', letterSpacing: '-0.01em' }}>
          Mission Insights
        </h3>
      </div>

      {/* System Health */}
      <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="flex items-center justify-between mb-2">
          <span className="overline">System Health</span>
          <span style={{ fontSize: '11px', fontWeight: 700, color: healthColor }}>{healthLabel}</span>
        </div>
        <div style={{ height: '3px', background: 'rgba(255,255,255,0.06)', borderRadius: '99px', overflow: 'hidden' }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${avgExecution}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            style={{ height: '100%', background: healthColor, borderRadius: '99px', boxShadow: `0 0 8px ${healthColor}60` }}
          />
        </div>
        <div className="flex justify-between mt-1.5">
          <span style={{ fontSize: '10px', color: 'rgba(100,116,139,0.4)' }}>{goals.length} goal{goals.length !== 1 ? 's' : ''} tracked</span>
          <span style={{ fontSize: '11px', fontWeight: 800, color: healthColor, letterSpacing: '-0.01em' }}>{avgExecution}%</span>
        </div>
      </div>

      {/* Insight rows */}
      <div className="px-5 flex-1 overflow-y-auto">
        {atRisk.length > 0 && (
          <InsightRow
            icon="⚠️"
            label="At Risk"
            value={atRisk[0].title}
            sub={atRisk.length > 1 ? `+${atRisk.length - 1} more goal${atRisk.length > 2 ? 's' : ''} need attention` : `Execution at ${atRisk[0].executionScore}% — falling behind`}
            color="rgb(248,113,113)"
          />
        )}

        {topPerforming && (
          <InsightRow
            icon="🏆"
            label="Top Performing"
            value={topPerforming.title}
            sub={`${topPerforming.executionScore}% execution · ${topPerforming.momentum} momentum`}
            color="rgb(74,222,128)"
          />
        )}

        {stagnant.length > 0 && (
          <InsightRow
            icon="📉"
            label="Losing Momentum"
            value={stagnant[0].title}
            sub={stagnant.length > 1 ? `${stagnant.length} goals declining` : `Consistency dropping — act now`}
            color="rgb(251,191,36)"
          />
        )}

        {rising.length > 0 && (
          <InsightRow
            icon="📈"
            label="Rising"
            value={rising[0].title}
            sub={`Strong execution streak building`}
            color="rgb(34,211,238)"
          />
        )}

        {suggestedFocus && (
          <InsightRow
            icon="🎯"
            label="Suggested Focus"
            value={suggestedFocus.title}
            sub={`${suggestedFocus.daysRemaining}d left · ${suggestedFocus.executionScore}% execution`}
            color="rgb(167,139,250)"
          />
        )}
      </div>

      {/* Footer stat pills */}
      <div className="px-5 py-3 flex flex-wrap gap-2" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        {[
          { label: 'On Track', count: goals.filter(g => g.status === 'onTrack').length, color: 'rgb(74,222,128)' },
          { label: 'At Risk', count: goals.filter(g => g.status === 'atRisk').length, color: 'rgb(251,191,36)' },
          { label: 'Behind', count: goals.filter(g => g.status === 'behind').length, color: 'rgb(248,113,113)' },
        ].map(({ label, count, color }) => (
          <div
            key={label}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg"
            style={{ backgroundColor: `${color}10`, border: `1px solid ${color}20` }}
          >
            <span style={{ fontSize: '11px', fontWeight: 700, color }}>{count}</span>
            <span style={{ fontSize: '9px', color: 'rgba(100,116,139,0.55)', fontWeight: 600, letterSpacing: '0.06em' }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SmartInsightsPanel;
