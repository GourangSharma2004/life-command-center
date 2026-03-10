import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useReminderStore } from '../store/useReminderStore';

interface ReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const inputStyle = {
  backgroundColor: 'rgba(31, 41, 55, 0.6)',
  border: '1px solid rgba(55, 65, 81, 0.6)',
  color: 'rgb(209, 213, 219)',
  outline: 'none',
} as React.CSSProperties;

const inputFocusStyle = {
  borderColor: 'rgba(34, 211, 238, 0.35)',
  boxShadow: 'none',
} as React.CSSProperties;

export const ReminderModal: React.FC<ReminderModalProps> = ({ isOpen, onClose }) => {
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [datetime, setDatetime] = useState('');
  const { addReminder } = useReminderStore();

  React.useEffect(() => {
    if (isOpen) {
      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
      tomorrow.setHours(9, 0, 0, 0);
      const local = new Date(tomorrow.getTime() - tomorrow.getTimezoneOffset() * 60000)
        .toISOString().slice(0, 16);
      setDatetime(local);
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !datetime) return;
    addReminder({
      title: title.trim(),
      note: note.trim() || undefined,
      scheduledAt: new Date(datetime),
      repeatType: 'none',
      status: 'upcoming',
    });
    setTitle('');
    setNote('');
    onClose();
  };

  const handleClose = () => { setTitle(''); setNote(''); onClose(); };

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)' }}
      onClick={handleClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 6 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm mx-4"
        style={{
          backgroundColor: 'rgb(13, 18, 26)',
          border: '1px solid rgba(55, 65, 81, 0.5)',
          borderRadius: '14px',
          boxShadow: '0 16px 48px rgba(0, 0, 0, 0.35)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-5">
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <span
              className="text-[11px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: 'rgba(148, 163, 184, 0.6)' }}
            >
              New Reminder
            </span>
            <button
              onClick={handleClose}
              className="w-5 h-5 flex items-center justify-center rounded text-base leading-none"
              style={{ color: 'rgba(100, 116, 139, 0.7)' }}
            >
              ×
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3">
            {/* Title */}
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Reminder title"
              autoFocus
              className="w-full px-3 py-2 rounded-lg text-sm"
              style={inputStyle}
              onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(55, 65, 81, 0.6)';
                e.target.style.boxShadow = 'none';
              }}
              required
            />

            {/* Note */}
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Note (optional)"
              rows={2}
              className="w-full px-3 py-2 rounded-lg text-sm resize-none"
              style={inputStyle}
              onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(55, 65, 81, 0.6)';
                e.target.style.boxShadow = 'none';
              }}
            />

            {/* Date + Time */}
            <input
              type="datetime-local"
              value={datetime}
              onChange={(e) => setDatetime(e.target.value)}
              className="w-full px-3 py-2 rounded-lg text-sm"
              style={{ ...inputStyle, colorScheme: 'dark' }}
              onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
              onBlur={(e) => {
                e.target.style.borderColor = 'rgba(55, 65, 81, 0.6)';
                e.target.style.boxShadow = 'none';
              }}
              required
            />

            {/* Actions */}
            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 px-4 py-2 rounded-lg text-xs font-medium"
                style={{
                  backgroundColor: 'transparent',
                  border: '1px solid rgba(55, 65, 81, 0.5)',
                  color: 'rgba(148, 163, 184, 0.7)',
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 rounded-lg text-xs font-medium"
                style={{
                  backgroundColor: 'rgba(34, 211, 238, 0.12)',
                  border: '1px solid rgba(34, 211, 238, 0.25)',
                  color: 'rgb(34, 211, 238)',
                }}
              >
                Set Reminder
              </button>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
};
