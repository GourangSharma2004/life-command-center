import React from 'react';
import { motion } from 'framer-motion';
import { useReminderStore } from '../store/useReminderStore';

export const ReminderAlertModal: React.FC = () => {
  const { getNextAlert, markCompleted, snoozeReminder, removeFromAlertQueue } = useReminderStore();
  const alert = getNextAlert();

  if (!alert) return null;

  const handleMarkDone = () => {
    markCompleted(alert.id);
  };

  const handleSnooze = (minutes: number) => {
    const until = new Date(Date.now() + minutes * 60 * 1000);
    snoozeReminder(alert.id, until);
  };

  const handleDismiss = () => {
    // Just remove from queue but keep reminder as 'due'
    removeFromAlertQueue(alert.id);
  };

  const timeStr = new Date(alert.scheduledAt).toLocaleString('en-US', {
    weekday: 'short', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center pb-10"
      style={{ backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(2px)' }}
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="w-full mx-4"
        style={{
          maxWidth: '400px',
          background: 'linear-gradient(160deg, rgba(12,20,40,0.98), rgba(8,14,30,0.99))',
          borderRadius: '16px',
          border: '1px solid rgba(255,255,255,0.08)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.06)',
          overflow: 'hidden',
        }}
      >
        {/* Glow accent line */}
        <div style={{ height: '2px', background: 'linear-gradient(90deg, transparent, rgba(34,211,238,0.55), transparent)' }} />

        {/* Body */}
        <div className="px-6 pt-5 pb-6">

          {/* Label + time */}
          <div className="flex items-center justify-between mb-3">
            <span className="overline-accent">Reminder</span>
            <span style={{ fontSize: '11px', color: 'rgba(100,116,139,0.5)', fontWeight: 500 }}>{timeStr}</span>
          </div>

          {/* Title */}
          <p style={{ fontSize: '15px', fontWeight: 700, color: 'rgb(226,232,240)', lineHeight: 1.3, marginBottom: '6px', letterSpacing: '-0.01em' }}>
            {alert.title}
          </p>

          {/* Note */}
          {alert.note && (
            <p style={{ fontSize: '13px', lineHeight: 1.6, color: 'rgba(148,163,184,0.6)', marginBottom: '4px' }}>
              {alert.note}
            </p>
          )}

          {/* Divider */}
          <div style={{ height: '1px', background: 'rgba(255,255,255,0.06)', margin: '16px 0' }} />

          {/* Actions row */}
          <div className="flex items-center gap-2">
            {/* Mark Done */}
            <button
              onClick={handleMarkDone}
              className="flex items-center gap-1.5"
              style={{
                padding: '7px 14px', borderRadius: '8px', fontSize: '12px', fontWeight: 600,
                background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.22)',
                color: 'rgb(74,222,128)', cursor: 'pointer',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'rgba(74,222,128,0.18)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'rgba(74,222,128,0.1)')}
            >
              <svg width="11" height="11" viewBox="0 0 12 12" fill="none">
                <path d="M1.5 6L4.5 9L10.5 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Done
            </button>

            {/* Snooze options */}
            {[
              { label: '15m', mins: 15 },
              { label: '1h',  mins: 60 },
              { label: '3h',  mins: 180 },
            ].map(({ label, mins }) => (
              <button
                key={mins}
                onClick={() => handleSnooze(mins)}
                style={{
                  padding: '7px 11px', borderRadius: '8px', fontSize: '12px', fontWeight: 600,
                  background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                  color: 'rgba(148,163,184,0.65)', cursor: 'pointer',
                }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; e.currentTarget.style.color = 'rgb(203,213,225)'; }}
                onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = 'rgba(148,163,184,0.65)'; }}
              >
                {label}
              </button>
            ))}

            {/* Dismiss */}
            <button
              onClick={handleDismiss}
              className="ml-auto"
              style={{ fontSize: '12px', color: 'rgba(100,116,139,0.4)', cursor: 'pointer', padding: '7px 8px', background: 'none', border: 'none' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'rgba(148,163,184,0.7)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(100,116,139,0.4)')}
            >
              Dismiss
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default ReminderAlertModal;
