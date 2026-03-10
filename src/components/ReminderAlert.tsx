import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useReminderStore } from '../store/useReminderStore';
import { DueReminderEvent } from '../hooks/useReminderEngine';

export const ReminderAlert: React.FC = () => {
  const { markCompleted } = useReminderStore();
  const [alerts, setAlerts] = useState<DueReminderEvent[]>([]);

  useEffect(() => {
    const handleDue = (e: CustomEvent<DueReminderEvent>) => {
      setAlerts(prev => {
        if (prev.find(a => a.id === e.detail.id)) return prev;
        return [...prev, e.detail];
      });
    };
    window.addEventListener('reminder:due', handleDue as EventListener);
    return () => window.removeEventListener('reminder:due', handleDue as EventListener);
  }, []);

  const handleDismiss = (id: string) => setAlerts(prev => prev.filter(a => a.id !== id));

  const handleMarkDone = (id: string) => {
    markCompleted(id);
    handleDismiss(id);
  };

  const dueReminders = alerts;

  if (dueReminders.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 items-end">
      {dueReminders.map((reminder) => (
        <motion.div
          key={reminder.id}
          initial={{ opacity: 0, y: 8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4, scale: 0.97 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-start gap-3 px-4 py-3"
          style={{
            backgroundColor: 'rgb(13, 18, 26)',
            border: '1px solid rgba(55, 65, 81, 0.5)',
            borderTop: '1px solid rgba(251, 191, 36, 0.25)',
            borderRadius: '10px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25)',
            maxWidth: '280px',
          }}
        >
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-[9px] font-semibold uppercase tracking-widest" style={{ color: 'rgba(251, 191, 36, 0.6)' }}>
                Reminder
              </span>
            </div>
            <div className="text-[13px] font-medium truncate" style={{ color: 'rgb(209, 213, 219)' }}>
              {reminder.title}
            </div>
            {reminder.note && (
              <div className="text-[11px] mt-0.5 truncate" style={{ color: 'rgba(148, 163, 184, 0.5)' }}>
                {reminder.note}
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5 flex-shrink-0 mt-0.5">
            <button
              onClick={() => handleMarkDone(reminder.id)}
              className="text-[11px] px-2.5 py-1 rounded-md font-medium"
              style={{
                backgroundColor: 'rgba(34, 211, 238, 0.08)',
                border: '1px solid rgba(34, 211, 238, 0.2)',
                color: 'rgb(34, 211, 238)',
              }}
            >
              Done
            </button>
            <button
              onClick={() => handleDismiss(reminder.id)}
              className="w-5 h-5 flex items-center justify-center text-sm opacity-30 hover:opacity-60"
              style={{ color: 'rgb(148, 163, 184)' }}
            >
              ×
            </button>
          </div>
        </motion.div>
      ))}
    </div>
  );
};
