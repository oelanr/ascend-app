import { describe, it, expect } from 'vitest';
import {
  getXpRequiredForNextLevel,
  getLevelFromXp,
  getLevelProgress,
  getRankFromLevel,
  getTitleForRank,
  applyXpToProfile,
  createInitialProfile,
} from '../xpEngine';

describe('xpEngine', () => {
  it('calcule correctement le niveau à partir de l’XP total', () => {
    expect(getLevelFromXp(0)).toBe(1);
    const xpForLv2 = getXpRequiredForNextLevel(1);
    expect(getLevelFromXp(xpForLv2 - 1)).toBe(1);
    expect(getLevelFromXp(xpForLv2)).toBe(2);
  });

  it('retourne une progression cohérente dans le niveau courant', () => {
    const xpForLv2 = getXpRequiredForNextLevel(1);
    const progress = getLevelProgress(Math.floor(xpForLv2 / 2));
    expect(progress.level).toBe(1);
    expect(progress.currentLevelXp).toBe(Math.floor(xpForLv2 / 2));
    expect(progress.requiredLevelXp).toBe(xpForLv2);
    expect(progress.percent).toBeGreaterThanOrEqual(45);
    expect(progress.percent).toBeLessThanOrEqual(55);
  });

  it('associe les seuils de rang E → S aux niveaux', () => {
    expect(getRankFromLevel(1)).toBe('E');
    expect(getRankFromLevel(5)).toBe('D');
    expect(getRankFromLevel(12)).toBe('C');
    expect(getRankFromLevel(22)).toBe('B');
    expect(getRankFromLevel(35)).toBe('A');
    expect(getRankFromLevel(50)).toBe('S');
  });

  it('retourne un titre Solo Leveling pour chaque rang', () => {
    expect(getTitleForRank('E')).toBeTruthy();
    expect(getTitleForRank('S')).toBeTruthy();
    expect(getTitleForRank('E')).not.toBe(getTitleForRank('S'));
  });

  it('applique l’XP sur le profil et incrémente la stat déverrouillée', () => {
    const profile = createInitialProfile('2026-12-10T10:00:00Z');
    const updated = applyXpToProfile(profile, 150, 'wealth', '2026-12-10T11:00:00Z');

    expect(updated.totalXp).toBe(150);
    expect(updated.level).toBeGreaterThanOrEqual(2);
    expect(updated.stats.wealth).toBe(150);
    expect(updated.stats.discipline).toBe(0);
  });

  it('ne permet jamais à totalXp de devenir négatif lors d’une pénalité', () => {
    const profile = createInitialProfile('2026-12-10T10:00:00Z');
    const updated = applyXpToProfile(profile, -50, 'discipline', '2026-12-10T11:00:00Z');
    expect(updated.totalXp).toBe(0);
    expect(updated.level).toBe(1);
  });
});
