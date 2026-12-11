/**
 * @fileoverview Store Zustand global pour l'état de navigation et les retours "Système".
 */
import { create } from 'zustand';

/** Onglets principaux de l'application. */
export type NavTab = 'status' | 'finances' | 'loans' | 'quests' | 'settings';

interface SystemState {
  /** Onglet actuellement affiché. */
  activeTab: NavTab;
  /** Change l'onglet actif. */
  setActiveTab: (tab: NavTab) => void;
}

/** Store global de navigation et d'état UI du Système. */
export const useSystemStore = create<SystemState>((set) => ({
  activeTab: 'status',
  setActiveTab: (activeTab) => set({ activeTab }),
}));
