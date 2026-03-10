export type TimeframeView = 'week' | 'month' | 'custom';

export interface TimeframeData {
  dates: { label: string; date: string; isToday: boolean }[];
  startDate: Date;
  endDate: Date;
  title: string;
}

export interface TimeframeMetrics {
  completionPercentage: number;
  longestStreak: number;
  missedDays: number;
  totalDays: number;
  completedDays: number;
}

const getDateString = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const getWeekTimeframe = (weekOffset: number = 0): TimeframeData => {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((dayOfWeek === 0 ? 7 : dayOfWeek) - 1));
  monday.setDate(monday.getDate() + (weekOffset * 7));

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);

  const dates = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const dateStr = getDateString(d);
    const isToday = dateStr === getDateString(today);
    
    dates.push({
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      date: dateStr,
      isToday,
    });
  }

  return {
    dates,
    startDate: monday,
    endDate: sunday,
    title: `${monday.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${sunday.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`,
  };
};

export const getMonthTimeframe = (monthOffset: number = 0): TimeframeData => {
  const today = new Date();
  const targetDate = new Date(today.getFullYear(), today.getMonth() + monthOffset, 1);
  
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth();
  
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  
  const dates = [];
  for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
    const dateStr = getDateString(d);
    const isToday = dateStr === getDateString(today);
    
    dates.push({
      label: d.getDate().toString(),
      date: dateStr,
      isToday,
    });
  }

  return {
    dates,
    startDate: firstDay,
    endDate: lastDay,
    title: firstDay.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
  };
};

export const getCustomRangeTimeframe = (startDateStr: string, endDateStr: string): TimeframeData => {
  const startDate = new Date(startDateStr + 'T00:00:00');
  const endDate = new Date(endDateStr + 'T00:00:00');
  const today = new Date();
  
  const dates = [];
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dateStr = getDateString(d);
    const isToday = dateStr === getDateString(today);
    
    dates.push({
      label: d.getDate().toString(),
      date: dateStr,
      isToday,
    });
  }

  return {
    dates,
    startDate,
    endDate,
    title: `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`,
  };
};

export const calculateTimeframeMetrics = (
  dates: { date: string }[],
  habits: any[],
  habitLogs: any[]
): TimeframeMetrics => {
  let totalDays = dates.length;
  let completedDays = 0;
  let missedDays = 0;

  // Calculate completion for each day
  dates.forEach(({ date }) => {
    const dayDone = habits.filter((habit) =>
      habitLogs.some((log) => log.habitId === habit.id && log.date === date && log.status === 'done')
    );
    const dayMissed = habits.filter((habit) =>
      habitLogs.some((log) => log.habitId === habit.id && log.date === date && log.status === 'missed')
    );
    
    if (dayDone.length === habits.length) {
      completedDays++;
    } else if (dayDone.length === 0 && dayMissed.length > 0) {
      missedDays++;
    }
  });

  const completionPercentage = totalDays > 0 ? Math.round((completedDays / totalDays) * 100) : 0;
  
  // Calculate longest streak (only 'done' continues streak, 'missed' breaks it)
  let longestStreak = 0;
  let currentStreak = 0;
  
  dates.forEach(({ date }) => {
    const dayDone = habits.filter((habit) =>
      habitLogs.some((log) => log.habitId === habit.id && log.date === date && log.status === 'done')
    );
    const dayMissed = habits.some((habit) =>
      habitLogs.some((log) => log.habitId === habit.id && log.date === date && log.status === 'missed')
    );
    
    if (dayDone.length === habits.length) {
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else if (dayMissed) {
      // Missed day breaks the streak
      currentStreak = 0;
    }
    // Empty day does not break streak (neutral until day ends)
  });

  return {
    completionPercentage,
    longestStreak,
    missedDays,
    totalDays,
    completedDays,
  };
};
