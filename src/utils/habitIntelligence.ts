import { Habit, HabitLog } from '../store/useHabitStore';

export interface PerformanceScore {
  score: number;
  status: 'strong' | 'on-track' | 'at-risk';
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
}

export interface WeakestHabit {
  habit: Habit;
  weeklyCompletionRate: number;
  missedYesterday: boolean;
}

export interface RiskAlert {
  habitId: string;
  habitName: string;
  consecutiveMisses: number;
}

export interface MomentumIndicator {
  direction: 'improving' | 'declining' | 'stable';
  todayCount: number;
  yesterdayCount: number;
  icon: string;
  color: string;
}

const getDateString = (daysAgo: number = 0): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split('T')[0];
};

export const calculatePerformanceScore = (
  habits: Habit[],
  habitLogs: HabitLog[]
): PerformanceScore => {
  const today = getDateString(0);
  
  let totalWeight = 0;
  let earnedWeight = 0;

  habits.forEach((habit) => {
    const weight = habit.isPriority ? 2 : 1;
    totalWeight += weight;

    const completed = habitLogs.some(
      (log) => log.habitId === habit.id && log.date === today && log.status === 'done'
    );

    if (completed) {
      earnedWeight += weight;
    }
  });

  const score = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  let status: 'strong' | 'on-track' | 'at-risk';
  let label: string;
  let color: string;
  let bgColor: string;
  let borderColor: string;

  if (score >= 80) {
    status = 'strong';
    label = 'Strong Day';
    color = 'rgb(16 185 129)';
    bgColor = 'rgba(16, 185, 129, 0.12)';
    borderColor = 'rgba(16, 185, 129, 0.3)';
  } else if (score >= 50) {
    status = 'on-track';
    label = 'On Track';
    color = 'rgb(234 179 8)';
    bgColor = 'rgba(234, 179, 8, 0.12)';
    borderColor = 'rgba(234, 179, 8, 0.3)';
  } else {
    status = 'at-risk';
    label = 'At Risk';
    color = 'rgb(239 68 68)';
    bgColor = 'rgba(239, 68, 68, 0.12)';
    borderColor = 'rgba(239, 68, 68, 0.3)';
  }

  return { score, status, label, color, bgColor, borderColor };
};

export const findWeakestHabit = (
  habits: Habit[],
  habitLogs: HabitLog[]
): WeakestHabit | null => {
  if (habits.length === 0) return null;

  const today = getDateString(0);
  const yesterday = getDateString(1);
  const monday = new Date();
  const dayOfWeek = monday.getDay();
  monday.setDate(monday.getDate() - ((dayOfWeek === 0 ? 7 : dayOfWeek) - 1));

  const weekDates: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    if (dateStr <= today) {
      weekDates.push(dateStr);
    }
  }

  const habitStats = habits.map((habit) => {
    const weeklyCompleted = weekDates.filter((date) =>
      habitLogs.some((log) => log.habitId === habit.id && log.date === date && log.status === 'done')
    ).length;

    const weeklyCompletionRate = weekDates.length > 0 ? weeklyCompleted / weekDates.length : 0;

    const missedYesterday = !habitLogs.some(
      (log) => log.habitId === habit.id && log.date === yesterday && log.status === 'done'
    );

    return {
      habit,
      weeklyCompletionRate,
      missedYesterday,
    };
  });

  habitStats.sort((a, b) => {
    if (a.missedYesterday && !b.missedYesterday) return -1;
    if (!a.missedYesterday && b.missedYesterday) return 1;
    return a.weeklyCompletionRate - b.weeklyCompletionRate;
  });

  return habitStats[0] || null;
};

export const detectRiskAlerts = (
  habits: Habit[],
  habitLogs: HabitLog[]
): RiskAlert[] => {
  const alerts: RiskAlert[] = [];
  const yesterday = getDateString(1);
  const twoDaysAgo = getDateString(2);

  habits.forEach((habit) => {
    const completedYesterday = habitLogs.some(
      (log) => log.habitId === habit.id && log.date === yesterday && log.status === 'done'
    );
    const completedTwoDaysAgo = habitLogs.some(
      (log) => log.habitId === habit.id && log.date === twoDaysAgo && log.status === 'done'
    );

    if (!completedYesterday && !completedTwoDaysAgo) {
      alerts.push({
        habitId: habit.id,
        habitName: habit.name,
        consecutiveMisses: 2,
      });
    }
  });

  return alerts;
};

export const calculateMomentum = (
  habits: Habit[],
  habitLogs: HabitLog[]
): MomentumIndicator => {
  const today = getDateString(0);
  const yesterday = getDateString(1);

  const todayCount = habits.filter((habit) =>
    habitLogs.some((log) => log.habitId === habit.id && log.date === today && log.status === 'done')
  ).length;

  const yesterdayCount = habits.filter((habit) =>
    habitLogs.some((log) => log.habitId === habit.id && log.date === yesterday && log.status === 'done')
  ).length;

  let direction: 'improving' | 'declining' | 'stable';
  let icon: string;
  let color: string;

  if (todayCount > yesterdayCount) {
    direction = 'improving';
    icon = '▲';
    color = 'rgb(16 185 129)';
  } else if (todayCount < yesterdayCount) {
    direction = 'declining';
    icon = '▼';
    color = 'rgb(239 68 68)';
  } else {
    direction = 'stable';
    icon = '●';
    color = 'rgb(107 114 128)';
  }

  return { direction, todayCount, yesterdayCount, icon, color };
};
