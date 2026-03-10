import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useReminderStore } from '../store/useReminderStore';

const formatDateTime = (scheduledAt: Date) => {
  const d = new Date(scheduledAt);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const isTomorrow = d.toDateString() === new Date(now.getTime() + 864e5).toDateString();
  const t = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
  if (isToday) return `Today · ${t}`;
  if (isTomorrow) return `Tomorrow · ${t}`;
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ` · ${t}`;
};

const ReminderRow: React.FC<{
  title: string;
  note?: string;
  scheduledAt: Date;
  isDue?: boolean;
  onDone: () => void;
  onDelete: () => void;
}> = ({ title, note, scheduledAt, isDue, onDone, onDelete }) => (
  <div
    className="flex items-start gap-3 py-2.5"
    style={{ borderBottom: '1px solid rgba(55, 65, 81, 0.25)' }}
  >
    <div className="flex-1 min-w-0 pt-px">
      <div
        className="text-[13px] font-medium leading-snug truncate"
        style={{ color: 'rgb(209, 213, 219)' }}
      >
        {title}
      </div>
      {note && (
        <div className="text-[11px] mt-0.5 truncate" style={{ color: 'rgba(148, 163, 184, 0.55)' }}>
          {note}
        </div>
      )}
      <div
        className="text-[10px] mt-1 tabular-nums"
        style={{ color: isDue ? 'rgba(251, 191, 36, 0.7)' : 'rgba(100, 116, 139, 0.7)' }}
      >
        {isDue ? '● ' : ''}{formatDateTime(scheduledAt)}
      </div>
    </div>
    <div className="flex items-center gap-1 flex-shrink-0 mt-0.5">
      <button
        onClick={onDone}
        title="Mark done"
        className="w-5 h-5 flex items-center justify-center rounded text-[11px] transition-opacity hover:opacity-100 opacity-40"
        style={{ color: 'rgb(34, 211, 238)' }}
      >
        ✓
      </button>
      <button
        onClick={onDelete}
        title="Delete"
        className="w-5 h-5 flex items-center justify-center rounded text-[11px] transition-opacity hover:opacity-100 opacity-30"
        style={{ color: 'rgb(148, 163, 184)' }}
      >
        ×
      </button>
    </div>
  </div>
);

export const ReminderPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { reminders, markCompleted, deleteReminder } = useReminderStore();

  const now = new Date();
  const upcomingReminders = reminders
    .filter(r => r.status === 'upcoming' && new Date(r.scheduledAt) > now)
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
    .slice(0, 3);
  const dueReminders = reminders.filter(r => r.status === 'due');
  const hasReminders = reminders.length > 0;
  const pendingCount = dueReminders.length + upcomingReminders.length;

  if (!hasReminders && !isOpen) return null;

  return (
    <div className="relative">
      {/* Bell trigger */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="relative flex items-center justify-center w-7 h-7 rounded-md"
        style={{
          backgroundColor: isOpen ? 'rgba(34, 211, 238, 0.08)' : 'transparent',
          border: isOpen ? '1px solid rgba(34, 211, 238, 0.18)' : '1px solid transparent',
        }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
      >
        <svg
          width="14" height="14" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"
          style={{ color: pendingCount > 0 ? 'rgb(34, 211, 238)' : 'rgba(100, 116, 139, 0.8)' }}
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        {pendingCount > 0 && (
          <span
            className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full flex items-center justify-center text-[8px] font-bold"
            style={{
              backgroundColor: dueReminders.length > 0 ? 'rgba(251, 191, 36, 0.85)' : 'rgba(34, 211, 238, 0.85)',
              color: 'rgb(13, 18, 26)',
            }}
          >
            {pendingCount}
          </span>
        )}
      </motion.button>

      {/* Dropdown panel */}
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
          className="absolute right-0 top-10 z-50"
          style={{
            width: '260px',
            backgroundColor: 'rgb(13, 18, 26)',
            border: '1px solid rgba(55, 65, 81, 0.5)',
            borderRadius: '10px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
          }}
        >
          {/* Panel header */}
          <div
            className="flex items-center justify-between px-4 py-3"
            style={{ borderBottom: '1px solid rgba(55, 65, 81, 0.3)' }}
          >
            <span
              className="text-[10px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: 'rgba(100, 116, 139, 0.7)' }}
            >
              Reminders
            </span>
            <button
              onClick={() => setIsOpen(false)}
              className="text-sm leading-none opacity-40 hover:opacity-70"
              style={{ color: 'rgb(148, 163, 184)' }}
            >
              ×
            </button>
          </div>

          <div className="px-4 pb-3 pt-1">
            {pendingCount === 0 ? (
              <div className="py-5 text-center text-[11px]" style={{ color: 'rgba(100, 116, 139, 0.5)' }}>
                No reminders
              </div>
            ) : (
              <>
                {dueReminders.map(r => (
                  <ReminderRow
                    key={r.id}
                    title={r.title}
                    note={r.note}
                    scheduledAt={new Date(r.scheduledAt)}
                    isDue
                    onDone={() => markCompleted(r.id)}
                    onDelete={() => deleteReminder(r.id)}
                  />
                ))}
                {upcomingReminders.map(r => (
                  <ReminderRow
                    key={r.id}
                    title={r.title}
                    note={r.note}
                    scheduledAt={new Date(r.scheduledAt)}
                    onDone={() => markCompleted(r.id)}
                    onDelete={() => deleteReminder(r.id)}
                  />
                ))}
              </>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
};
