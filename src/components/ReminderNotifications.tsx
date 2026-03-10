import React from 'react';
import { useReminderEngine } from '../hooks/useReminderEngine';

export const ReminderNotifications: React.FC = () => {
  const { dueNotifications, dismissNotification, completeReminder, snoozeReminder } = useReminderEngine();

  if (dueNotifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {dueNotifications.map((notification) => (
        <div
          key={notification.id}
          className="bg-blue-600 text-white p-4 rounded-lg shadow-lg border border-blue-700 animate-pulse"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h4 className="font-semibold text-sm mb-1">Reminder Due</h4>
              <p className="text-sm font-medium mb-1">{notification.title}</p>
              {notification.note && (
                <p className="text-xs opacity-90 mb-2">{notification.note}</p>
              )}
              <p className="text-xs opacity-75">
                Scheduled: {new Date(notification.scheduledAt).toLocaleString()}
              </p>
            </div>
            <button
              onClick={() => dismissNotification(notification.id)}
              className="ml-2 text-white/70 hover:text-white transition-colors"
              title="Dismiss notification"
            >
              ×
            </button>
          </div>
          
          <div className="flex gap-2 mt-3">
            <button
              onClick={() => completeReminder(notification.id)}
              className="flex-1 bg-white/20 hover:bg-white/30 text-white text-xs px-2 py-1 rounded transition-colors"
            >
              Complete
            </button>
            <button
              onClick={() => snoozeReminder(notification.id, 15)}
              className="flex-1 bg-white/20 hover:bg-white/30 text-white text-xs px-2 py-1 rounded transition-colors"
            >
              Snooze 15m
            </button>
            <button
              onClick={() => snoozeReminder(notification.id, 60)}
              className="flex-1 bg-white/20 hover:bg-white/30 text-white text-xs px-2 py-1 rounded transition-colors"
            >
              Snooze 1h
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ReminderNotifications;
