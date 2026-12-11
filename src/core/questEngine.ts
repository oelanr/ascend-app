/**
 * @fileoverview Sélection et validation des quêtes quotidiennes (3 max par jour, mode normal ou 2 minutes).
 */
import { recordHabitCompletion } from './streakEngine';
import type { Habit, QuestLog } from './types';

/** Extrait le jour de la semaine UTC (`0` = Dimanche ... `6` = Samedi) depuis `YYYY-MM-DD`. */
function getDayOfWeek(dateIso: string): number {
  const [year, month, day] = dateIso.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

/**
 * Sélectionne au maximum `maxQuests` (3 par défaut) habitudes actives prévues pour `date`.
 * Priorise : non faites aujourd'hui -> en danger (`missedYesterday`) -> plus long streak.
 */
export function selectDailyQuests(
  habits: Habit[],
  date: string,
  maxQuests = 3,
): Habit[] {
  const dayOfWeek = getDayOfWeek(date);

  return habits
    .filter((habit) => !habit.isArchived && habit.triggerDays.includes(dayOfWeek))
    .sort((a, b) => {
      const aDone = a.lastCompletedDate === date ? 1 : 0;
      const bDone = b.lastCompletedDate === date ? 1 : 0;
      if (aDone !== bDone) return aDone - bDone;
      if (a.missedYesterday !== b.missedYesterday) {
        return a.missedYesterday ? -1 : 1;
      }
      return b.streakCount - a.streakCount;
    })
    .slice(0, maxQuests);
}

/**
 * Valide une quête quotidienne (version complète ou version 2 minutes) et produit le journal associé.
 */
export function completeDailyQuest(
  habit: Habit,
  date: string,
  isTwoMin: boolean,
  completedAtIso: string,
): {
  updatedHabit: Habit;
  xpEarned: number;
  questLog: QuestLog;
} {
  const xpEarned = isTwoMin ? habit.twoMinXpReward : habit.xpReward;
  const updatedHabit = recordHabitCompletion(habit, date);

  return {
    updatedHabit,
    xpEarned,
    questLog: {
      id: `qlog-${habit.id}-${date}`,
      habitId: habit.id,
      date,
      isTwoMin,
      xpEarned,
      completedAt: completedAtIso,
    },
  };
}
