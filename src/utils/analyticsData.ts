export interface DayData {
  date: string;
  totalHabits: number;
  completedHabits: number;
  completionScore: number;
}

export interface WeekData extends DayData {
  dayName: string;
  isToday: boolean;
}

export interface HabitTickData {
  date: string;
  completed: boolean;
  timestamp: number;
}

export interface HeatmapData {
  date: number;
  completionScore: number;
  day: number;
}

export interface TrendData {
  week: string;
  averageScore: number;
}

export const generateMockData = (): DayData[] => {
  const data: DayData[] = [];
  const today = new Date();
  
  // Generate 60 days of mock data
  for (let i = 59; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    const dateStr = date.toISOString().split('T')[0];
    
    // Simulate realistic habit completion patterns
    const totalHabits = 4 + Math.floor(Math.random() * 3); // 4-6 habits per day
    let completedHabits: number;
    
    // Weekend patterns (generally lower completion)
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      completedHabits = Math.floor(totalHabits * (0.3 + Math.random() * 0.4));
    } 
    // Recent days (higher completion - improvement trend)
    else if (i < 7) {
      completedHabits = Math.floor(totalHabits * (0.6 + Math.random() * 0.4));
    }
    // Regular weekdays
    else {
      completedHabits = Math.floor(totalHabits * (0.4 + Math.random() * 0.5));
    }
    
    data.push({
      date: dateStr,
      totalHabits,
      completedHabits,
      completionScore: completedHabits / totalHabits
    });
  }
  
  return data;
};

export const getMonthHeatmapData = (data: DayData[]): HeatmapData[] => {
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  
  // Filter data for current month
  const monthData = data.filter(day => {
    const dayDate = new Date(day.date);
    return dayDate.getMonth() === currentMonth && dayDate.getFullYear() === currentYear;
  });
  
  // Create heatmap data structure
  const heatmapData: HeatmapData[] = monthData.map(day => ({
    date: new Date(day.date).getDate(),
    completionScore: day.completionScore,
    day: new Date(day.date).getDay()
  }));
  
  return heatmapData;
};

export const getWeeklyTrendData = (data: DayData[]): TrendData[] => {
  const weeklyData: { [key: string]: number[] } = {};
  
  // Group data by week
  data.forEach(day => {
    const date = new Date(day.date);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());
    const weekKey = weekStart.toISOString().split('T')[0];
    
    if (!weeklyData[weekKey]) {
      weeklyData[weekKey] = [];
    }
    weeklyData[weekKey].push(day.completionScore);
  });
  
  // Calculate weekly averages
  const trendData: TrendData[] = Object.entries(weeklyData).map(([weekStart, scores]) => ({
    week: new Date(weekStart).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    averageScore: scores.reduce((a, b) => a + b, 0) / scores.length
  }));
  
  return trendData.slice(-8); // Return last 8 weeks
};

export const getCompletionColor = (score: number): string => {
  if (score === 0) return 'transparent';
  if (score <= 0.25) return 'rgba(34, 197, 94, 0.2)'; // light green
  if (score <= 0.5) return 'rgba(34, 197, 94, 0.4)'; // medium green
  if (score <= 0.75) return 'rgba(34, 197, 94, 0.6)'; // strong green
  return 'rgba(34, 197, 94, 0.8)'; // highlight green
};

export const getCompletionGradient = (score: number): string => {
  if (score <= 0.25) return 'from-rose-500 to-orange-500';
  if (score <= 0.5) return 'from-amber-500 to-yellow-500';
  if (score <= 0.75) return 'from-emerald-500 to-teal-500';
  return 'from-indigo-500 to-purple-500';
};
