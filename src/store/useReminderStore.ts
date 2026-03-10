import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ── DATA LAYER ──
export type RepeatType = 'none' | 'daily' | 'weekly' | 'custom';

export interface RepeatConfig {
  days?: number[]; // 0-6 (Sunday-Saturday) for weekly/custom
  interval?: number; // e.g., every 2 weeks
}

export type ReminderStatus = 'upcoming' | 'due' | 'completed' | 'missed' | 'snoozed';

export interface Reminder {
  id: string;
  title: string;
  note?: string;
  scheduledAt: Date; // ISO string when persisted
  repeatType: RepeatType;
  repeatConfig?: RepeatConfig;
  status: ReminderStatus;
  snoozedUntil?: Date; // ISO string when persisted
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  nextInstanceId?: string; // for recurring chains
  previousInstanceId?: string;
}

interface ReminderState {
  reminders: Reminder[];
  activeAlertQueue: Reminder[]; // Queue of due reminders awaiting user action
  // CRUD
  addReminder: (reminder: Omit<Reminder, 'id' | 'createdAt' | 'updatedAt'>) => string;
  updateReminder: (id: string, updates: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  getReminder: (id: string) => Reminder | undefined;
  getRemindersByStatus: (status: ReminderStatus) => Reminder[];
  // State transitions
  markCompleted: (id: string) => void;
  markMissed: (id: string) => void;
  snoozeReminder: (id: string, until: Date) => void;
  // Alert queue management
  addToAlertQueue: (reminder: Reminder) => void;
  removeFromAlertQueue: (id: string) => void;
  getNextAlert: () => Reminder | null;
  // Recurrence helpers
  getNextOccurrence: (reminder: Reminder) => Date | null;
  createNextInstance: (reminder: Reminder) => Reminder | null;
}

export const useReminderStore = create<ReminderState>()(
  persist(
    (set, get) => ({
      reminders: [],
      activeAlertQueue: [],

      // ── CRUD ──
      addReminder: (reminderData) => {
        const now = new Date();
        const reminder: Reminder = {
          ...reminderData,
          id: crypto.randomUUID(),
          createdAt: now,
          updatedAt: now,
          scheduledAt: new Date(reminderData.scheduledAt),
        };
        set((state) => ({ reminders: [...state.reminders, reminder] }));
        return reminder.id;
      },

      updateReminder: (id, updates) => {
        set((state) => ({
          reminders: state.reminders.map((r) =>
            r.id === id
              ? { ...r, ...updates, updatedAt: new Date() }
              : r
          ),
        }));
      },

      deleteReminder: (id) => {
        set((state) => ({
          reminders: state.reminders.filter((r) => r.id !== id),
        }));
      },

      getReminder: (id) => {
        return get().reminders.find((r) => r.id === id);
      },

      getRemindersByStatus: (status) => {
        return get().reminders.filter((r) => r.status === status);
      },

      // ── STATE MACHINE TRANSITIONS ──
      markCompleted: (id) => {
        const now = new Date();
        const reminder = get().getReminder(id);
        if (!reminder) return;

        // Create next instance if recurring
        if (reminder.repeatType !== 'none') {
          const next = get().createNextInstance(reminder);
          if (next) {
            set((state) => ({
              reminders: [
                ...state.reminders.map((r) =>
                  r.id === id
                    ? { ...r, status: 'completed' as ReminderStatus, completedAt: now, updatedAt: now, nextInstanceId: next.id }
                    : r
                ),
                next,
              ],
              // Also remove from alert queue when completed
              activeAlertQueue: state.activeAlertQueue.filter(r => r.id !== id),
            }));
            return;
          }
        }

        // Simple completion for non-recurring
        set((state) => ({
          reminders: state.reminders.map((r) =>
            r.id === id
              ? { ...r, status: 'completed' as ReminderStatus, completedAt: now, updatedAt: now }
              : r
          ),
          // Also remove from alert queue when completed
          activeAlertQueue: state.activeAlertQueue.filter(r => r.id !== id),
        }));
      },

      markMissed: (id) => {
        set((state) => ({
          reminders: state.reminders.map((r) =>
            r.id === id
              ? { ...r, status: 'missed', updatedAt: new Date() }
              : r
          ),
        }));
      },

      snoozeReminder: (id, until) => {
        set((state) => ({
          reminders: state.reminders.map((r) =>
            r.id === id
              ? { ...r, status: 'snoozed', snoozedUntil: new Date(until), updatedAt: new Date() }
              : r
          ),
          // Also remove from alert queue when snoozed
          activeAlertQueue: state.activeAlertQueue.filter(r => r.id !== id),
        }));
      },

      // ── ALERT QUEUE MANAGEMENT ──
      addToAlertQueue: (reminder) => {
        set((state) => {
          // Avoid duplicates
          if (state.activeAlertQueue.find(r => r.id === reminder.id)) return state;
          return {
            activeAlertQueue: [...state.activeAlertQueue, reminder],
          };
        });
      },

      removeFromAlertQueue: (id) => {
        set((state) => ({
          activeAlertQueue: state.activeAlertQueue.filter(r => r.id !== id),
        }));
      },

      getNextAlert: () => {
        const queue = get().activeAlertQueue;
        return queue.length > 0 ? queue[0] : null;
      },

      // ── RECURRENCE ENGINE ──
      getNextOccurrence: (reminder) => {
        if (reminder.repeatType === 'none') return null;

        const base = new Date(reminder.scheduledAt);
        const now = new Date();

        switch (reminder.repeatType) {
          case 'daily': {
            const next = new Date(base);
            while (next <= now) {
              next.setDate(next.getDate() + 1);
            }
            return next;
          }

          case 'weekly': {
            const next = new Date(base);
            const interval = reminder.repeatConfig?.interval || 1;
            while (next <= now) {
              next.setDate(next.getDate() + 7 * interval);
            }
            return next;
          }

          case 'custom': {
            const days = reminder.repeatConfig?.days || [];
            if (days.length === 0) return null;

            // Find next valid day
            const next = new Date(base);
            let attempts = 0;
            while (next <= now && attempts < 365) {
              next.setDate(next.getDate() + 1);
              attempts++;
              if (days.includes(next.getDay())) {
                return next;
              }
            }
            return next;
          }

          default:
            return null;
        }
      },

      createNextInstance: (reminder) => {
        const nextTime = get().getNextOccurrence(reminder);
        if (!nextTime) return null;

        const next: Reminder = {
          ...reminder,
          id: crypto.randomUUID(),
          scheduledAt: nextTime,
          status: 'upcoming',
          snoozedUntil: undefined,
          completedAt: undefined,
          createdAt: new Date(),
          updatedAt: new Date(),
          previousInstanceId: reminder.id,
          nextInstanceId: undefined,
        };

        return next;
      },
    }),
    {
      name: 'reminder-store',
      // Use custom storage to handle Date serialization/deserialization
      storage: {
        getItem: (name: string) => {
          const str = localStorage.getItem(name);
          if (!str) return null;
          const parsed = JSON.parse(str);
          const reviveDates = (obj: any): any => {
            if (Array.isArray(obj)) return obj.map(reviveDates);
            if (obj && typeof obj === 'object') {
              const revived: any = {};
              for (const [key, val] of Object.entries(obj)) {
                if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(val)) {
                  revived[key] = new Date(val);
                } else {
                  revived[key] = reviveDates(val);
                }
              }
              return revived;
            }
            return obj;
          };
          return reviveDates(parsed);
        },
        setItem: (name: string, value: any) => {
          localStorage.setItem(name, JSON.stringify(value, (_, v) => {
            if (v instanceof Date) return v.toISOString();
            return v;
          }));
        },
        removeItem: (name: string) => localStorage.removeItem(name),
      },
    }
  )
);
