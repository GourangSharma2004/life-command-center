import { useMemo } from 'react';
import { Goal, GoalMomentum, GoalRisk, GoalStatus } from '../store/useGoalStore';
import { useHabitStore } from '../store/useHabitStore';

export interface ComputedGoal extends Goal {
  daysRemaining: number;
  daysTotal: number;
  timeProgress: number; // % of time elapsed
  linkedHabitNames: string[];
}

function computeExecutionScore(
  linkedHabitIds: string[],
  _startDate: Date,
  endDate: Date,
  _habits: any[],
  habitLogs: any[]
): number {
  if (linkedHabitIds.length === 0) return 0;

  const start = new Date(_startDate);
  const end = new Date(endDate);
  const now = new Date();
  const windowEnd = now < end ? now : end;

  // Count days from start to now
  const totalDays = Math.max(
    1,
    Math.floor((windowEnd.getTime() - start.getTime()) / 86400000)
  );

  let totalPossible = 0;
  let totalDone = 0;

  for (const habitId of linkedHabitIds) {
    const habit = _habits.find((h: any) => h.id === habitId);
    if (!habit || !habit.active) continue;

    for (let d = 0; d < totalDays; d++) {
      const date = new Date(start);
      date.setDate(start.getDate() + d);
      const dateStr = date.toISOString().split('T')[0];
      totalPossible++;
      const done = habitLogs.some(
        (l: any) => l.habitId === habitId && l.date === dateStr && l.status === 'done'
      );
      if (done) totalDone++;
    }
  }

  return totalPossible === 0 ? 0 : Math.round((totalDone / totalPossible) * 100);
}

function computeMomentum(
  linkedHabitIds: string[],
  _startDate: Date,
  _habits: any[],
  habitLogs: any[]
): GoalMomentum {
  if (linkedHabitIds.length === 0) return 'stable';

  const now = new Date();
  // Compare last 3 days vs 3 days before that
  const recent: number[] = [];
  const prior: number[] = [];

  for (let i = 0; i < 3; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const done = linkedHabitIds.filter((id) =>
      habitLogs.some((l: any) => l.habitId === id && l.date === dateStr && l.status === 'done')
    ).length;
    recent.push(done / Math.max(1, linkedHabitIds.length));
  }

  for (let i = 3; i < 6; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const done = linkedHabitIds.filter((id) =>
      habitLogs.some((l: any) => l.habitId === id && l.date === dateStr && l.status === 'done')
    ).length;
    prior.push(done / Math.max(1, linkedHabitIds.length));
  }

  const recentAvg = recent.reduce((a, b) => a + b, 0) / recent.length;
  const priorAvg = prior.reduce((a, b) => a + b, 0) / prior.length;

  if (recentAvg > priorAvg + 0.1) return 'rising';
  if (recentAvg < priorAvg - 0.1) return 'falling';
  return 'stable';
}

function computeRiskAndStatus(
  executionScore: number,
  timeProgress: number
): { riskLevel: GoalRisk; status: GoalStatus } {
  // If time is ahead of execution, there's risk
  const gap = timeProgress - executionScore;

  if (gap > 30 || executionScore < 30) {
    return { riskLevel: 'high', status: 'behind' };
  }
  if (gap > 15 || executionScore < 55) {
    return { riskLevel: 'medium', status: 'atRisk' };
  }
  return { riskLevel: 'low', status: 'onTrack' };
}

export function useGoalIntelligence(goals: Goal[]): ComputedGoal[] {
  const { habits, habitLogs } = useHabitStore();

  return useMemo(() => {
    return goals.map((goal) => {
      const now = new Date();
      const start = new Date(goal.startDate);
      const end = new Date(goal.endDate);

      const daysTotal = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / 86400000));
      const daysElapsed = Math.max(0, Math.ceil((now.getTime() - start.getTime()) / 86400000));
      const daysRemaining = Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 86400000));
      const timeProgress = Math.min(100, Math.round((daysElapsed / daysTotal) * 100));

      const executionScore = computeExecutionScore(
        goal.linkedHabits, start, end, habits, habitLogs
      );
      const momentum = computeMomentum(goal.linkedHabits, start, habits, habitLogs);
      const { riskLevel, status } = computeRiskAndStatus(executionScore, timeProgress);
      const progress = goal.linkedHabits.length > 0 ? executionScore : Math.min(timeProgress, 100);

      const linkedHabitNames = goal.linkedHabits
        .map((id) => habits.find((h) => h.id === id)?.name ?? '')
        .filter(Boolean);

      return {
        ...goal,
        executionScore,
        momentum,
        riskLevel,
        status,
        progress,
        daysRemaining,
        daysTotal,
        timeProgress,
        linkedHabitNames,
      };
    });
  }, [goals, habits, habitLogs]);
}
