/**
 * @fileoverview Moteur pur de calcul d'XP, de niveaux, de rangs et de statistiques du Chasseur.
 */
import type { HunterProfile, Rank, StatType } from './types';

/** Paliers de niveau associés à chaque rang et à son titre Solo Leveling. */
const RANK_THRESHOLDS: { rank: Rank; minLevel: number; title: string }[] = [
  { rank: 'S', minLevel: 50, title: 'Monarque de la Maîtrise' },
  { rank: 'A', minLevel: 35, title: 'Chasseur d’Élite' },
  { rank: 'B', minLevel: 22, title: 'Stratège Éveillé' },
  { rank: 'C', minLevel: 12, title: 'Exécuteur Discipliné' },
  { rank: 'D', minLevel: 5, title: 'Chasseur Régulier' },
  { rank: 'E', minLevel: 1, title: 'Éveillé Novice' },
];

/**
 * Calcule l'XP nécessaire pour passer du niveau `level` au niveau `level + 1`.
 * Progression linéaire simple (`100 * level`) pour garder des objectifs lisibles.
 */
export function getXpRequiredForNextLevel(level: number): number {
  return 100 * Math.max(1, level);
}

/**
 * Détermine le niveau correspondant à un total d'XP cumulé.
 */
export function getLevelFromXp(totalXp: number): number {
  let xp = Math.max(0, totalXp);
  let level = 1;
  while (xp >= getXpRequiredForNextLevel(level)) {
    xp -= getXpRequiredForNextLevel(level);
    level += 1;
  }
  return level;
}

/**
 * Retourne le détail de progression dans le niveau courant (XP acquis, requis et pourcentage).
 */
export function getLevelProgress(totalXp: number): {
  level: number;
  currentLevelXp: number;
  requiredLevelXp: number;
  percent: number;
} {
  let remaining = Math.max(0, totalXp);
  let level = 1;
  let required = getXpRequiredForNextLevel(level);

  while (remaining >= required) {
    remaining -= required;
    level += 1;
    required = getXpRequiredForNextLevel(level);
  }

  return {
    level,
    currentLevelXp: remaining,
    requiredLevelXp: required,
    percent: Math.min(100, Math.round((remaining / required) * 100)),
  };
}

/**
 * Retourne le rang théorique associé à un niveau donné.
 */
export function getRankFromLevel(level: number): Rank {
  for (const entry of RANK_THRESHOLDS) {
    if (level >= entry.minLevel) {
      return entry.rank;
    }
  }
  return 'E';
}

/**
 * Retourne le titre honorifique correspondant à un rang.
 */
export function getTitleForRank(rank: Rank): string {
  return RANK_THRESHOLDS.find((entry) => entry.rank === rank)?.title ?? 'Éveillé Novice';
}

/**
 * Crée le profil initial du Chasseur unique (niveau 1, rang E, stats Finances déverrouillées).
 */
export function createInitialProfile(nowIso: string): HunterProfile {
  return {
    id: 'hunter-1',
    level: 1,
    totalXp: 0,
    rank: 'E',
    moduleRanks: { finances: 'E' },
    title: getTitleForRank('E'),
    stats: {
      wealth: 0,
      discipline: 0,
      vitality: 0,
      strength: 0,
      knowledge: 0,
    },
    unlockedStats: ['wealth', 'discipline'],
    updatedAt: nowIso,
  };
}

/**
 * Applique un gain ou une pénalité d'XP au profil sans jamais passer sous 0 XP.
 * Seules les statistiques déverrouillées et les gains positifs créditent `stats`.
 */
export function applyXpToProfile(
  profile: HunterProfile,
  xpDelta: number,
  statType: StatType | null,
  nowIso: string,
): HunterProfile {
  const nextTotalXp = Math.max(0, profile.totalXp + xpDelta);
  const nextLevel = getLevelFromXp(nextTotalXp);
  const nextStats = { ...profile.stats };

  if (statType && profile.unlockedStats.includes(statType) && xpDelta > 0) {
    nextStats[statType] = (nextStats[statType] ?? 0) + xpDelta;
  }

  return {
    ...profile,
    totalXp: nextTotalXp,
    level: nextLevel,
    stats: nextStats,
    updatedAt: nowIso,
  };
}
