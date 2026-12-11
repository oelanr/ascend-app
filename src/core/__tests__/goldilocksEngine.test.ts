import { describe, it, expect } from 'vitest';
import { evaluateGoldilocks } from '../goldilocksEngine';

describe('goldilocksEngine — Difficulté adaptative', () => {
  it('propose d’augmenter la difficulté si > 90% de réussite sur 14 jours', () => {
    const result = evaluateGoldilocks({ completedDays: 13, totalScheduledDays: 14, currentDifficulty: 2 });
    expect(result.action).toBe('increase');
    expect(result.suggestedDifficulty).toBe(3);
  });

  it('propose de réduire la difficulté si < 40% de réussite sur 14 jours', () => {
    const result = evaluateGoldilocks({ completedDays: 5, totalScheduledDays: 14, currentDifficulty: 3 });
    expect(result.action).toBe('decrease');
    expect(result.suggestedDifficulty).toBe(2);
  });

  it('maintient la difficulté entre 40% et 90%', () => {
    const result = evaluateGoldilocks({ completedDays: 10, totalScheduledDays: 14, currentDifficulty: 3 });
    expect(result.action).toBe('keep');
    expect(result.suggestedDifficulty).toBe(3);
  });

  it('respecte les bornes [1, 5]', () => {
    const maxRes = evaluateGoldilocks({ completedDays: 14, totalScheduledDays: 14, currentDifficulty: 5 });
    expect(maxRes.action).toBe('keep');
    expect(maxRes.suggestedDifficulty).toBe(5);

    const minRes = evaluateGoldilocks({ completedDays: 0, totalScheduledDays: 14, currentDifficulty: 1 });
    expect(minRes.action).toBe('keep');
    expect(minRes.suggestedDifficulty).toBe(1);
  });
});
