import { describe, it, expect } from 'vitest';
import { canPromoteRank, computeGlobalRank, getNextRank } from '../rankEngine';
import { createModuleRegistry } from '../moduleRegistry';
import type { AscendModule, RankTrial } from '../types';

describe('rankEngine & moduleRegistry', () => {
  it('vérifie les conditions de promotion de rang (niveau + épreuve complétée)', () => {
    expect(getNextRank('E')).toBe('D');
    expect(getNextRank('S')).toBeNull();

    const incompleteTrial: RankTrial = {
      id: 't1',
      moduleId: 'finances',
      fromRank: 'E',
      toRank: 'D',
      title: 'Saisie 30 jours',
      description: 'Tenir 30 jours',
      requirementType: 'streak',
      targetValue: 30,
      currentValue: 15,
      status: 'active',
    };

    expect(canPromoteRank('E', 5, [incompleteTrial])).toBe(false);
    expect(canPromoteRank('E', 3, [{ ...incompleteTrial, status: 'completed', currentValue: 30 }])).toBe(false);
    expect(canPromoteRank('E', 5, [{ ...incompleteTrial, status: 'completed', currentValue: 30 }])).toBe(true);
  });

  it('calcule le rang global à partir des sous-rangs des modules actifs', () => {
    expect(computeGlobalRank({ finances: 'D' })).toBe('D');
    expect(computeGlobalRank({ finances: 'C', health: 'D' })).toBe('D');
    expect(computeGlobalRank({})).toBe('E');
  });

  it('enregistre et expose les modules via moduleRegistry', () => {
    const registry = createModuleRegistry();
    const financesModule: AscendModule = {
      id: 'finances',
      name: 'Finances',
      unlockedStats: ['wealth', 'discipline'],
      defaultHabits: [],
      rankTrials: [],
    };

    registry.register(financesModule);
    expect(registry.getAll()).toHaveLength(1);
    expect(registry.getById('finances')?.name).toBe('Finances');
    expect(registry.getUnlockedStats()).toEqual(['wealth', 'discipline']);
  });
});
