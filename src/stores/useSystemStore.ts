import { create } from 'zustand';

export type NavTab = 'status' | 'finances' | 'loans' | 'quests' | 'settings';

interface SystemState {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
}

export const useSystemStore = create<SystemState>((set) => ({
  activeTab: 'status',
  setActiveTab: (activeTab) => set({ activeTab }),
}));
