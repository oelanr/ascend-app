/**
 * @fileoverview Couche de persistance IndexedDB via Dexie (stockage local-first mono-utilisateur).
 * Version 1 complète incluant les tables du noyau et du module Finances.
 * Toute évolution future devra passer par `this.version(2)...` sans modifier la version 1.
 */
import Dexie, { type Table } from 'dexie';
import type {
  Dungeon,
  Habit,
  HunterProfile,
  Identity,
  QuestLog,
  RankTrial,
  WeeklyReview,
} from '../core/types';
import type {
  Account,
  Budget,
  Category,
  Contact,
  Loan,
  LoanRepayment,
  RecurringTransaction,
  SavingsGoal,
  Transaction,
} from '../modules/finances/types';

/** Paire clé-valeur pour les préférences locales de l'application. */
export interface AppSetting {
  key: string;
  value: unknown;
}

/**
 * Base IndexedDB principale d'Ascend (`ascend-db`).
 */
export class AscendDatabase extends Dexie {
  // Tables du noyau gamification
  hunterProfile!: Table<HunterProfile, string>;
  identities!: Table<Identity, string>;
  habits!: Table<Habit, string>;
  questLogs!: Table<QuestLog, string>;
  dungeons!: Table<Dungeon, string>;
  rankTrials!: Table<RankTrial, string>;
  weeklyReviews!: Table<WeeklyReview, string>;
  appSettings!: Table<AppSetting, string>;

  // Tables du module Finances
  accounts!: Table<Account, string>;
  categories!: Table<Category, string>;
  transactions!: Table<Transaction, string>;
  recurringTransactions!: Table<RecurringTransaction, string>;
  budgets!: Table<Budget, string>;
  savingsGoals!: Table<SavingsGoal, string>;
  contacts!: Table<Contact, string>;
  loans!: Table<Loan, string>;
  loanRepayments!: Table<LoanRepayment, string>;

  constructor() {
    super('ascend-db');
    this.version(1).stores({
      hunterProfile: 'id',
      identities: 'id, moduleId',
      habits: 'id, moduleId, identityId, isArchived',
      questLogs: 'id, habitId, date',
      dungeons: 'id, moduleId, status, endDate',
      rankTrials: 'id, fromRank, toRank, status',
      weeklyReviews: 'id, weekStartDate',
      appSettings: 'key',
      accounts: 'id, type, isArchived',
      categories: 'id, type',
      transactions: 'id, accountId, toAccountId, type, categoryId, date, recurringId',
      recurringTransactions: 'id, isActive, nextDueDate',
      budgets: 'id, categoryId, month, [categoryId+month]',
      savingsGoals: 'id, accountId',
      contacts: 'id, name',
      loans: 'id, contactId, direction, status, dueDate',
      loanRepayments: 'id, loanId, date',
    });
  }
}

/** Instance singleton de la base locale. */
export const db = new AscendDatabase();
