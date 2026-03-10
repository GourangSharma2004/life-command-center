import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface TimeBlock {
  id: string;
  title: string;
  startTime: string; // "HH:MM" 24h
  endTime: string;   // "HH:MM" 24h
  linkedHabits: string[]; // habitIds
}

export interface ScheduleBlock {
  id: string;
  name: string;
  description: string;
  color: string;
  days: DayKey[];
  habitIds: string[];   // kept for backward compat / flat mode
  timeBlocks: TimeBlock[]; // new time-based layer
  createdAt: string;
}

/** Returns "HH:MM" for the current local time */
export function getCurrentTimeHHMM(): string {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

/** Compares two "HH:MM" strings */
export function timeToMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

/** Returns the currently active TimeBlock based on wall-clock time */
export function getActiveTimeBlock(timeBlocks: TimeBlock[]): TimeBlock | undefined {
  const now = timeToMinutes(getCurrentTimeHHMM());
  return [...timeBlocks]
    .sort((a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime))
    .find(tb => now >= timeToMinutes(tb.startTime) && now < timeToMinutes(tb.endTime));
}

/** Returns all habit IDs from a block in chronological order (deduped) */
export function getOrderedHabitIds(block: ScheduleBlock): string[] {
  if (block.timeBlocks.length > 0) {
    const sorted = [...block.timeBlocks].sort(
      (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
    );
    const seen = new Set<string>();
    const result: string[] = [];
    for (const tb of sorted) {
      for (const id of tb.linkedHabits) {
        if (!seen.has(id)) { seen.add(id); result.push(id); }
      }
    }
    return result;
  }
  return block.habitIds;
}

interface ScheduleState {
  blocks: ScheduleBlock[];
  scheduleEnabled: boolean;
  customModeActive: boolean;
  addBlock: (block: Omit<ScheduleBlock, 'id' | 'createdAt'>) => void;
  updateBlock: (id: string, updates: Partial<ScheduleBlock>) => void;
  deleteBlock: (id: string) => void;
  addTimeBlock: (blockId: string, tb: Omit<TimeBlock, 'id'>) => void;
  updateTimeBlock: (blockId: string, tbId: string, updates: Partial<TimeBlock>) => void;
  deleteTimeBlock: (blockId: string, tbId: string) => void;
  toggleScheduleEnabled: () => void;
  setCustomMode: (active: boolean) => void;
  getBlockForDay: (day: DayKey) => ScheduleBlock | undefined;
  getHabitsForToday: () => string[];
}

const BLOCK_COLORS = [
  'rgba(34,211,238,0.8)',
  'rgba(167,139,250,0.8)',
  'rgba(74,222,128,0.8)',
  'rgba(251,191,36,0.8)',
  'rgba(249,115,22,0.8)',
  'rgba(236,72,153,0.8)',
];

export const DAY_LABELS: Record<DayKey, string> = {
  mon: 'Mon',
  tue: 'Tue',
  wed: 'Wed',
  thu: 'Thu',
  fri: 'Fri',
  sat: 'Sat',
  sun: 'Sun',
};

export const DAY_ORDER: DayKey[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export function getTodayKey(): DayKey {
  const day = new Date().getDay(); // 0=Sun,1=Mon,...,6=Sat
  const map: Record<number, DayKey> = {
    0: 'sun', 1: 'mon', 2: 'tue', 3: 'wed', 4: 'thu', 5: 'fri', 6: 'sat',
  };
  return map[day];
}

const defaultBlocks: ScheduleBlock[] = [
  {
    id: 'block-1',
    name: 'Weekday Routine',
    description: 'High-focus work days',
    color: BLOCK_COLORS[0],
    days: ['mon', 'tue', 'wed', 'thu', 'fri'],
    habitIds: [],
    timeBlocks: [],
    createdAt: new Date().toISOString(),
  },
  {
    id: 'block-2',
    name: 'Weekend Reset',
    description: 'Rest and recharge',
    color: BLOCK_COLORS[2],
    days: ['sat', 'sun'],
    habitIds: [],
    timeBlocks: [],
    createdAt: new Date().toISOString(),
  },
];

export const useScheduleStore = create<ScheduleState>()(
  persist(
    (set, get) => ({
      blocks: defaultBlocks,
      scheduleEnabled: false,
      customModeActive: false,

      addBlock: (block) => {
        const usedColors = get().blocks.map(b => b.color);
        const color = BLOCK_COLORS.find(c => !usedColors.includes(c)) ?? BLOCK_COLORS[0];
        set(state => ({
          blocks: [...state.blocks, {
            ...block,
            color: block.color || color,
            timeBlocks: block.timeBlocks ?? [],
            id: `block-${Date.now()}`,
            createdAt: new Date().toISOString(),
          }],
        }));
      },

      updateBlock: (id, updates) => {
        set(state => ({
          blocks: state.blocks.map(b => b.id === id ? { ...b, ...updates } : b),
        }));
      },

      deleteBlock: (id) => {
        set(state => ({ blocks: state.blocks.filter(b => b.id !== id) }));
      },

      addTimeBlock: (blockId, tb) => {
        set(state => ({
          blocks: state.blocks.map(b => b.id === blockId
            ? { ...b, timeBlocks: [...b.timeBlocks, { ...tb, id: `tb-${Date.now()}` }] }
            : b
          ),
        }));
      },

      updateTimeBlock: (blockId, tbId, updates) => {
        set(state => ({
          blocks: state.blocks.map(b => b.id === blockId
            ? { ...b, timeBlocks: b.timeBlocks.map(tb => tb.id === tbId ? { ...tb, ...updates } : tb) }
            : b
          ),
        }));
      },

      deleteTimeBlock: (blockId, tbId) => {
        set(state => ({
          blocks: state.blocks.map(b => b.id === blockId
            ? { ...b, timeBlocks: b.timeBlocks.filter(tb => tb.id !== tbId) }
            : b
          ),
        }));
      },

      toggleScheduleEnabled: () => {
        set(state => ({ scheduleEnabled: !state.scheduleEnabled, customModeActive: false }));
      },

      setCustomMode: (active) => {
        set({ customModeActive: active });
      },

      getBlockForDay: (day) => {
        return get().blocks.find(b => b.days.includes(day));
      },

      getHabitsForToday: () => {
        const { blocks, scheduleEnabled, customModeActive } = get();
        if (!scheduleEnabled || customModeActive) return [];
        const today = getTodayKey();
        const block = blocks.find(b => b.days.includes(today));
        if (!block) return [];
        return getOrderedHabitIds(block);
      },
    }),
    {
      name: 'schedule-storage',
      onRehydrateStorage: () => (state) => {
        if (state) {
          // Migrate old blocks that don't have timeBlocks field
          state.blocks = state.blocks.map(b => ({
            ...b,
            timeBlocks: b.timeBlocks ?? [],
          }));
        }
      },
    }
  )
);
