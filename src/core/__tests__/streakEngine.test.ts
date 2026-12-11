import { describe, it, expect } from 'vitest';
import { recordHabitCompletion, evaluateMissedDay } from '../streakEngine';
import type { Habit } from '../types';

function makeHabit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: 'h1',
    moduleId: 'finances',
    identityId: 'id1',
    title: 'Noter mes dépenses',
    twoMinTitle: 'Noter 1 dépense',
    triggerCue: 'Après le dîner',
    triggerTime: '20:00',
    triggerDays: [0, 1, 2, 3, 4, 5, 6],
    statType: 'discipline',
    difficulty: 2,
    xpReward: 30,
    twoMinXpReward: 10,
    streakCount: 5,
    missedYesterday: false,
    lastCompletedDate: '2026-12-09',
    isArchived: false,
    ...overrides,
  };
}

describe('streakEngine — Ne jamais rater deux fois', () => {
  it('incrémente le streak lors d’une validation consécutive', () => {
    const habit = makeHabit({ streakCount: 5, lastCompletedDate: '2026-12-09' });
    const next = recordHabitCompletion(habit, '2026-12-10');
    expect(next.streakCount).toBe(6);
    expect(next.missedYesterday).toBe(false);
    expect(next.lastCompletedDate).toBe('2026-12-10');
  });

  it('n’incrémente pas deux fois le même jour', () => {
    const habit = makeHabit({ streakCount: 5, lastCompletedDate: '2026-12-10' });
    const next = recordHabitCompletion(habit, '2026-12-10');
    expect(next.streakCount).toBe(5);
  });

  it('préserve le streak après 1 jour manqué et marque missedYesterday = true', () => {
    const habit = makeHabit({ streakCount: 5, missedYesterday: false });
    const result = evaluateMissedDay(habit);
    expect(result.habit.streakCount).toBe(5);
    expect(result.habit.missedYesterday).toBe(true);
    expect(result.streakBroken).toBe(false);
    expect(result.xpPenalty).toBe(0);
  });

  it('casse le streak et applique une pénalité douce après 2 jours consécutifs manqués', () => {
    const habit = makeHabit({ streakCount: 5, missedYesterday: true, xpReward: 30 });
    const result = evaluateMissedDay(habit);
    expect(result.habit.streakCount).toBe(0);
    expect(result.habit.missedYesterday).toBe(true);
    expect(result.streakBroken).toBe(true);
    expect(result.xpPenalty).toBeGreaterThan(0);
    expect(result.xpPenalty).toBeLessThanOrEqual(15); // Pénalité douce, jamais punitive
  });

  it('permet de récupérer le streak si validé le lendemain d’un jour manqué', () => {
    const habit = makeHabit({
      streakCount: 5,
      missedYesterday: true,
      lastCompletedDate: '2026-12-08',
    });
    const next = recordHabitCompletion(habit, '2026-12-10');
    expect(next.streakCount).toBe(6);
    expect(next.missedYesterday).toBe(false);
  });
});
