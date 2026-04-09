import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Habit {
  id: string;
  name: string;
  icon: string;
  category: string;
  isPriority: boolean;
  active: boolean;
  createdAt: string;
  deletedAt?: string;
}

export type HabitStatus = 'done' | 'missed' | 'none';

export interface HabitLog {
  habitId: string;
  date: string; // YYYY-MM-DD
  status: HabitStatus;
}

interface HabitState {
  habits: Habit[];
  archivedHabits: Habit[];
  habitLogs: HabitLog[];
  cycleHabitStatus: (habitId: string, date: string) => void;
  getHabitStatus: (habitId: string, date: string) => HabitStatus;
  isDone: (habitId: string, date: string) => boolean;
  isMissed: (habitId: string, date: string) => boolean;
  addHabit: (habit: Omit<Habit, 'id' | 'createdAt'>) => void;
  updateHabit: (id: string, updates: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  toggleHabitActive: (id: string) => void;
  reorderHabits: (fromIndex: number, toIndex: number) => void;
  getHabitsForDateRange: (dates: string[]) => Habit[];
}

export const useHabitStore = create<HabitState>()(
  persist(
    (set, get) => ({
      habits: [],
      archivedHabits: [],
      habitLogs: [],

      cycleHabitStatus: (habitId, date) => {
        set((state) => {
          const existingIndex = state.habitLogs.findIndex(
            (log) => log.habitId === habitId && log.date === date
          );
          const cycleStatus = (current: HabitStatus): HabitStatus => {
            if (current === 'none') return 'done';
            if (current === 'done') return 'missed';
            return 'none';
          };
          if (existingIndex >= 0) {
            const updated = [...state.habitLogs];
            const newStatus = cycleStatus(updated[existingIndex].status);
            if (newStatus === 'none') {
              updated.splice(existingIndex, 1);
            } else {
              updated[existingIndex] = { ...updated[existingIndex], status: newStatus };
            }
            return { habitLogs: updated };
          } else {
            return { habitLogs: [...state.habitLogs, { habitId, date, status: 'done' }] };
          }
        });
      },

      getHabitStatus: (habitId, date) => {
        const log = get().habitLogs.find((l) => l.habitId === habitId && l.date === date);
        return log?.status ?? 'none';
      },

      isDone: (habitId, date) => get().getHabitStatus(habitId, date) === 'done',

      isMissed: (habitId, date) => get().getHabitStatus(habitId, date) === 'missed',

      addHabit: (habit) => {
        const newHabit: Habit = {
          ...habit,
          id: `habit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({ habits: [...state.habits, newHabit] }));
      },

      updateHabit: (id, updates) => {
        set((state) => ({
          habits: state.habits.map((h) => (h.id === id ? { ...h, ...updates } : h)),
        }));
      },

      deleteHabit: (id) => {
        set((state) => {
          const habit = state.habits.find((h) => h.id === id);
          const hasLogs = state.habitLogs.some((log) => log.habitId === id);
          return {
            habits: state.habits.filter((h) => h.id !== id),
            // Archive habit if it has historical logs, otherwise discard
            archivedHabits: habit && hasLogs
              ? [...state.archivedHabits, { ...habit, deletedAt: new Date().toISOString() }]
              : state.archivedHabits,
            // Always keep logs for historical view
            habitLogs: state.habitLogs,
          };
        });
      },

      toggleHabitActive: (id) => {
        set((state) => ({
          habits: state.habits.map((h) => (h.id === id ? { ...h, active: !h.active } : h)),
        }));
      },

      reorderHabits: (fromIndex, toIndex) => {
        set((state) => {
          const newHabits = [...state.habits];
          const [moved] = newHabits.splice(fromIndex, 1);
          newHabits.splice(toIndex, 0, moved);
          return { habits: newHabits };
        });
      },

      getHabitsForDateRange: (dates) => {
        const state = get();
        const dateSet = new Set(dates);
        const activeIds = new Set(state.habits.map((h) => h.id));
        // Find archived habits that have logs within the given date range
        const relevantArchived = state.archivedHabits.filter((h) =>
          !activeIds.has(h.id) &&
          state.habitLogs.some((log) => log.habitId === h.id && dateSet.has(log.date))
        );
        return [...state.habits, ...relevantArchived];
      },
    }),
    {
      name: 'habit-store',
    }
  )
);
