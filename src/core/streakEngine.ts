/**
 * @fileoverview Moteur de streaks appliquant la règle Atomic Habits "Ne jamais rater deux fois".
 */
import type { Habit } from './types';

/** Résultat d'évaluation d'un jour manqué sur une habitude. */
export interface MissedDayResult {
  habit: Habit;
  streakBroken: boolean;
  xpPenalty: number;
}

/**
 * Enregistre la validation d'une habitude pour une date (`YYYY-MM-DD`).
 * Idempotent sur une même date : évite de double-compter le streak le même jour.
 */
export function recordHabitCompletion(habit: Habit, date: string): Habit {
  if (habit.lastCompletedDate === date) {
    return {
      ...habit,
      missedYesterday: false,
    };
  }

  return {
    ...habit,
    streakCount: habit.streakCount + 1,
    missedYesterday: false,
    lastCompletedDate: date,
  };
}

/**
 * Évalue un jour manqué :
 * - 1er jour manqué : le streak est préservé, `missedYesterday` passe à `true`, 0 pénalité.
 * - 2e jour consécutif manqué : le streak retombe à 0 avec une pénalité d'XP douce (5 à 15 XP).
 */
export function evaluateMissedDay(habit: Habit): MissedDayResult {
  if (!habit.missedYesterday) {
    return {
      habit: {
        ...habit,
        missedYesterday: true,
      },
      streakBroken: false,
      xpPenalty: 0,
    };
  }

  const softPenalty = Math.min(15, Math.max(5, Math.floor(habit.xpReward * 0.25)));
  return {
    habit: {
      ...habit,
      streakCount: 0,
      missedYesterday: true,
    },
    streakBroken: true,
    xpPenalty: softPenalty,
  };
}
