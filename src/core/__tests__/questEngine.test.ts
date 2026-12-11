import { describe, it, expect } from 'vitest';
import { selectDailyQuests, completeDailyQuest } from '../questEngine';
import type { Habit } from '../types';

function makeHabit(id: string, overrides: Partial<Habit> = {}): Habit {
  return {
    id,
    moduleId: 'finances',
    identityId: 'id1',
    title: `Habitude ${id}`,
    twoMinTitle: `Mini ${id}`,
    triggerCue: 'Le soir',
    triggerTime: '20:00',
    triggerDays: [0, 1, 2, 3, 4, 5, 6],
    statType: 'discipline',
    difficulty: 2,
    xpReward: 30,
    twoMinXpReward: 10,
    streakCount: 0,
    missedYesterday: false,
    lastCompletedDate: null,
    isArchived: false,
    ...overrides,
  };
}

describe('questEngine — Quêtes du jour (3 max) & Version 2 min', () => {
  it('sélectionne au maximum 3 quêtes actives prévues pour le jour donné', () => {
    // 2026-12-10 est un jeudi (getDay() === 4)
    const habits = [
      makeHabit('h1'),
      makeHabit('h2'),
      makeHabit('h3'),
      makeHabit('h4'),
      makeHabit('h5', { isArchived: true }),
      makeHabit('h6', { triggerDays: [0] }), // Dimanche uniquement
    ];

    const selected = selectDailyQuests(habits, '2026-12-10');
    expect(selected).toHaveLength(3);
    expect(selected.map((h) => h.id)).not.toContain('h5');
    expect(selected.map((h) => h.id)).not.toContain('h6');
  });

  it('attribue l’XP complet en mode normal et l’XP réduit en version 2 min', () => {
    const habit = makeHabit('h1', { xpReward: 40, twoMinXpReward: 12 });

    const full = completeDailyQuest(habit, '2026-12-10', false, '2026-12-10T20:05:00Z');
    expect(full.xpEarned).toBe(40);
    expect(full.questLog.isTwoMin).toBe(false);
    expect(full.updatedHabit.streakCount).toBe(1);

    const mini = completeDailyQuest(habit, '2026-12-10', true, '2026-12-10T20:05:00Z');
    expect(mini.xpEarned).toBe(12);
    expect(mini.questLog.isTwoMin).toBe(true);
    expect(mini.updatedHabit.streakCount).toBe(1);
  });
});
