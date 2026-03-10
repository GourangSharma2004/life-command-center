import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type TabType = 'today' | 'mission' | 'docs' | 'reminders' | 'schedule';

interface AppState {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activeTab: 'today',
      setActiveTab: (tab) => set({ activeTab: tab }),
    }),
    {
      name: 'app-storage',
      partialize: (state) => ({ activeTab: state.activeTab }),
    }
  )
);
