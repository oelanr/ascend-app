/**
 * @fileoverview Registre des modules métier branchables sur le noyau Ascend (Finances, futurs modules Santé/Savoir...).
 */
import type { AscendModule, StatType } from './types';

/** Interface du registre permettant d'enregistrer et consulter les modules actifs. */
export interface ModuleRegistry {
  register: (mod: AscendModule) => void;
  getAll: () => AscendModule[];
  getById: (id: string) => AscendModule | undefined;
  getUnlockedStats: () => StatType[];
}

/**
 * Crée une instance isolée de registre de modules.
 */
export function createModuleRegistry(): ModuleRegistry {
  const modules = new Map<string, AscendModule>();

  return {
    register(mod) {
      modules.set(mod.id, mod);
    },
    getAll() {
      return Array.from(modules.values());
    },
    getById(id) {
      return modules.get(id);
    },
    getUnlockedStats() {
      const set = new Set<StatType>();
      for (const mod of modules.values()) {
        for (const stat of mod.unlockedStats) {
          set.add(stat);
        }
      }
      return Array.from(set);
    },
  };
}
