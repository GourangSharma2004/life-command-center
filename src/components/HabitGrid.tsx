import { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHabitStore } from '../store/useHabitStore';
import {
  calculatePerformanceScore,
  findWeakestHabit,
  detectRiskAlerts,
  calculateMomentum,
} from '../utils/habitIntelligence';
import {
  TimeframeView,
  getWeekTimeframe,
  getMonthTimeframe,
  getCustomRangeTimeframe,
  calculateTimeframeMetrics,
} from '../utils/timeframeUtils';



const CheckIcon = () => (
  <motion.svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={3}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-4 h-4"
    initial={{ pathLength: 0, opacity: 0 }}
    animate={{ pathLength: 1, opacity: 1 }}
    exit={{ pathLength: 0, opacity: 0 }}
    transition={{ duration: 0.3, ease: 'easeOut' }}
  >
    <motion.path
      d="M5 12l5 5L20 7"
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    />
  </motion.svg>
);

interface HabitCellProps {
  habitId: string;
  date: string;
  isToday: boolean;
}

const HabitCell = ({ habitId, date, isToday }: HabitCellProps) => {
  const { cycleHabitStatus, getHabitStatus } = useHabitStore();
  const status = getHabitStatus(habitId, date);
  const completed = status === 'done';

  return (
    <motion.button
      onClick={() => cycleHabitStatus(habitId, date)}
      whileHover={{ scale: 1.15 }}
      whileTap={{ scale: 0.9 }}
      className="relative flex items-center justify-center w-9 h-9 rounded-lg cursor-pointer transition-all duration-200 outline-none border-0"
      style={{
        backgroundColor: completed ? 'rgba(16, 185, 129, 0.2)' : 'rgb(17 24 39)',
        border: completed ? '1.5px solid rgb(16 185 129)' : '1.5px solid rgb(55 65 81)',
        boxShadow: completed
          ? '0 0 12px rgba(16, 185, 129, 0.3), inset 0 0 8px rgba(16, 185, 129, 0.1)'
          : isToday
            ? '0 0 8px rgba(34, 211, 238, 0.15)'
            : 'none',
        color: completed ? 'rgb(52 211 153)' : 'rgb(75 85 99)',
      }}
    >
      <AnimatePresence mode="wait">
        {completed && (
          <motion.div
            key="check"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 25 }}
          >
            <CheckIcon />
          </motion.div>
        )}
      </AnimatePresence>

      {completed && (
        <motion.div
          className="absolute inset-0 rounded-lg"
          initial={{ opacity: 0.6 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          style={{
            backgroundColor: 'rgba(16, 185, 129, 0.3)',
          }}
        />
      )}
    </motion.button>
  );
};

