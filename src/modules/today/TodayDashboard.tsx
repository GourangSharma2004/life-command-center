import React, { useState, useEffect } from 'react';
import ExecutionLayout from '../../components/ExecutionLayout';
import { ReminderAlertModal } from '../../components/ReminderAlertModal';
import { useHabitStore } from '../../store/useHabitStore';
import { useReminderStore } from '../../store/useReminderStore';
import { useScheduleStore, getTodayKey } from '../../store/useScheduleStore';
import { useProfileStore } from '../../store/useProfileStore';

const Greeting = () => {
  const hour = new Date().getHours();
  let greeting = 'Good evening';
  if (hour < 12) greeting = 'Good morning';
  else if (hour < 17) greeting = 'Good afternoon';
  
  return (
    <span style={{ 
      fontSize: '14px', 
      fontWeight: 500, 
      color: 'rgba(255, 255, 255, 0.68)',
      fontStyle: 'italic' 
    }}>
      {greeting}
    </span>
  );
};

export const TodayDashboard: React.FC = () => {
  const [now, setNow] = useState(new Date());
  const { habits, habitLogs } = useHabitStore();
  const { reminders } = useReminderStore();
  const { scheduleEnabled, customModeActive, getBlockForDay } = useScheduleStore();
  const { name: profileName } = useProfileStore();
  const todayBlock = scheduleEnabled ? getBlockForDay(getTodayKey()) : undefined;

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const activeHabits = habits.filter(h => h.active);
  const doneTodayCount = activeHabits.filter(h => 
    habitLogs.some(l => l.habitId === h.id && l.date === now.toISOString().split('T')[0] && l.status === 'done')
  ).length;
  const completionPct = activeHabits.length ? Math.round((doneTodayCount / activeHabits.length) * 100) : 0;

  const pendingReminders = reminders.filter(r => !r.completedAt && new Date(r.scheduledAt) <= now).length;
  const dueNow = reminders.filter(r => !r.completedAt && new Date(r.scheduledAt) <= now && new Date(r.scheduledAt) > new Date(Date.now() - 15 * 60 * 1000)).length;

  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const dayStr  = now.toLocaleDateString('en-US', { weekday: 'long' });
  const dateStr = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <>
      {/* ── COCKPIT HEADER ── */}
      <div
        className="px-8 pt-5 pb-4 flex items-end justify-between"
        style={{
          background: 'linear-gradient(180deg, rgba(10,18,36,0.6) 0%, transparent 100%)',
          borderBottom: '1px solid rgba(255,255,255,0.055)',
        }}
      >
        {/* Left — clock + date + greeting */}
        <div>
          {/* Name */}
          <div className="flex items-center gap-2 mb-1">
            <span style={{
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: 'rgba(34,211,238,0.8)',
            }}>
              {profileName || 'Commander'}
            </span>
          </div>
          <div className="flex items-baseline gap-3 mb-1.5">
            <span
              style={{
                fontSize: '34px',
                fontWeight: 800,
                fontVariantNumeric: 'tabular-nums',
                color: 'rgba(255, 255, 255, 0.96)',
                letterSpacing: '-0.03em',
                lineHeight: 1,
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              {timeStr}
            </span>
            <span
              style={{
                fontSize: '14px',
                fontWeight: 500,
                color: 'rgba(255, 255, 255, 0.68)',
                letterSpacing: '0.02em',
                paddingBottom: '2px',
              }}
            >
              {dayStr}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span style={{ 
              fontSize: '12px', 
              color: 'rgba(255, 255, 255, 0.45)', 
              letterSpacing: '0.03em' 
            }}>
              {dateStr}
            </span>
            <span style={{ 
              color: 'rgba(255,255,255,0.1)', 
              fontSize: '12px' 
            }}>·</span>
            <Greeting />
          </div>
        </div>

        {/* Right — stat blocks */}
        <div className="flex flex-col items-end gap-3">

          {/* Bottom row: badges + stats */}
          <div className="flex items-stretch gap-6">
          {/* Schedule badge */}
          {scheduleEnabled && todayBlock && !customModeActive && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
              padding: '5px 10px', borderRadius: '99px',
              background: todayBlock.color.replace('0.8)', '0.1)'),
              border: `1px solid ${todayBlock.color.replace('0.8)', '0.3)')}`,
            }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: todayBlock.color.replace('0.8)', '1)'), boxShadow: `0 0 6px ${todayBlock.color.replace('0.8)', '1)')}` }} />
              <span style={{ fontSize: '11px', fontWeight: 600, color: todayBlock.color.replace('0.8)', '1)') }}>
                {todayBlock.name}
              </span>
            </div>
          )}
          {scheduleEnabled && customModeActive && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6, alignSelf: 'flex-start',
              padding: '5px 10px', borderRadius: '99px',
              background: 'rgba(167,139,250,0.1)', border: '1px solid rgba(167,139,250,0.3)',
            }}>
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'rgb(167,139,250)' }}>Custom Mode</span>
            </div>
          )}
          {/* Habits done */}
          <div className="text-right">
            <div className="flex items-baseline gap-1.5 justify-end mb-1">
              <span style={{
                fontSize: '24px', fontWeight: 800, lineHeight: 1,
                fontVariantNumeric: 'tabular-nums',
                letterSpacing: '-0.02em',
                color: completionPct === 100 ? 'rgb(74,222,128)' : 'rgba(255, 255, 255, 0.96)',
              }}>
                {doneTodayCount}
              </span>
              <span style={{ 
                fontSize: '12px', 
                fontWeight: 500, 
                paddingBottom: '1px',
                color: 'rgba(255, 255, 255, 0.45)' 
              }}>
                /{activeHabits.length}
              </span>
            </div>
            <p className="stat-label">Habits</p>
          </div>

          <div className="vdivider" />

          {/* Reminders */}
          <div className="text-right">
            <div className="flex items-baseline gap-1.5 justify-end mb-1">
              <span style={{
                fontSize: '24px', fontWeight: 800, lineHeight: 1,
                fontVariantNumeric: 'tabular-nums',
                letterSpacing: '-0.02em',
                color: dueNow > 0 ? 'rgb(251,191,36)' : 'rgba(255, 255, 255, 0.96)',
              }}>
                {pendingReminders}
              </span>
              {dueNow > 0 && (
                <span style={{ 
                  fontSize: '11px', 
                  fontWeight: 600, 
                  color: 'rgb(251,191,36)', 
                  paddingBottom: '1px' 
                }}>
                  {dueNow} due
                </span>
              )}
            </div>
            <p className="stat-label">Reminders</p>
          </div>

          <div className="vdivider" />

          {/* Today % */}
          <div className="text-right">
            <div className="flex items-baseline justify-end mb-1">
              <span style={{
                fontSize: '24px', fontWeight: 800, lineHeight: 1,
                fontVariantNumeric: 'tabular-nums',
                letterSpacing: '-0.02em',
                color: completionPct === 100 ? 'rgb(74,222,128)' : 
                       completionPct >= 50 ? 'rgb(34,211,238)' : 
                       'rgba(255, 255, 255, 0.96)',
              }}>
                {completionPct}
                <span style={{ fontSize: '14px', fontWeight: 600, marginLeft: '1px' }}>%</span>
              </span>
            </div>
            <p className="stat-label">Today</p>
          </div>
          </div>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div className="px-6 pt-6 pb-8">
        <ExecutionLayout />
      </div>

      <ReminderAlertModal />
    </>
  );
};

export default TodayDashboard;
