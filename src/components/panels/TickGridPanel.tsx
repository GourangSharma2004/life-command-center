import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHabitStore } from '../../store/useHabitStore';
import { Habit } from '../../store/useHabitStore';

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

const CrossIcon = () => (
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
      d="M6 6l12 12M6 18L18 6"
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
  const { getHabitStatus } = useHabitStore();
  const [showMenu, setShowMenu] = useState(false);
  const status = getHabitStatus(habitId, date);
  const menuRef = useRef<HTMLDivElement>(null);

  const getStatusStyle = () => {
    if (status === 'done') {
      return {
        backgroundColor: 'rgba(74, 222, 128, 0.12)',
        border: '1px solid rgba(74, 222, 128, 0.45)',
        boxShadow: '0 0 10px rgba(74, 222, 128, 0.18), inset 0 0 6px rgba(74, 222, 128, 0.08)',
        color: 'rgb(74, 222, 128)',
      };
    }
    if (status === 'missed') {
      return {
        backgroundColor: 'rgba(248, 113, 113, 0.1)',
        border: '1px solid rgba(248, 113, 113, 0.35)',
        boxShadow: 'none',
        color: 'rgb(248, 113, 113)',
      };
    }
    return {
      backgroundColor: 'rgba(255,255,255,0.03)',
      border: isToday ? '1px solid rgba(34,211,238,0.2)' : '1px solid rgba(255,255,255,0.07)',
      boxShadow: isToday ? '0 0 8px rgba(34,211,238,0.08)' : 'none',
      color: 'rgba(100,116,139,0.4)',
    };
  };

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showMenu]);

  const handleStatusChange = (newStatus: 'done' | 'missed' | 'none') => {
    if (newStatus === 'none') {
      // Remove the log entry
      const { habitLogs } = useHabitStore.getState();
      const filteredLogs = habitLogs.filter(
        (log) => !(log.habitId === habitId && log.date === date)
      );
      useHabitStore.setState({ habitLogs: filteredLogs });
    } else {
      // Update or create log entry
      const { habitLogs } = useHabitStore.getState();
      const existingIndex = habitLogs.findIndex(
        (log) => log.habitId === habitId && log.date === date
      );
      const updated = [...habitLogs];
      if (existingIndex >= 0) {
        updated[existingIndex] = { habitId, date, status: newStatus };
      } else {
        updated.push({ habitId, date, status: newStatus });
      }
      useHabitStore.setState({ habitLogs: updated });
    }
    setShowMenu(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <motion.button
        onClick={() => setShowMenu(!showMenu)}
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.9 }}
        className="relative flex items-center justify-center w-8 h-8 rounded-md cursor-pointer transition-all duration-200 outline-none border-0"
        style={getStatusStyle()}
      >
        <AnimatePresence mode="wait">
          {status === 'done' && (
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
          {status === 'missed' && (
            <motion.div
              key="cross"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 25 }}
            >
              <CrossIcon />
            </motion.div>
          )}
        </AnimatePresence>

        {status === 'done' && (
          <motion.div
            className="absolute inset-0 rounded-md"
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            style={{
              backgroundColor: 'rgba(16, 185, 129, 0.3)',
            }}
          />
        )}
      </motion.button>

      {/* Dropdown menu */}
      <AnimatePresence>
        {showMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 flex flex-row rounded-lg overflow-hidden shadow-lg"
            style={{
              top: '100%',
              left: 0,
              marginTop: 4,
              background: 'linear-gradient(160deg, rgba(12,20,40,0.98), rgba(8,14,30,0.99))',
              border: '1px solid rgba(255,255,255,0.09)',
              boxShadow: '0 12px 40px rgba(0,0,0,0.6)',
              minWidth: 200,
            }}
          >
            <button
              onClick={() => handleStatusChange('done')}
              className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 transition-colors"
              style={{ color: 'rgb(52, 211, 153)', fontSize: '13px' }}
            >
              <CheckIcon />
              <span>Done</span>
            </button>
            <button
              onClick={() => handleStatusChange('missed')}
              className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 transition-colors"
              style={{ color: 'rgb(248, 113, 113)', fontSize: '13px' }}
            >
              <CrossIcon />
              <span>Not Done</span>
            </button>
            {status !== 'none' && (
              <div style={{ borderLeft: '1px solid rgba(55, 65, 81, 0.3)' }}>
                <button
                  onClick={() => handleStatusChange('none')}
                  className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 transition-colors"
                  style={{ color: 'rgb(107, 114, 128)', fontSize: '13px' }}
                >
                  <span className="w-4 h-4 border border-current rounded flex items-center justify-center text-[10px]">□</span>
                  <span>Clear</span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Compact cell for month/custom views with dropdown menu
const CompactHabitCell: React.FC<{
  habitId: string;
  date: string;
  isCompleted: boolean;
  isMissed: boolean;
  heatIntensity: string | null;
}> = ({ habitId, date, isCompleted, isMissed, heatIntensity }) => {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const getCellStyle = () => {
    if (isCompleted) {
      return {
        backgroundColor: (
          heatIntensity === 'high' ? 'rgba(16, 185, 129, 0.8)' :
          heatIntensity === 'medium' ? 'rgba(34, 211, 238, 0.8)' :
          heatIntensity === 'low' ? 'rgba(156, 163, 175, 0.8)' :
          'rgba(16, 185, 129, 0.6)'
        ),
        color: 'white',
        border: 'none',
      };
    }
    if (isMissed) {
      return {
        backgroundColor: (
          heatIntensity === 'high' ? 'rgba(239, 68, 68, 0.6)' :
          heatIntensity === 'medium' ? 'rgba(239, 68, 68, 0.5)' :
          heatIntensity === 'low' ? 'rgba(239, 68, 68, 0.4)' :
          'rgba(239, 68, 68, 0.4)'
        ),
        color: 'white',
        border: `1px solid rgba(239, 68, 68, 0.5)`,
      };
    }
    return {
      backgroundColor: (
        heatIntensity === 'high' ? 'rgba(239, 68, 68, 0.2)' :
        heatIntensity === 'medium' ? 'rgba(251, 191, 36, 0.15)' :
        heatIntensity === 'low' ? 'rgba(107, 114, 128, 0.1)' :
        'rgba(55, 65, 81, 0.5)'
      ),
      color: (
        heatIntensity === 'high' ? 'rgba(239, 68, 68, 0.8)' :
        heatIntensity === 'medium' ? 'rgba(251, 191, 36, 0.8)' :
        heatIntensity === 'low' ? 'rgba(107, 114, 128, 0.8)' :
        'rgb(156 163 175)'
      ),
      border: `1px solid ${
        heatIntensity === 'high' ? 'rgba(239, 68, 68, 0.3)' :
        heatIntensity === 'medium' ? 'rgba(251, 191, 36, 0.3)' :
        heatIntensity === 'low' ? 'rgba(107, 114, 128, 0.3)' :
        'rgb(75 85 99)'
      }`,
    };
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowMenu(false);
      }
    };
    if (showMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showMenu]);

  const handleStatusChange = (newStatus: 'done' | 'missed' | 'none') => {
    const { habitLogs } = useHabitStore.getState();
    if (newStatus === 'none') {
      const filteredLogs = habitLogs.filter(
        (log) => !(log.habitId === habitId && log.date === date)
      );
      useHabitStore.setState({ habitLogs: filteredLogs });
    } else {
      const existingIndex = habitLogs.findIndex(
        (log) => log.habitId === habitId && log.date === date
      );
      const updated = [...habitLogs];
      if (existingIndex >= 0) {
        updated[existingIndex] = { habitId, date, status: newStatus };
      } else {
        updated.push({ habitId, date, status: newStatus });
      }
      useHabitStore.setState({ habitLogs: updated });
    }
    setShowMenu(false);
  };

  return (
    <div className="relative" ref={menuRef}>
      <div
        className="w-4 h-4 rounded flex items-center justify-center text-[10px] font-medium transition-all duration-200 cursor-pointer"
        onClick={() => setShowMenu(!showMenu)}
        style={getCellStyle()}
      >
        {isCompleted ? '✓' : isMissed ? '✖' : '□'}
      </div>

      <AnimatePresence>
        {showMenu && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute z-50 flex flex-row rounded-lg overflow-hidden shadow-lg"
            style={{
              top: '100%',
              left: 0,
              marginTop: 2,
              backgroundColor: 'rgb(13, 17, 27)',
              border: '1px solid rgba(55, 65, 81, 0.6)',
              minWidth: 160,
            }}
          >
            <button
              onClick={() => handleStatusChange('done')}
              className="flex items-center gap-1 px-2 py-1 text-xs hover:bg-white/5 transition-colors"
              style={{ color: 'rgb(52, 211, 153)' }}
            >
              <span>✓</span>
              <span>Done</span>
            </button>
            <button
              onClick={() => handleStatusChange('missed')}
              className="flex items-center gap-1 px-2 py-1 text-xs hover:bg-white/5 transition-colors"
              style={{ color: 'rgb(248, 113, 113)' }}
            >
              <span>✖</span>
              <span>Not Done</span>
            </button>
            {(isCompleted || isMissed) && (
              <div style={{ borderLeft: '1px solid rgba(55, 65, 81, 0.3)' }}>
                <button
                  onClick={() => handleStatusChange('none')}
                  className="flex items-center gap-1 px-2 py-1 text-xs hover:bg-white/5 transition-colors"
                  style={{ color: 'rgb(107, 114, 128)' }}
                >
                  <span>□</span>
                  <span>Clear</span>
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

interface TickGridPanelProps {
  habits: Habit[];
  timeframeData: any;
  timeframeView: string;
  timeframeMetrics: any;
  activeTimeBlockHabitIds?: Set<string> | null;
}

export const TickGridPanel: React.FC<TickGridPanelProps> = ({
  habits,
  timeframeData,
  timeframeView,
  timeframeMetrics,
  activeTimeBlockHabitIds,
}) => {
  const { habitLogs } = useHabitStore();

  // Only show active habits in the grid
  const activeHabits = habits.filter(h => h.active);

  return (
    <div className="flex flex-col h-full">
      {/* Column label + inline stats */}
      <div
        className="flex items-center justify-between pb-3 mb-0"
        style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
      >
        <span style={{ fontSize: '12px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(255, 255, 255, 0.45)' }}>
          {timeframeView === 'week' ? 'Weekly Grid' : timeframeView === 'month' ? 'Monthly Grid' : 'Custom Grid'}
        </span>
        <div className="flex items-center gap-2">
          <span style={{ fontSize: '12px', fontWeight: 700, color: 'rgb(34,211,238)', fontVariantNumeric: 'tabular-nums' }}>
            {timeframeMetrics.completionPercentage}%
          </span>
          <span style={{ color: 'rgba(255,255,255,0.1)' }}>·</span>
          <span style={{ fontSize: '12px', fontWeight: 700, color: 'rgb(74,222,128)', fontVariantNumeric: 'tabular-nums' }}>
            {timeframeMetrics.longestStreak}d streak
          </span>
        </div>
      </div>

      {/* Grid */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full" style={{ borderCollapse: 'separate', borderSpacing: '0' }}>
          <thead>
            <tr>
              <th
                className="text-left pb-2 pr-2"
                style={{ color: 'rgba(255, 255, 255, 0.45)', width: '90px', fontSize: '10px', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}
              >
                Habit
              </th>
              {timeframeData.dates.map((day: any) => (
                <th key={day.date} className="py-2 px-0.5 text-center relative" style={{ width: timeframeView === 'week' ? '40px' : '28px' }}>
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
                      style={{
                        fontSize: '12px', fontWeight: day.isToday ? 700 : 500,
                        color: day.isToday ? 'rgb(34,211,238)' : 'rgba(255, 255, 255, 0.68)',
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
            {activeHabits.map((habit, idx) => {
              const isActiveNow = !!activeTimeBlockHabitIds?.has(habit.id);
              return (
              <motion.tr
                key={habit.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05, duration: 0.3 }}
                className="group"
                style={{
                  height: '32px',
                  background: isActiveNow ? 'rgba(34,211,238,0.04)' : 'transparent',
                  borderRadius: '6px',
                }}
              >
                <td className="py-0.5 pr-2" style={{ borderRadius: '6px 0 0 6px', position: 'relative' }}>
                  {isActiveNow && (
                    <motion.div
                      layoutId={`active-bar-${habit.id}`}
                      style={{
                        position: 'absolute', left: 0, top: '20%', bottom: '20%',
                        width: 3, borderRadius: '2px',
                        background: 'rgb(34,211,238)',
                        boxShadow: '0 0 8px rgba(34,211,238,0.7)',
                      }}
                    />
                  )}
                  <div className="flex items-center gap-2" style={{ paddingLeft: isActiveNow ? 6 : 0 }}>
                    {habit.isPriority && (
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
                    <span className="text-sm">{habit.icon}</span>
                    <span
                      style={{
                        fontSize: '13px', fontWeight: isActiveNow ? 700 : 500,
                        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        color: isActiveNow
                          ? 'rgb(34,211,238)'
                          : habit.isPriority ? 'rgb(251,191,36)' : 'rgba(255, 255, 255, 0.92)',
                        textShadow: isActiveNow ? '0 0 12px rgba(34,211,238,0.5)' : 'none',
                        transition: 'color 0.3s, font-weight 0.2s',
                      }}
                    >
                      {habit.name}
                    </span>
                    {isActiveNow && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        style={{
                          fontSize: '8px', fontWeight: 700, letterSpacing: '0.06em',
                          padding: '1px 5px', borderRadius: '99px', flexShrink: 0,
                          background: 'rgba(34,211,238,0.12)',
                          border: '1px solid rgba(34,211,238,0.3)',
                          color: 'rgb(34,211,238)',
                        }}
                      >
                        NOW
                      </motion.span>
                    )}
                  </div>
                </td>
                {timeframeData.dates.map((day: any) => {
                  const log = habitLogs.find(
                    (l) => l.habitId === habit.id && l.date === day.date
                  );
                  const isCompleted = log?.status === 'done';
                  const isMissed = log?.status === 'missed';
                  
                  // Calculate heat intensity for month/custom views
                  const getHeatIntensity = () => {
                    if (timeframeView === 'week') return null;
                    
                    const recentDays = 7;
                    const dayIndex = timeframeData.dates.findIndex((d: any) => d.date === day.date);
                    const startIdx = Math.max(0, dayIndex - Math.floor(recentDays / 2));
                    const endIdx = Math.min(timeframeData.dates.length, dayIndex + Math.ceil(recentDays / 2));
                    
                    const recentCompletionCount = timeframeData.dates
                      .slice(startIdx, endIdx)
                      .filter((d: any) => habitLogs.some(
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
                    <td key={day.date} className="py-0.5 px-0.5 text-center">
                      <div
                        className="flex items-center justify-center rounded-md transition-all duration-200"
                        style={{
                          backgroundColor: day.isToday ? 'rgba(34, 211, 238, 0.04)' : 'transparent',
                          padding: timeframeView === 'week' ? '1px' : '0.5px',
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
                          <CompactHabitCell
                            habitId={habit.id}
                            date={day.date}
                            isCompleted={isCompleted}
                            isMissed={isMissed}
                            heatIntensity={heatIntensity}
                          />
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
    </div>
  );
};