const HabitGrid = () => {
  const { habits, habitLogs, getHabitsForDateRange } = useHabitStore();
  const [timeframeView, setTimeframeView] = useState<TimeframeView>('week');
  const [weekOffset, setWeekOffset] = useState(0);
  const [monthOffset, setMonthOffset] = useState(0);
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [searchDate, setSearchDate] = useState('');

  const timeframeData = useMemo(() => {
    switch (timeframeView) {
      case 'week':
        return getWeekTimeframe(weekOffset);
      case 'month':
        return getMonthTimeframe(monthOffset);
      case 'custom':
        if (customStartDate && customEndDate) {
          return getCustomRangeTimeframe(customStartDate, customEndDate);
        }
        return getWeekTimeframe(0); // Fallback
      default:
        return getWeekTimeframe(0);
    }
  }, [timeframeView, weekOffset, monthOffset, customStartDate, customEndDate]);

  // Get active + archived habits that have logs in the current date range
  const displayHabits = useMemo(() => {
    const dateStrings = timeframeData.dates.map((d) => d.date);
    return getHabitsForDateRange(dateStrings);
  }, [timeframeData.dates, habits, habitLogs, getHabitsForDateRange]);

  const activeHabitIds = useMemo(() => new Set(habits.map((h) => h.id)), [habits]);

  const timeframeMetrics = useMemo(() => {
    return calculateTimeframeMetrics(timeframeData.dates, displayHabits, habitLogs);
  }, [timeframeData.dates, displayHabits, habitLogs]);

  const calculateWeekOffsetFromDate = (dateStr: string): number => {
    const selectedDate = new Date(dateStr + 'T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const dayOfWeek = selectedDate.getDay();
    const selectedMonday = new Date(selectedDate);
    selectedMonday.setDate(selectedDate.getDate() - ((dayOfWeek === 0 ? 7 : dayOfWeek) - 1));
    
    const currentDayOfWeek = today.getDay();
    const currentMonday = new Date(today);
    currentMonday.setDate(today.getDate() - ((currentDayOfWeek === 0 ? 7 : currentDayOfWeek) - 1));
    
    const diffTime = selectedMonday.getTime() - currentMonday.getTime();
    const diffWeeks = Math.ceil(diffTime / (1000 * 60 * 60 * 24 * 7));
    
    return diffWeeks;
  };

  const handleDateSearch = () => {
    if (!searchDate) return;
    
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(searchDate)) {
      alert('Please enter date in YYYY-MM-DD format');
      return;
    }
    
    if (timeframeView === 'week') {
      const newOffset = calculateWeekOffsetFromDate(searchDate);
      setWeekOffset(newOffset);
    } else if (timeframeView === 'custom') {
      setCustomStartDate(searchDate);
      if (!customEndDate) {
        // If no end date, set it to 7 days after start date
        const start = new Date(searchDate + 'T00:00:00');
        const end = new Date(start);
        end.setDate(start.getDate() + 6);
        setCustomEndDate(end.toISOString().split('T')[0]);
      }
    }
    setSearchDate('');
  };

  const handleQuickJump = (offset: number) => {
    if (timeframeView === 'week') {
      setWeekOffset(offset);
    } else if (timeframeView === 'month') {
      setMonthOffset(offset);
    }
  };

  const handleNavigation = (direction: 'prev' | 'next') => {
    if (timeframeView === 'week') {
      setWeekOffset(prev => direction === 'prev' ? prev - 1 : prev + 1);
    } else if (timeframeView === 'month') {
      setMonthOffset(prev => direction === 'prev' ? prev - 1 : prev + 1);
    }
  };

  const handleCustomRangeSubmit = () => {
    if (!customStartDate || !customEndDate) {
      alert('Please select both start and end dates');
      return;
    }
    
    const start = new Date(customStartDate + 'T00:00:00');
    const end = new Date(customEndDate + 'T00:00:00');
    
    if (start > end) {
      alert('Start date must be before end date');
      return;
    }
    
    setTimeframeView('custom');
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only handle shortcuts when not typing in input
      if (e.target instanceof HTMLInputElement) return;

      switch (e.key) {
        case 'ArrowLeft':
          e.preventDefault();
          handleNavigation('prev');
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleNavigation('next');
          break;
        case 'Home':
          e.preventDefault();
          if (timeframeView === 'week') setWeekOffset(0);
          else if (timeframeView === 'month') setMonthOffset(0);
          break;
        case 't':
        case 'T':
          e.preventDefault();
          setTimeframeView('week');
          setWeekOffset(0);
          break;
        case 'm':
        case 'M':
          e.preventDefault();
          setTimeframeView('month');
          setMonthOffset(0);
          break;
        case 'l':
        case 'L':
          e.preventDefault();
          if (timeframeView === 'week') setWeekOffset(-1);
          else if (timeframeView === 'month') setMonthOffset(-1);
          break;
        case '/':
          e.preventDefault();
          // Focus the search input
          const searchInput = document.querySelector('input[placeholder="YYYY-MM-DD"]') as HTMLInputElement;
          if (searchInput) {
            searchInput.focus();
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [timeframeView]);

  const todayStr = new Date().toISOString().split('T')[0];
  const todayCompleted = habits.filter((h) =>
    habitLogs.some((l) => l.habitId === h.id && l.date === todayStr && l.status === 'done')
  ).length;
  const completionPct = habits.length > 0 ? Math.round((todayCompleted / habits.length) * 100) : 0;

  const performanceScore = useMemo(
    () => calculatePerformanceScore(habits, habitLogs),
    [habits, habitLogs]
  );

  const weakestHabit = useMemo(
    () => findWeakestHabit(habits, habitLogs),
    [habits, habitLogs]
  );

  const riskAlerts = useMemo(
    () => detectRiskAlerts(habits, habitLogs),
    [habits, habitLogs]
  );

  const momentum = useMemo(
    () => calculateMomentum(habits, habitLogs),
    [habits, habitLogs]
  );

  return (
    <div
      className="rounded-xl p-5 mb-6"
      style={{
        backgroundColor: 'rgb(17 24 39)',
        border: '1px solid rgb(55 65 81)',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div
            className="w-2 h-2 rounded-full"
            style={{
              backgroundColor: performanceScore.color,
              boxShadow: `0 0 8px ${performanceScore.color}`,
            }}
          />
          <h3
            className="text-base font-semibold tracking-wide uppercase"
            style={{ color: 'rgb(209 213 219)', letterSpacing: '0.08em' }}
          >
            Daily Execution Grid
          </h3>
          {((timeframeView === 'week' && weekOffset !== 0) || 
            (timeframeView === 'month' && monthOffset !== 0) || 
            timeframeView === 'custom') && (
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{
                backgroundColor: 'rgba(34, 211, 238, 0.1)',
                border: '1px solid rgba(34, 211, 238, 0.2)',
                color: 'rgb(34 211 238)',
              }}
            >
              {timeframeView === 'week' && (weekOffset > 0 ? `+${weekOffset} week${weekOffset > 1 ? 's' : ''}` : `${weekOffset} week${weekOffset < -1 ? 's' : ''}`)}
              {timeframeView === 'month' && (monthOffset > 0 ? `+${monthOffset} month${monthOffset > 1 ? 's' : ''}` : `${monthOffset} month${monthOffset < -1 ? 's' : ''}`)}
              {timeframeView === 'custom' && 'Custom Range'}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {/* Momentum Indicator */}
          {weekOffset === 0 && (
            <div
              className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium"
              style={{
                backgroundColor: 'rgba(31, 41, 55, 0.5)',
                border: '1px solid rgb(55 65 81)',
                color: momentum.color,
              }}
            >
              <span className="font-bold">{momentum.icon}</span>
              <span style={{ color: 'rgb(156 163 175)' }}>
                {momentum.todayCount} vs {momentum.yesterdayCount}
              </span>
            </div>
          )}

          {/* Performance Score Badge */}
          {weekOffset === 0 && (
            <div
              className="px-3 py-1.5 rounded-lg text-xs font-bold"
              style={{
                color: performanceScore.color,
                backgroundColor: performanceScore.bgColor,
                border: `1px solid ${performanceScore.borderColor}`,
                boxShadow: `0 0 12px ${performanceScore.bgColor}`,
              }}
            >
              {performanceScore.label} · {performanceScore.score}%
            </div>
          )}
        </div>
      </div>

      {/* Timeframe View Switcher */}
      <div className="mb-3 pb-3" style={{ borderBottom: '1px solid rgb(55 65 81)' }}>
        {/* View Switcher */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium" style={{ color: 'rgb(107 114 128)' }}>
              View:
            </span>
            <motion.button
              onClick={() => setTimeframeView('week')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
              style={{
                backgroundColor: timeframeView === 'week' ? 'rgba(34, 211, 238, 0.2)' : 'rgba(31, 41, 55, 0.8)',
                border: timeframeView === 'week' ? '1px solid rgba(34, 211, 238, 0.4)' : '1px solid rgb(55 65 81)',
                color: timeframeView === 'week' ? 'rgb(34 211 238)' : 'rgb(156 163 175)',
              }}
            >
              Week View
            </motion.button>
            <motion.button
              onClick={() => setTimeframeView('month')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
              style={{
                backgroundColor: timeframeView === 'month' ? 'rgba(34, 211, 238, 0.2)' : 'rgba(31, 41, 55, 0.8)',
                border: timeframeView === 'month' ? '1px solid rgba(34, 211, 238, 0.4)' : '1px solid rgb(55 65 81)',
                color: timeframeView === 'month' ? 'rgb(34 211, 238)' : 'rgb(156 163 175)',
              }}
            >
              Month View
            </motion.button>
            <motion.button
              onClick={() => setTimeframeView('custom')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
              style={{
                backgroundColor: timeframeView === 'custom' ? 'rgba(34, 211, 238, 0.2)' : 'rgba(31, 41, 55, 0.8)',
                border: timeframeView === 'custom' ? '1px solid rgba(34, 211, 238, 0.4)' : '1px solid rgb(55 65 81)',
                color: timeframeView === 'custom' ? 'rgb(34 211, 238)' : 'rgb(156 163 175)',
              }}
            >
              Custom Range
            </motion.button>
          </div>
          <div className="text-xs font-medium" style={{ color: 'rgb(107 114 128)' }}>
            {timeframeData.title}
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <motion.button
              onClick={() => handleNavigation('prev')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
              style={{
                backgroundColor: 'rgba(31, 41, 55, 0.8)',
                border: '1px solid rgb(55 65 81)',
                color: 'rgb(156 163 175)',
              }}
            >
              ← Previous {timeframeView === 'week' ? 'Week' : 'Month'}
            </motion.button>
            <motion.button
              onClick={() => handleNavigation('next')}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
              style={{
                backgroundColor: 'rgba(31, 41, 55, 0.8)',
                border: '1px solid rgb(55 65 81)',
                color: 'rgb(156 163 175)',
              }}
            >
              Next {timeframeView === 'week' ? 'Week' : 'Month'} →
            </motion.button>
            {((timeframeView === 'week' && weekOffset !== 0) || (timeframeView === 'month' && monthOffset !== 0)) && (
              <motion.button
                onClick={() => timeframeView === 'week' ? setWeekOffset(0) : setMonthOffset(0)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200"
                style={{
                  backgroundColor: 'rgba(34, 211, 238, 0.1)',
                  border: '1px solid rgba(34, 211, 238, 0.3)',
                  color: 'rgb(34 211  238)',
                }}
              >
                Current {timeframeView === 'week' ? 'Week' : 'Month'}
              </motion.button>
            )}
          </div>
          
          {/* Summary Metrics */}
          <div className="flex items-center gap-3">
            <div
              className="px-2 py-1 rounded text-xs font-medium"
              style={{
                backgroundColor: 'rgba(31, 41, 55, 0.5)',
                border: '1px solid rgb(55 65 81)',
                color: 'rgb(156 163 175)',
              }}
            >
              Completion: {timeframeMetrics.completionPercentage}%
            </div>
            <div
              className="px-2 py-1 rounded text-xs font-medium"
              style={{
                backgroundColor: 'rgba(31, 41, 55, 0.5)',
                border: '1px solid rgb(55 65 81)',
                color: 'rgb(156 163 175)',
              }}
            >
              Longest Streak: {timeframeMetrics.longestStreak} days
            </div>
            <div
              className="px-2 py-1 rounded text-xs font-medium"
              style={{
                backgroundColor: 'rgba(31, 41, 55, 0.5)',
                border: '1px solid rgb(55 65 81)',
                color: 'rgb(156 163 175)',
              }}
            >
              Missed: {timeframeMetrics.missedDays} days
            </div>
          </div>
        </div>

        {/* Custom Range Controls */}
        {timeframeView === 'custom' && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium" style={{ color: 'rgb(107 114 128)' }}>
              Range:
            </span>
            <input
              type="date"
              value={customStartDate}
              onChange={(e) => setCustomStartDate(e.target.value)}
              className="px-2 py-1 rounded text-xs"
              style={{
                backgroundColor: 'rgba(31, 41, 55, 0.8)',
                border: '1px solid rgb(55 65 81)',
                color: 'rgb(209 213 219)',
              }}
            />
            <span className="text-xs" style={{ color: 'rgb(107 114 128)' }}>
              to
            </span>
            <input
              type="date"
              value={customEndDate}
              onChange={(e) => setCustomEndDate(e.target.value)}
              className="px-2 py-1 rounded text-xs"
              style={{
                backgroundColor: 'rgba(31, 41, 55, 0.8)',
                border: '1px solid rgb(55 65 81)',
                color: 'rgb(209 213 219)',
              }}
            />
            <motion.button
              onClick={handleCustomRangeSubmit}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
              style={{
                backgroundColor: 'rgba(34, 211, 238, 0.1)',
                border: '1px solid rgba(34, 211, 238, 0.3)',
                color: 'rgb(34 211 238)',
              }}
            >
              Apply Range
            </motion.button>
          </div>
        )}

        {/* Search and Quick Jump (for Week/Month views) */}
        {timeframeView !== 'custom' && (
          <div className="flex items-center justify-between gap-4">
            {/* Date Search */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={searchDate}
                onChange={(e) => setSearchDate(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleDateSearch()}
                placeholder="YYYY-MM-DD"
                className="px-3 py-1.5 rounded-lg text-xs font-mono transition-all duration-200"
                style={{
                  backgroundColor: 'rgba(31, 41, 55, 0.8)',
                  border: '1px solid rgb(55 65 81)',
                  color: 'rgb(209 213 219)',
                  width: '120px',
                }}
              />
              <motion.button
                onClick={handleDateSearch}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200"
                style={{
                  backgroundColor: 'rgba(34, 211, 238, 0.1)',
                  border: '1px solid rgba(34, 211, 238, 0.3)',
                  color: 'rgb(34 211 238)',
                }}
              >
                🔍 Jump to Date
              </motion.button>
            </div>

            {/* Quick Jump Buttons */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium" style={{ color: 'rgb(107 114 128)' }}>
                Quick:
              </span>
              <span
                className="text-xs px-1.5 py-0.5 rounded font-mono"
                style={{
                  backgroundColor: 'rgba(55, 65, 81, 0.5)',
                  color: 'rgb(107 114 128)',
                  border: '1px solid rgb(75 85 99)',
                }}
                title={`Keyboard: ← → for ${timeframeView}s, T for today, M for month, L for last ${timeframeView}, / to search`}
              >
                ⌨️ Shortcuts
              </span>
              <motion.button
                onClick={() => handleQuickJump(0)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-2 py-1 rounded text-xs font-medium transition-all duration-200"
                style={{
                  backgroundColor: (timeframeView === 'week' && weekOffset === 0) || (timeframeView === 'month' && monthOffset === 0) ? 'rgba(34, 211, 238, 0.2)' : 'rgba(31, 41, 55, 0.8)',
                  border: (timeframeView === 'week' && weekOffset === 0) || (timeframeView === 'month' && monthOffset === 0) ? '1px solid rgba(34, 211, 238, 0.4)' : '1px solid rgb(55 65 81)',
                  color: (timeframeView === 'week' && weekOffset === 0) || (timeframeView === 'month' && monthOffset === 0) ? 'rgb(34 211 238)' : 'rgb(156 163 175)',
                }}
              >
                This {timeframeView === 'week' ? 'Week' : 'Month'}
              </motion.button>
              <motion.button
                onClick={() => handleQuickJump(-1)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-2 py-1 rounded text-xs font-medium transition-all duration-200"
                style={{
                  backgroundColor: (timeframeView === 'week' && weekOffset === -1) || (timeframeView === 'month' && monthOffset === -1) ? 'rgba(34, 211, 238, 0.2)' : 'rgba(31, 41, 55, 0.8)',
                  border: (timeframeView === 'week' && weekOffset === -1) || (timeframeView === 'month' && monthOffset === -1) ? '1px solid rgba(34, 211, 238, 0.4)' : '1px solid rgb(55 65 81)',
                  color: (timeframeView === 'week' && weekOffset === -1) || (timeframeView === 'month' && monthOffset === -1) ? 'rgb(34 211 238)' : 'rgb(156 163 175)',
                }}
              >
                Last {timeframeView === 'week' ? 'Week' : 'Month'}
              </motion.button>
              <motion.button
                onClick={() => handleQuickJump(timeframeView === 'week' ? -4 : -12)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-2 py-1 rounded text-xs font-medium transition-all duration-200"
                style={{
                  backgroundColor: 'rgba(31, 41, 55, 0.8)',
                  border: '1px solid rgb(55 65 81)',
                  color: 'rgb(156 163 175)',
                }}
              >
                {timeframeView === 'week' ? 'Month Ago' : 'Year Ago'}
              </motion.button>
            </div>
          </div>
        )}
      </div>

      {/* Grid */}
      <div className="overflow-x-auto">
        <table className="w-full" style={{ borderCollapse: 'separate', borderSpacing: '0' }}>
          <thead>
            <tr>
              <th
                className="text-left py-2 pr-4 text-xs font-medium uppercase tracking-wider"
                style={{ color: 'rgb(107 114 128)', minWidth: '160px' }}
              >
                Habit
              </th>
              {timeframeData.dates.map((day) => (
                <th key={day.date} className="py-2 px-1 text-center relative" style={{ width: timeframeView === 'week' ? '48px' : '32px' }}>
                  <div className="flex flex-col items-center gap-0.5">
                    {day.isToday && (
                      <div
                        className="absolute -top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 rounded-full"
                        style={{
                          backgroundColor: 'rgb(34 211 238)',
                          boxShadow: '0 0 8px rgba(34, 211, 238, 0.6)',
                        }}
                      />
                    )}
                    <span
                      className="text-xs font-semibold"
                      style={{
                        color: day.isToday ? 'rgb(34 211 238)' : 'rgb(107 114 128)',
                      }}
                    >
                      {day.label}
                    </span>
                    {timeframeView === 'week' && (
                      <span
                        className="text-[10px] font-mono"
                        style={{
                          color: day.isToday ? 'rgba(34, 211, 238, 0.6)' : 'rgb(75 85 99)',
                        }}
                      >
                        {new Date(day.date).getDate()}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayHabits.map((habit, idx) => {
              const isArchived = !activeHabitIds.has(habit.id);
              return (
              <motion.tr
                key={habit.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: isArchived ? 0.5 : 1, x: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.3 }}
                className="group"
              >
                <td className="py-1.5 pr-4">
                  <div className="flex items-center gap-2.5">
                    {habit.isPriority && !isArchived && (
                      <span
                        className="text-xs"
                        style={{
                          color: 'rgb(251 191 36)',
                          filter: 'drop-shadow(0 0 4px rgba(251, 191, 36, 0.4))',
                        }}
                      >
                        ⭐
                      </span>
                    )}
                    <span className="text-base" style={isArchived ? { opacity: 0.5 } : {}}>{habit.icon}</span>
                    <span
                      className="text-sm font-medium transition-colors duration-200"
                      style={{
                        color: isArchived ? 'rgb(107 114 128)' : habit.isPriority ? 'rgb(251 191 36)' : 'rgb(209 213 219)',
                      }}
                    >
                      {habit.name}
                    </span>
                    {isArchived && (
                      <span
                        className="text-[9px] font-semibold px-1.5 py-0.5 rounded uppercase"
                        style={{
                          color: 'rgba(107,114,128,0.7)',
                          backgroundColor: 'rgba(55,65,81,0.3)',
                          border: '1px solid rgba(55,65,81,0.4)',
                        }}
                      >
                        removed
                      </span>
                    )}
                    {riskAlerts.some((alert) => alert.habitId === habit.id) && (
                      <span
                        className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase"
                        style={{
                          color: 'rgb(239 68 68)',
                          backgroundColor: 'rgba(239, 68, 68, 0.1)',
                          border: '1px solid rgba(239, 68, 68, 0.2)',
                        }}
                      >
                        Streak at Risk
                      </span>
                    )}
                  </div>
                </td>
                {timeframeData.dates.map((day) => {
                  const isCompleted = habitLogs.some(
                    (log) => log.habitId === habit.id && log.date === day.date && log.status === 'done'
                  );
                  
                  // Calculate heat intensity for month/custom views
                  const getHeatIntensity = () => {
                    if (timeframeView === 'week') return null;
                    
                    // Calculate recent completion rate for heat effect
                    const recentDays = 7;
                    const dayIndex = timeframeData.dates.findIndex(d => d.date === day.date);
                    const startIdx = Math.max(0, dayIndex - Math.floor(recentDays / 2));
                    const endIdx = Math.min(timeframeData.dates.length, dayIndex + Math.ceil(recentDays / 2));
                    
                    const recentCompletionCount = timeframeData.dates
                      .slice(startIdx, endIdx)
                      .filter(d => habitLogs.some(
                        (log) => log.habitId === habit.id && log.date === d.date && log.status === 'done'
                      )).length;
                    
                    const completionRate = recentCompletionCount / (endIdx - startIdx);
                    
                    if (completionRate >= 0.8) return 'high';
                    if (completionRate >= 0.5) return 'medium';
                    if (completionRate >= 0.3) return 'low';
                    return 'none';
                  };
                  
                  const heatIntensity = getHeatIntensity();
                  
                  return (
                    <td key={day.date} className="py-1.5 px-1 text-center">
                      <div
                        className="flex items-center justify-center rounded-lg transition-all duration-200"
                        style={{
                          backgroundColor: day.isToday ? 'rgba(34, 211, 238, 0.04)' : 'transparent',
                          padding: timeframeView === 'week' ? '2px' : '1px',
                          border: timeframeView !== 'week' && heatIntensity !== 'none' ? `1px solid ${
                            heatIntensity === 'high' ? 'rgba(16, 185, 129, 0.3)' :
                            heatIntensity === 'medium' ? 'rgba(34, 211, 238, 0.3)' :
                            'rgba(156, 163, 175, 0.2)'
                          }` : 'none',
                        }}
                      >
                        {timeframeView === 'week' ? (
                          <HabitCell
                            habitId={habit.id}
                            date={day.date}
                            isToday={day.isToday}
                          />
                        ) : (
                          <div
                            className="w-5 h-5 rounded flex items-center justify-center text-xs font-medium transition-all duration-200"
                            style={{
                              backgroundColor: isCompleted ? (
                                heatIntensity === 'high' ? 'rgba(16, 185, 129, 0.8)' :
                                heatIntensity === 'medium' ? 'rgba(34, 211, 238, 0.8)' :
                                heatIntensity === 'low' ? 'rgba(156, 163, 175, 0.8)' :
                                'rgba(16, 185, 129, 0.6)'
                              ) : (
                                heatIntensity === 'high' ? 'rgba(239, 68, 68, 0.2)' :
                                heatIntensity === 'medium' ? 'rgba(251, 191, 36, 0.15)' :
                                heatIntensity === 'low' ? 'rgba(107, 114, 128, 0.1)' :
                                'rgba(55, 65, 81, 0.5)'
                              ),
                              color: isCompleted ? 'white' : (
                                heatIntensity === 'high' ? 'rgba(239, 68, 68, 0.8)' :
                                heatIntensity === 'medium' ? 'rgba(251, 191, 36, 0.8)' :
                                heatIntensity === 'low' ? 'rgba(107, 114, 128, 0.8)' :
                                'rgb(156, 163, 175)'
                              ),
                              border: isCompleted ? 'none' : `1px solid ${
                                heatIntensity === 'high' ? 'rgba(239, 68, 68, 0.3)' :
                                heatIntensity === 'medium' ? 'rgba(251, 191, 36, 0.3)' :
                                heatIntensity === 'low' ? 'rgba(107, 114, 128, 0.3)' :
                                'rgb(75, 85, 99)'
                              }`,
                            }}
                          >
                            {isCompleted ? '✓' : '□'}
                          </div>
                        )}
                      </div>
                    </td>
                  );
                })}
              </motion.tr>
            );
            })}
          </tbody>
        </table>
      </div>

      {/* Progress Bar - Only show for current week */}
      {timeframeView === 'week' && weekOffset === 0 && (
        <div className="mt-4 pt-3" style={{ borderTop: '1px solid rgb(55 65 81)' }}>
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium" style={{ color: 'rgb(107 114 128)' }}>
              Today's Progress
            </span>
            <div
              className="flex-1 h-1.5 rounded-full overflow-hidden"
              style={{ backgroundColor: 'rgb(31 41 55)' }}
            >
              <motion.div
                className="h-full rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${completionPct}%` }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                style={{
                  background:
                    completionPct === 100
                      ? 'linear-gradient(90deg, rgb(16 185 129), rgb(52 211 153))'
                      : 'linear-gradient(90deg, rgb(34 211 238), rgb(59 130 246))',
                  boxShadow:
                    completionPct === 100
                      ? '0 0 10px rgba(16, 185, 129, 0.5)'
                      : '0 0 10px rgba(34, 211, 238, 0.4)',
                }}
              />
            </div>
            <span
              className="text-xs font-bold tabular-nums"
              style={{
                color: completionPct === 100 ? 'rgb(52 211 153)' : 'rgb(34 211 238)',
              }}
            >
              {completionPct}%
            </span>
          </div>
        </div>
      )}

      {/* Intelligence Panel - Only show for current week */}
      {timeframeView === 'week' && weekOffset === 0 && weakestHabit && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="mt-4 pt-3"
          style={{ borderTop: '1px solid rgb(55 65 81)' }}
        >
          <div className="flex items-start justify-between gap-4">
            {/* Weakest Habit */}
            <div className="flex items-start gap-2.5 flex-1">
              <div
                className="w-1.5 h-1.5 rounded-full mt-1.5"
                style={{
                  backgroundColor: 'rgb(239 68 68)',
                  boxShadow: '0 0 6px rgba(239, 68, 68, 0.5)',
                }}
              />
              <div>
                <div className="text-xs font-medium mb-1" style={{ color: 'rgb(107 114 128)' }}>
                  Needs Attention
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm">{weakestHabit.habit.icon}</span>
                  <span
                    className="text-sm font-semibold"
                    style={{ color: 'rgb(239 68 68)' }}
                  >
                    {weakestHabit.habit.name}
                  </span>
                  <span
                    className="text-xs px-1.5 py-0.5 rounded"
                    style={{
                      color: 'rgb(156 163 175)',
                      backgroundColor: 'rgba(55, 65, 81, 0.5)',
                    }}
                  >
                    {Math.round(weakestHabit.weeklyCompletionRate * 100)}% this week
                  </span>
                  {weakestHabit.missedYesterday && (
                    <span
                      className="text-xs px-1.5 py-0.5 rounded"
                      style={{
                        color: 'rgb(251 191 36)',
                        backgroundColor: 'rgba(251, 191, 36, 0.1)',
                        border: '1px solid rgba(251, 191, 36, 0.2)',
                      }}
                    >
                      Missed Yesterday
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Risk Summary */}
            {riskAlerts.length > 0 && (
              <div
                className="px-3 py-2 rounded-lg text-xs"
                style={{
                  backgroundColor: 'rgba(239, 68, 68, 0.08)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                }}
              >
                <div className="font-bold mb-0.5" style={{ color: 'rgb(239 68 68)' }}>
                  ⚠️ {riskAlerts.length} Streak{riskAlerts.length > 1 ? 's' : ''} at Risk
                </div>
                <div style={{ color: 'rgb(156 163 175)' }}>
                  2+ consecutive misses detected
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default HabitGrid;
