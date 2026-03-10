import { useEffect, useState, useCallback } from 'react';
import { useReminderStore } from '../store/useReminderStore';
import reminderScheduler from '../services/ReminderScheduler';

export interface DueReminderEvent {
  id: string;
  title: string;
  note?: string;
  scheduledAt: Date;
}

export const useReminderEngine = () => {
  const { reminders, ...storeActions } = useReminderStore();
  const [dueNotifications, setDueNotifications] = useState<DueReminderEvent[]>([]);
  const [schedulerStatus, setSchedulerStatus] = useState(reminderScheduler.getStatus());

  // Listen for reminder due events
  useEffect(() => {
    const handleReminderDue = (event: CustomEvent<DueReminderEvent>) => {
      const notification = event.detail;
      console.log('[useReminderEngine] Received due notification:', notification);
      
      setDueNotifications(prev => {
        // Avoid duplicates for the same reminder
        const filtered = prev.filter(n => n.id !== notification.id);
        return [...filtered, notification];
      });

      // Auto-remove notification after 10 seconds (optional)
      setTimeout(() => {
        setDueNotifications(prev => prev.filter(n => n.id !== notification.id));
      }, 10000);
    };

    window.addEventListener('reminder:due', handleReminderDue as EventListener);
    
    return () => {
      window.removeEventListener('reminder:due', handleReminderDue as EventListener);
    };
  }, []);

  // Update scheduler status periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setSchedulerStatus(reminderScheduler.getStatus());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  // Convenience getters
  const getUpcomingReminders = useCallback(() => {
    const now = new Date();
    return reminders
      .filter(r => r.status === 'upcoming')
      .filter(r => new Date(r.scheduledAt) > now)
      .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  }, [reminders]);

  const getDueReminders = useCallback(() => {
    return reminders.filter(r => r.status === 'due');
  }, [reminders]);

  const getMissedReminders = useCallback(() => {
    return reminders.filter(r => r.status === 'missed');
  }, [reminders]);

  const getSnoozedReminders = useCallback(() => {
    return reminders.filter(r => r.status === 'snoozed');
  }, [reminders]);

  // Quick actions
  const completeReminder = useCallback((id: string) => {
    storeActions.markCompleted(id);
    // Clear any pending notifications for this reminder
    setDueNotifications(prev => prev.filter(n => n.id !== id));
  }, [storeActions]);

  const snoozeReminder = useCallback((id: string, minutes: number = 15) => {
    const until = new Date(Date.now() + minutes * 60 * 1000);
    storeActions.snoozeReminder(id, until);
    // Clear any pending notifications for this reminder
    setDueNotifications(prev => prev.filter(n => n.id !== id));
  }, [storeActions]);

  const dismissNotification = useCallback((id: string) => {
    setDueNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  // Create a new reminder with sensible defaults
  const createReminder = useCallback((
    title: string,
    scheduledAt: Date,
    options: {
      note?: string;
      repeatType?: 'none' | 'daily' | 'weekly' | 'custom';
      repeatConfig?: { days?: number[]; interval?: number };
    } = {}
  ) => {
    const id = storeActions.addReminder({
      title,
      note: options.note,
      scheduledAt,
      repeatType: options.repeatType || 'none',
      repeatConfig: options.repeatConfig,
      status: 'upcoming',
    });

    // Trigger immediate check if the reminder is due now
    reminderScheduler.checkNow();
    
    return id;
  }, [storeActions]);

  // Manual scheduler controls
  const startScheduler = useCallback(() => {
    reminderScheduler.start();
    setSchedulerStatus(reminderScheduler.getStatus());
  }, []);

  const stopScheduler = useCallback(() => {
    reminderScheduler.stop();
    setSchedulerStatus(reminderScheduler.getStatus());
  }, []);

  const checkNow = useCallback(() => {
    reminderScheduler.checkNow();
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    return await reminderScheduler.requestNotificationPermission();
  }, []);

  return {
    // Data
    reminders,
    upcomingReminders: getUpcomingReminders(),
    dueReminders: getDueReminders(),
    missedReminders: getMissedReminders(),
    snoozedReminders: getSnoozedReminders(),
    dueNotifications,
    schedulerStatus,

    // Store actions
    ...storeActions,

    // Convenience actions
    completeReminder,
    snoozeReminder,
    dismissNotification,
    createReminder,

    // Scheduler controls
    startScheduler,
    stopScheduler,
    checkNow,
    requestNotificationPermission,
  };
};

export default useReminderEngine;
