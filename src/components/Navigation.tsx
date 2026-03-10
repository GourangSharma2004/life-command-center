import React, { useState, useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';
import { useScheduleStore, getTodayKey, getActiveTimeBlock } from '../store/useScheduleStore';

const Navigation: React.FC = () => {
  const [, setTick] = useState(0);
  const { activeTab, setActiveTab } = useAppStore();
  const { scheduleEnabled, customModeActive, getBlockForDay } = useScheduleStore();

  useEffect(() => {
    const id = setInterval(() => setTick(t => t + 1), 30000);
    return () => clearInterval(id);
  }, []);

  const todayBlock = scheduleEnabled && !customModeActive ? getBlockForDay(getTodayKey()) : undefined;
  const currentTimeBlock = todayBlock && todayBlock.timeBlocks.length > 0
    ? getActiveTimeBlock(todayBlock.timeBlocks)
    : undefined;

  const tabs = [
    { id: 'mission', label: 'Mission', icon: '🎯' },
    { id: 'schedule', label: 'Schedule', icon: '📅' },
    { id: 'today', label: 'Today', icon: '⚡' },
    { id: 'reminders', label: 'Reminders', icon: '⏰' },
    { id: 'docs', label: 'Mind Dump', icon: '📚' },
  ];

  return (
    <header
      className="flex items-center justify-between px-8"
      style={{
        background: 'linear-gradient(180deg, rgba(10,18,36,0.95), rgba(10,18,36,0.85))',
        borderBottom: '1px solid rgba(255,255,255,0.08)',
        boxShadow: '0 1px 0 rgba(255,255,255,0.04) inset',
        height: '58px',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 40,
      }}
    >
      {/* Left — Brand */}
      <div className="flex items-center gap-3">
        <div
          style={{
            width: '7px',
            height: '7px',
            borderRadius: '50%',
            backgroundColor: 'rgb(34,211,238)',
            boxShadow: '0 0 10px rgba(34,211,238,0.7), 0 0 20px rgba(34,211,238,0.3)',
          }}
        />
        <span
          style={{
            fontSize: '15px',
            fontWeight: 700,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'rgba(255, 255, 255, 0.92)',
          }}
        >
          Life Command Center
        </span>
      </div>

      {/* Center — Navigation Tabs */}
      <nav className="flex items-center gap-1">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className="relative flex items-center gap-2"
              style={{
                padding: '6px 16px',
                borderRadius: '9px',
                fontSize: '14px',
                fontWeight: isActive ? 700 : 600,
                background: isActive
                  ? 'linear-gradient(135deg, rgba(34,211,238,0.13), rgba(167,139,250,0.08))'
                  : 'transparent',
                border: isActive
                  ? '1px solid rgba(34,211,238,0.25)'
                  : '1px solid transparent',
                color: isActive ? 'rgba(255, 255, 255, 1)' : 'rgba(255, 255, 255, 0.68)',
                boxShadow: isActive ? '0 0 16px rgba(34,211,238,0.08)' : 'none',
                cursor: 'pointer',
                letterSpacing: '0.02em',
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.92)';
                  e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  e.currentTarget.style.color = 'rgba(255, 255, 255, 0.68)';
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              <span style={{ fontSize: '15px', lineHeight: 1 }}>{tab.icon}</span>
              <span>{tab.label}</span>
              {/* Active underline accent */}
              {isActive && (
                <span
                  style={{
                    position: 'absolute',
                    bottom: '-1px',
                    left: '30%',
                    right: '30%',
                    height: '2px',
                    background: 'linear-gradient(90deg, transparent, rgba(34,211,238,0.8), transparent)',
                    borderRadius: '2px',
                  }}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Right — Current schedule time block */}
      <div style={{ minWidth: 160, display: 'flex', justifyContent: 'flex-end' }}>
        {currentTimeBlock && todayBlock ? (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '6px 12px', borderRadius: '10px',
            background: todayBlock.color.replace('0.8)', '0.08)'),
            border: `1px solid ${todayBlock.color.replace('0.8)', '0.25)')}`,
          }}>
            <div style={{
              width: 6, height: 6, borderRadius: '50%', flexShrink: 0,
              background: todayBlock.color.replace('0.8)', '1)'),
              boxShadow: `0 0 7px ${todayBlock.color.replace('0.8)', '1)')}`,
              animation: 'pulse 2s infinite',
            }} />
            <div>
              <div style={{
                fontSize: '12px', fontWeight: 700, lineHeight: 1.2,
                color: todayBlock.color.replace('0.8)', '1)'),
              }}>
                {currentTimeBlock.title}
              </div>
              <div style={{
                fontSize: '10px', fontWeight: 500,
                color: 'rgba(255,255,255,0.35)',
                fontFamily: "'JetBrains Mono', monospace",
                fontVariantNumeric: 'tabular-nums',
              }}>
                {currentTimeBlock.startTime} – {currentTimeBlock.endTime}
              </div>
            </div>
          </div>
        ) : todayBlock ? (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 12px', borderRadius: '10px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.07)',
          }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: todayBlock.color.replace('0.8)', '0.5)') }} />
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'rgba(255,255,255,0.4)' }}>
              {todayBlock.name}
            </span>
          </div>
        ) : null}
      </div>
    </header>
  );
};

export default Navigation;
