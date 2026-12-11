/**
 * @fileoverview Types métier du module Finances (comptes, catégories, transactions, budgets, prêts).
 */

/** Types de portefeuilles supportés par le module Finances. */
export type AccountType = 'cash' | 'mvola' | 'orange_money' | 'airtel_money' | 'bank';

/** Compte ou portefeuille financier (le solde est toujours calculé depuis les transactions). */
export interface Account {
  id: string;
  name: string;
  type: AccountType;
  currency: 'MGA';
  isArchived: boolean;
  createdAt: string;
}

/** Catégorie personnalisable de dépense ou de revenu. */
export interface Category {
  id: string;
  name: string;
  type: 'expense' | 'income';
  icon: string;
  color: string;
  isDefault: boolean;
}

/** Nature d'une transaction financière. */
export type TransactionType = 'expense' | 'income' | 'transfer' | 'adjustment';

/** Qualification comportementale d'une dépense (repérage des achats impulsifs). */
export type NeedOrWant = 'need' | 'want';

/** Mouvement financier enregistré sur un ou deux comptes (en cas de transfert). */
export interface Transaction {
  id: string;
  accountId: string;
  /** Compte destinataire renseigné uniquement pour `type === 'transfer'`. */
  toAccountId?: string;
  type: TransactionType;
  /** Montant positif pour income/expense/transfer ; signé (+/-) pour adjustment. */
  amount: number;
  categoryId?: string;
  needOrWant?: NeedOrWant;
  note: string;
  /** Date logique de la transaction (`YYYY-MM-DD`). */
  date: string;
  recurringId?: string;
  createdAt: string;
}

/** Modèle de transaction récurrente (loyer, internet, abonnements...). */
export interface RecurringTransaction {
  id: string;
  accountId: string;
  toAccountId?: string;
  type: TransactionType;
  amount: number;
  categoryId?: string;
  needOrWant?: NeedOrWant;
  note: string;
  frequency: 'weekly' | 'monthly' | 'yearly';
  nextDueDate: string;
  isActive: boolean;
}

/** Budget mensuel associé à une catégorie de dépense. */
export interface Budget {
  id: string;
  categoryId: string;
  /** Mois ciblé au format `YYYY-MM`. */
  month: string;
  limitAmount: number;
  /** Seuil d'alerte (ex: `0.8` pour 80 %). */
  alertThreshold: number;
}

/** Objectif d'épargne avec suivi de progression. */
export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  accountId?: string;
  deadline?: string;
  createdAt: string;
}

/** Fiche contact pour les prêts et dettes. */
export interface Contact {
  id: string;
  name: string;
  phone: string;
  note: string;
  createdAt: string;
}

/** Prêt accordé (`lent`) ou dette contractée (`borrowed`). */
export interface Loan {
  id: string;
  contactId: string;
  direction: 'lent' | 'borrowed';
  accountId: string;
  principalAmount: number;
  remainingAmount: number;
  loanDate: string;
  dueDate?: string;
  reason: string;
  status: 'active' | 'partial' | 'paid' | 'overdue';
  reminderIntervalDays: number;
  snoozedUntil?: string;
  lastRemindedAt?: string;
  createdAt: string;
}

/** Remboursement partiel ou total rattaché à un prêt/une dette. */
export interface LoanRepayment {
  id: string;
  loanId: string;
  accountId: string;
  amount: number;
  date: string;
  note: string;
  transactionId?: string;
  createdAt: string;
}
