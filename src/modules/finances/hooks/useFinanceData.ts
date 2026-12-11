/**
 * @fileoverview Hook React réactif pour les comptes, catégories, transactions et soldes calculés.
 */
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../../db/database';
import type { Account, AccountType, Transaction } from '../types';
import {
  calculateAllBalances,
  calculateCashFlowSummary,
  calculateGlobalBalance,
} from '../utils/balance';

/**
 * Retourne en temps réel les comptes, transactions, catégories, soldes et actions CRUD de base.
 */
export function useFinanceData() {
  const accounts = useLiveQuery(() => db.accounts.toArray(), []) ?? [];
  const categories = useLiveQuery(() => db.categories.toArray(), []) ?? [];
  const transactions =
    useLiveQuery(
      () => db.transactions.orderBy('date').reverse().toArray(),
      [],
    ) ?? [];

  const activeAccounts = accounts.filter((a) => !a.isArchived);
  const balances = calculateAllBalances(activeAccounts, transactions);
  const globalBalance = calculateGlobalBalance(activeAccounts, transactions);

  const currentMonth = new Date().toISOString().slice(0, 7);
  const monthlyFlow = calculateCashFlowSummary(transactions, currentMonth);

  /**
   * Ajoute une transaction (dépense, revenu, transfert ou ajustement) dans Dexie.
   */
  async function addTransaction(
    input: Omit<Transaction, 'id' | 'createdAt'>,
  ): Promise<void> {
    const nowIso = new Date().toISOString();
    await db.transactions.add({
      ...input,
      id: `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: nowIso,
    });
  }

  /**
   * Crée une transaction d'ajustement pour aligner le solde calculé sur le solde réel constaté.
   */
  async function adjustAccountBalance(
    accountId: string,
    actualBalance: number,
    note = 'Ajustement de solde',
  ): Promise<void> {
    const current = balances[accountId] ?? 0;
    const diff = actualBalance - current;
    if (diff === 0) return;

    await addTransaction({
      accountId,
      type: 'adjustment',
      amount: diff,
      note,
      date: new Date().toISOString().slice(0, 10),
    });
  }

  /**
   * Supprime une transaction existante.
   */
  async function deleteTransaction(id: string): Promise<void> {
    await db.transactions.delete(id);
  }

  /**
   * Ajoute un nouveau portefeuille personnalisé.
   */
  async function addAccount(name: string, type: AccountType): Promise<void> {
    const trimmed = name.trim();
    if (!trimmed) return;
    const account: Account = {
      id: `acc-${Date.now()}`,
      name: trimmed,
      type,
      currency: 'MGA',
      isArchived: false,
      createdAt: new Date().toISOString(),
    };
    await db.accounts.add(account);
  }

  return {
    accounts: activeAccounts,
    categories,
    transactions,
    balances,
    globalBalance,
    monthlyFlow,
    addTransaction,
    adjustAccountBalance,
    deleteTransaction,
    addAccount,
  };
}
