/**
 * @fileoverview Moteur de difficulté adaptative (règle Goldilocks sur fenêtre de 14 jours).
 */

/** Données d'entrée pour évaluer la difficulté d'une habitude. */
export interface GoldilocksInput {
  completedDays: number;
  totalScheduledDays: number;
  currentDifficulty: 1 | 2 | 3 | 4 | 5;
}

/** Recommandation d'ajustement de difficulté. */
export interface GoldilocksResult {
  rate: number;
  action: 'increase' | 'decrease' | 'keep';
  suggestedDifficulty: 1 | 2 | 3 | 4 | 5;
}

/**
 * Calcule le taux de réussite et propose d'ajuster la difficulté :
 * - `> 90%` : proposer +1 (plafonné à 5)
 * - `< 40%` : proposer -1 (plancher à 1)
 * - Entre 40% et 90% : conserver le niveau actuel
 */
export function evaluateGoldilocks(input: GoldilocksInput): GoldilocksResult {
  const total = Math.max(1, input.totalScheduledDays);
  const rate = input.completedDays / total;

  if (rate > 0.9 && input.currentDifficulty < 5) {
    return {
      rate,
      action: 'increase',
      suggestedDifficulty: (input.currentDifficulty + 1) as 1 | 2 | 3 | 4 | 5,
    };
  }

  if (rate < 0.4 && input.currentDifficulty > 1) {
    return {
      rate,
      action: 'decrease',
      suggestedDifficulty: (input.currentDifficulty - 1) as 1 | 2 | 3 | 4 | 5,
    };
  }

  return {
    rate,
    action: 'keep',
    suggestedDifficulty: input.currentDifficulty,
  };
}
