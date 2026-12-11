/**
 * @fileoverview Types centraux du noyau gamification Ascend (Solo Leveling + Atomic Habits).
 * Application mono-utilisateur local-first : aucun identifiant de session ou login requis.
 */

/** Rangs de progression du Chasseur, du plus bas (E) au plus élevé (S). */
export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

/** Statistiques principales du Chasseur ; certaines sont verrouillées jusqu'à l'activation de futurs modules. */
export type StatType =
  | 'wealth'
  | 'discipline'
  | 'vitality'
  | 'strength'
  | 'knowledge';

/** Dictionnaire extensible des points de stats (supporte aussi de futures sous-stats dynamiques). */
export type StatMap = Record<StatType, number> & Record<string, number>;

/** Profil unique du Chasseur (utilisateur local unique). */
export interface HunterProfile {
  /** Identifiant fixe du profil local (`'hunter-1'`). */
  id: string;
  /** Niveau global actuel (démarre à 1). */
  level: number;
  /** Cumul total d'XP gagné depuis le début. */
  totalXp: number;
  /** Rang global calculé à partir des sous-rangs des modules actifs. */
  rank: Rank;
  /** Sous-rang par module actif (ex: `{ finances: 'E' }`). */
  moduleRanks: Record<string, Rank>;
  /** Titre honorifique affiché dans la fenêtre de statut. */
  title: string;
  /** Points accumulés par statistique. */
  stats: StatMap;
  /** Statistiques actuellement déverrouillées par les modules actifs. */
  unlockedStats: StatType[];
  /** Horodatage ISO de la dernière mise à jour. */
  updatedAt: string;
}

/** Identité cible choisie par l'utilisateur (principe Atomic Habits : chaque action est un vote). */
export interface Identity {
  id: string;
  moduleId: string;
  /** Formulation à la première personne (ex: "Je maîtrise mon argent"). */
  label: string;
  /** Nombre total de validations ("votes") enregistrées pour cette identité. */
  votesCount: number;
  createdAt: string;
}

/** Habitude quotidienne ou hebdomadaire rattachée à une identité et à une stat. */
export interface Habit {
  id: string;
  moduleId: string;
  identityId: string;
  /** Intitulé de la version complète de l'habitude. */
  title: string;
  /** Version réduite réalisable en 2 minutes maximum (règle "Facile"). */
  twoMinTitle: string;
  /** Déclencheur contextuel (ex: "Après le dîner, à mon bureau"). */
  triggerCue: string;
  /** Heure prévue au format `HH:mm`. */
  triggerTime: string;
  /** Jours actifs de la semaine (`0` = Dimanche ... `6` = Samedi). */
  triggerDays: number[];
  statType: StatType;
  /** Niveau de difficulté de 1 à 5 (ajusté via Goldilocks). */
  difficulty: 1 | 2 | 3 | 4 | 5;
  /** XP octroyée lors d'une validation complète. */
  xpReward: number;
  /** XP octroyée lors d'une validation en version 2 minutes. */
  twoMinXpReward: number;
  /** Série de jours consécutifs en cours. */
  streakCount: number;
  /** Vrai si le jour précédent prévu a été manqué (règle "Ne jamais rater deux fois"). */
  missedYesterday: boolean;
  /** Date ISO (`YYYY-MM-DD`) de la dernière validation, ou `null`. */
  lastCompletedDate: string | null;
  isArchived: boolean;
}

/** Journal d'une validation de quête quotidienne. */
export interface QuestLog {
  id: string;
  habitId: string;
  /** Date logique de la quête (`YYYY-MM-DD`). */
  date: string;
  /** Indique si la validation a été faite via la version 2 minutes. */
  isTwoMin: boolean;
  xpEarned: number;
  completedAt: string;
}

/** Objectif hebdomadaire ou mensuel ("Donjon") avec récompense personnelle (temptation bundling). */
export interface Dungeon {
  id: string;
  moduleId: string;
  title: string;
  periodType: 'weekly' | 'monthly';
  targetCount: number;
  currentCount: number;
  xpReward: number;
  statType: StatType;
  /** Récompense personnelle débloquée une fois le donjon complété. */
  rewardBundle: string;
  startDate: string;
  endDate: string;
  status: 'active' | 'completed' | 'failed';
}

/** Épreuve requise pour valider une promotion de rang (ex: E -> D). */
export interface RankTrial {
  id: string;
  moduleId: string;
  fromRank: Rank;
  toRank: Rank;
  title: string;
  description: string;
  requirementType: string;
  targetValue: number;
  currentValue: number;
  status: 'locked' | 'active' | 'completed';
  completedAt?: string;
}

/** Bilan hebdomadaire guidé en 3 questions. */
export interface WeeklyReview {
  id: string;
  weekStartDate: string;
  whatWorked: string;
  whatBlocked: string;
  chosenAdjustment: string;
  completedAt: string;
}

/** Contrat d'extension permettant à un module métier de s'enregistrer auprès du noyau. */
export interface AscendModule {
  id: string;
  name: string;
  unlockedStats: StatType[];
  defaultHabits: Omit<Habit, 'id' | 'streakCount' | 'missedYesterday' | 'lastCompletedDate' | 'isArchived'>[];
  rankTrials: Omit<RankTrial, 'id' | 'currentValue' | 'status' | 'completedAt'>[];
}
