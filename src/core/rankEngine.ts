/**
 * @fileoverview Gestion des promotions de rang (E -> S) et calcul du rang global multi-modules.
 */
import { getRankFromLevel } from './xpEngine';
import type { Rank, RankTrial } from './types';

const RANK_ORDER: Rank[] = ['E', 'D', 'C', 'B', 'A', 'S'];

/**
 * Retourne le rang immédiatement supérieur, ou `null` si déjà au rang `S`.
 */
export function getNextRank(currentRank: Rank): Rank | null {
  const idx = RANK_ORDER.indexOf(currentRank);
  if (idx === -1 || idx >= RANK_ORDER.length - 1) {
    return null;
  }
  return RANK_ORDER[idx + 1];
}

/**
 * Vérifie si le Chasseur peut passer au rang supérieur :
 * requiert à la fois le niveau suffisant et au moins une épreuve de promotion complétée.
 */
export function canPromoteRank(
  currentRank: Rank,
  level: number,
  trials: RankTrial[],
): boolean {
  const nextRank = getNextRank(currentRank);
  if (!nextRank) return false;

  const levelRank = getRankFromLevel(level);
  if (RANK_ORDER.indexOf(levelRank) < RANK_ORDER.indexOf(nextRank)) {
    return false;
  }

  return trials.some(
    (trial) =>
      trial.fromRank === currentRank &&
      trial.toRank === nextRank &&
      trial.status === 'completed',
  );
}

/**
 * Calcule le rang global comme le rang minimum parmi tous les modules actifs.
 */
export function computeGlobalRank(moduleRanks: Record<string, Rank>): Rank {
  const ranks = Object.values(moduleRanks);
  if (ranks.length === 0) return 'E';

  let minIdx = RANK_ORDER.length - 1;
  for (const rank of ranks) {
    const idx = RANK_ORDER.indexOf(rank);
    if (idx !== -1 && idx < minIdx) {
      minIdx = idx;
    }
  }
  return RANK_ORDER[minIdx] ?? 'E';
}
