import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type GoalType = 'outcome' | 'process';
export type GoalPriority = 'critical' | 'important' | 'passive';
export type GoalTimeframe = 'week' | 'month' | 'year' | 'sprint' | 'custom';
export type GoalMomentum = 'rising' | 'stable' | 'falling';
export type GoalRisk = 'low' | 'medium' | 'high';
export type GoalStatus = 'onTrack' | 'atRisk' | 'behind';

export interface Goal {
  id: string;
  title: string;
  description: string;
  type: GoalType;
  priority: GoalPriority;
  timeframeType: GoalTimeframe;
  sprintDays?: number; // for sprint type
  startDate: Date;
  endDate: Date;
  linkedHabits: string[]; // habit IDs
  executionScore: number; // 0-100, computed
  momentum: GoalMomentum;  // computed
  riskLevel: GoalRisk;     // computed
  progress: number;        // 0-100, computed
  status: GoalStatus;      // computed
  createdAt: Date;
  updatedAt: Date;
}

interface GoalState {
  goals: Goal[];
  addGoal: (goal: Omit<Goal, 'id' | 'createdAt' | 'updatedAt' | 'executionScore' | 'momentum' | 'riskLevel' | 'progress' | 'status'>) => string;
  updateGoal: (id: string, updates: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  updateComputedFields: (id: string, fields: Pick<Goal, 'executionScore' | 'momentum' | 'riskLevel' | 'progress' | 'status'>) => void;
}

export const useGoalStore = create<GoalState>()(
  persist(
    (set) => ({
      goals: [],

      addGoal: (goalData) => {
        const id = crypto.randomUUID();
        const now = new Date();
        const goal: Goal = {
          ...goalData,
          id,
          executionScore: 0,
          momentum: 'stable',
          riskLevel: 'low',
          progress: 0,
          status: 'onTrack',
          createdAt: now,
          updatedAt: now,
          startDate: new Date(goalData.startDate),
          endDate: new Date(goalData.endDate),
        };
        set((state) => ({ goals: [...state.goals, goal] }));
        return id;
      },

      updateGoal: (id, updates) => {
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === id ? { ...g, ...updates, updatedAt: new Date() } : g
          ),
        }));
      },

      deleteGoal: (id) => {
        set((state) => ({ goals: state.goals.filter((g) => g.id !== id) }));
      },

      updateComputedFields: (id, fields) => {
        set((state) => ({
          goals: state.goals.map((g) =>
            g.id === id ? { ...g, ...fields, updatedAt: new Date() } : g
          ),
        }));
      },
    }),
    {
      name: 'goal-store',
      storage: {
        getItem: (name) => {
          const str = localStorage.getItem(name);
          if (!str) return null;
          const parsed = JSON.parse(str);
          const reviveDates = (obj: any): any => {
            if (Array.isArray(obj)) return obj.map(reviveDates);
            if (obj && typeof obj === 'object') {
              const out: any = {};
              for (const [k, v] of Object.entries(obj)) {
                if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v)) {
                  out[k] = new Date(v);
                } else {
                  out[k] = reviveDates(v);
                }
              }
              return out;
            }
            return obj;
          };
          return reviveDates(parsed);
        },
        setItem: (name, value) => {
          localStorage.setItem(name, JSON.stringify(value, (_, v) =>
            v instanceof Date ? v.toISOString() : v
          ));
        },
        removeItem: (name) => localStorage.removeItem(name),
      },
    }
  )
);
