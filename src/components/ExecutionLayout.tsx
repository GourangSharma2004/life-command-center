import { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useHabitStore } from '../store/useHabitStore';
import { useScheduleStore, getTodayKey, getActiveTimeBlock } from '../store/useScheduleStore';
import {
  calculatePerformanceScore,
  calculateMomentum,
} from '../utils/habitIntelligence';
import {
  TimeframeView,
  getWeekTimeframe,
  getMonthTimeframe,
  getCustomRangeTimeframe,
  calculateTimeframeMetrics,
} from '../utils/timeframeUtils';
import { TickGridPanel } from './panels/TickGridPanel';
import { GrowthInsightsPanel } from './panels/GrowthInsightsPanel';
import { HabitManagerModal } from './HabitManagerModal';
import { ReminderModal } from './ReminderModal';
import { ReminderPanel } from './ReminderPanel';

const ExecutionLayout = () => {
  const { habits, habitLogs } = useHabitStore();
  const { scheduleEnabled, customModeActive, getBlockForDay } = useScheduleStore();
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 30000);
    return () => clearInterval(id);
  }, []);
  const [timeframeView, setTimeframeView] = useState<TimeframeView>('week');
  const [weekOffset, setWeekOffset] = useState(0);
  const [monthOffset, setMonthOffset] = useState(0);
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [searchDate, setSearchDate] = useState('');
  const [showHabitManager, setShowHabitManager] = useState(false);
  const [showReminderModal, setShowReminderModal] = useState(false);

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
        return getWeekTimeframe(0);
      default:
        return getWeekTimeframe(0);
    }
  }, [timeframeView, weekOffset, monthOffset, customStartDate, customEndDate]);

  const timeframeMetrics = useMemo(() => {
    return calculateTimeframeMetrics(timeframeData.dates, habits, habitLogs);
  }, [timeframeData.dates, habits, habitLogs]);

  const performanceScore = useMemo(
    () => calculatePerformanceScore(habits, habitLogs),
    [habits, habitLogs]
  );

  const momentum = useMemo(
    () => calculateMomentum(habits, habitLogs),
    [habits, habitLogs]
  );

  const todayStr = new Date().toISOString().split('T')[0];
  const activeHabits = habits.filter(h => h.active);
  const todayBlock = useMemo(() => {
    if (!scheduleEnabled || customModeActive) return null;
    return getBlockForDay(getTodayKey()) ?? null;
  }, [scheduleEnabled, customModeActive, getBlockForDay]);
  // IDs of habits that belong to the CURRENT time block right now (for highlighting only)
  const activeTimeBlockHabitIds = useMemo(() => {
    if (!todayBlock || todayBlock.timeBlocks.length === 0) return null;
    const currentTb = getActiveTimeBlock(todayBlock.timeBlocks);
    return currentTb ? new Set(currentTb.linkedHabits) : null;
  }, [todayBlock]);
  const todayCompleted = activeHabits.filter((h) =>
    habitLogs.some((l) => l.habitId === h.id && l.date === todayStr && l.status === 'done')
  ).length;
  const completionPct = activeHabits.length > 0 ? Math.round((todayCompleted / activeHabits.length) * 100) : 0;

  // Navigation handlers
  const handleNavigation = (direction: 'prev' | 'next') => {
    if (timeframeView === 'week') {
      setWeekOffset(prev => direction === 'prev' ? prev - 1 : prev + 1);
    } else if (timeframeView === 'month') {
      setMonthOffset(prev => direction === 'prev' ? prev - 1 : prev + 1);
    }
  };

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
        const start = new Date(searchDate + 'T00:00:00');
        const end = new Date(start);
        end.setDate(start.getDate() + 6);
        setCustomEndDate(end.toISOString().split('T')[0]);
      }
    }
    setSearchDate('');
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

  const isOffCurrent =
    (timeframeView === 'week' && weekOffset !== 0) ||
    (timeframeView === 'month' && monthOffset !== 0) ||
    timeframeView === 'custom';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="section-panel rounded-2xl overflow-hidden"
      style={{
        boxShadow: '0 4px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04)',
      }}
    >
      {/* ── Controls Bar ── */}
      <div
        className="px-5 py-3.5 flex items-center gap-3 flex-wrap"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
      >
        {/* Title + live dot */}
        <div className="flex items-center gap-2.5 mr-1">
          <motion.div
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: performanceScore.color, boxShadow: `0 0 8px ${performanceScore.color}` }}
            animate={{ opacity: [1, 0.35, 1] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          />
          <span style={{ fontSize: '13px', fontWeight: 650, color: 'rgba(255, 255, 255, 0.96)', letterSpacing: '-0.01em' }}>
            Daily Execution
          </span>
          <motion.button
            onClick={() => setShowHabitManager(true)}
            whileTap={{ scale: 0.96 }}
            className="ghost-btn ml-3"
          >
            Edit Habits
          </motion.button>
          <motion.button
            onClick={() => setShowReminderModal(true)}
            whileTap={{ scale: 0.96 }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '5px',
              padding: '5px 11px', borderRadius: '8px', fontSize: '11px', fontWeight: 600,
              background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.25)',
              color: 'rgb(34,211,238)', cursor: 'pointer',
            }}
          >
            + Reminder
          </motion.button>
          {isOffCurrent && (
            <span style={{
              fontSize: '10px', padding: '3px 8px', borderRadius: '99px', fontWeight: 700,
              background: 'rgba(34,211,238,0.07)', border: '1px solid rgba(34,211,238,0.18)',
              color: 'rgba(34,211,238,0.8)', letterSpacing: '0.04em',
            }}>
              {timeframeView === 'week' && (weekOffset > 0 ? `+${weekOffset}w` : `${weekOffset}w`)}
              {timeframeView === 'month' && (monthOffset > 0 ? `+${monthOffset}mo` : `${monthOffset}mo`)}
              {timeframeView === 'custom' && 'Custom'}
            </span>
          )}
        </div>

        {/* Divider */}
        <div style={{ width: '1px', height: '16px', background: 'rgba(255,255,255,0.07)' }} />

        {/* View toggle pills */}
        <div className="flex items-center gap-1">
          {(['week', 'month', 'custom'] as TimeframeView[]).map((view) => (
            <motion.button
              key={view}
              onClick={() => setTimeframeView(view)}
              whileTap={{ scale: 0.96 }}
              style={{
                padding: '5px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: 600,
                background: timeframeView === view ? 'rgba(34,211,238,0.12)' : 'transparent',
                border: timeframeView === view ? '1px solid rgba(34,211,238,0.28)' : '1px solid transparent',
                color: timeframeView === view ? 'rgb(34,211,238)' : 'rgba(255,255,255,0.68)',
                cursor: 'pointer', letterSpacing: '0.02em',
              }}
            >
              {view === 'week' ? 'Week' : view === 'month' ? 'Month' : 'Custom'}
            </motion.button>
          ))}
        </div>

        {/* Nav arrows */}
        {timeframeView !== 'custom' && (
          <div className="flex items-center gap-1">
            <motion.button
              onClick={() => handleNavigation('prev')}
              whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
              style={{
                width: '26px', height: '26px', borderRadius: '7px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
                color: 'rgba(255,255,255,0.68)', fontSize: '14px', cursor: 'pointer',
              }}
            >
              ‹
            </motion.button>
            <span style={{ fontSize: '12px', color: 'rgba(255,255,255,0.92)', minWidth: '84px', textAlign: 'center', fontWeight: 600 }}>
              {timeframeData.title}
            </span>
            <motion.button
              onClick={() => handleNavigation('next')}
              whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.92 }}
              style={{
                width: '26px', height: '26px', borderRadius: '7px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
                color: 'rgba(255,255,255,0.68)', fontSize: '14px', cursor: 'pointer',
              }}
            >
              ›
            </motion.button>
            {isOffCurrent && (
              <motion.button
                onClick={() => timeframeView === 'week' ? setWeekOffset(0) : setMonthOffset(0)}
                whileTap={{ scale: 0.96 }}
                style={{
                  marginLeft: '4px', padding: '4px 10px', borderRadius: '7px', fontSize: '10px', fontWeight: 700,
                  background: 'rgba(34,211,238,0.07)', border: '1px solid rgba(34,211,238,0.18)',
                  color: 'rgba(34,211,238,0.75)', cursor: 'pointer', letterSpacing: '0.04em',
                }}
              >
                Now
              </motion.button>
            )}
          </div>
        )}

        {/* Custom range inputs */}
        {timeframeView === 'custom' && (
          <div className="flex items-center gap-2">
            <input type="date" value={customStartDate} onChange={(e) => setCustomStartDate(e.target.value)}
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgb(203,213,225)', padding: '5px 10px', borderRadius: '8px', fontSize: '11px', colorScheme: 'dark' }}
            />
            <span style={{ color: 'rgba(100,116,139,0.4)', fontSize: '12px' }}>–</span>
            <input type="date" value={customEndDate} onChange={(e) => setCustomEndDate(e.target.value)}
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: 'rgb(203,213,225)', padding: '5px 10px', borderRadius: '8px', fontSize: '11px', colorScheme: 'dark' }}
            />
            <motion.button onClick={handleCustomRangeSubmit} whileTap={{ scale: 0.96 }}
              style={{ padding: '5px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: 600, background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.25)', color: 'rgb(34,211,238)', cursor: 'pointer' }}
            >
              Apply
            </motion.button>
          </div>
        )}

        {/* Right side controls */}
        <div className="flex items-center gap-3 ml-auto">
          {/* Date search */}
          {timeframeView !== 'custom' && (
            <div className="flex items-center gap-1.5">
              <input
                type="text" value={searchDate}
                onChange={(e) => setSearchDate(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleDateSearch()}
                placeholder="YYYY-MM-DD"
                style={{
                  background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
                  color: 'rgb(203,213,225)', padding: '5px 10px', borderRadius: '8px',
                  fontSize: '11px', fontFamily: "'JetBrains Mono', monospace", width: '112px', outline: 'none',
                }}
              />
              <motion.button onClick={handleDateSearch} whileTap={{ scale: 0.95 }}
                style={{ padding: '5px 10px', borderRadius: '8px', fontSize: '11px', background: 'rgba(34,211,238,0.07)', border: '1px solid rgba(34,211,238,0.18)', color: 'rgba(34,211,238,0.75)', cursor: 'pointer' }}
              >
                ↵
              </motion.button>
            </div>
          )}
        </div>

        {/* Reminder Panel */}
        <ReminderPanel />
      </div>

      {/* ── 2-Column Body ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-0">
        {/* LEFT: Tick Matrix */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.05 }}
          className="lg:col-span-8 p-5"
          style={{ borderRight: '1px solid rgba(255,255,255,0.045)' }}
        >
          <TickGridPanel
            habits={activeHabits}
            timeframeData={timeframeData}
            timeframeView={timeframeView}
            timeframeMetrics={timeframeMetrics}
            activeTimeBlockHabitIds={activeTimeBlockHabitIds}
          />
        </motion.div>

        {/* RIGHT: Live Insights */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-4 p-4"
        >
          <GrowthInsightsPanel
            habits={activeHabits}
            habitLogs={habitLogs}
            completionPct={completionPct}
            momentum={momentum}
            timeframeMetrics={timeframeMetrics}
          />
        </motion.div>
      </div>

      {/* Habit Manager Modal */}
      <HabitManagerModal isOpen={showHabitManager} onClose={() => setShowHabitManager(false)} />

      {/* Reminder Modal */}
      <ReminderModal isOpen={showReminderModal} onClose={() => setShowReminderModal(false)} />
    </motion.div>
  );
};

export default ExecutionLayout;
