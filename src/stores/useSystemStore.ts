/**
 * @fileoverview Store Zustand global pour l'état de navigation et les retours "Système".
 */
import { create } from 'zustand';

/** Onglets principaux de l'application. */
export type NavTab = 'status' | 'finances' | 'quests' | 'settings';

/** Thème d'affichage de l'interface. */
export type ThemeMode = 'dark' | 'light';

const THEME_STORAGE_KEY = 'ascend-theme';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'dark';
  return window.localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
}

interface SystemState {
  /** Onglet actuellement affiché. */
  activeTab: NavTab;
  /** Change l'onglet actif. */
  setActiveTab: (tab: NavTab) => void;
  /** Thème actif (sombre par défaut). */
  theme: ThemeMode;
  /** Change le thème actif et le persiste localement. */
  setTheme: (theme: ThemeMode) => void;
}

/** Store global de navigation et d'état UI du Système. */
export const useSystemStore = create<SystemState>((set) => ({
  activeTab: 'status',
  setActiveTab: (activeTab) => set({ activeTab }),
  theme: getInitialTheme(),
  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
      document.documentElement.dataset.theme = theme;
    }
    set({ theme });
  },
}));
