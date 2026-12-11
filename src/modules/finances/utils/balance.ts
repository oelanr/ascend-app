/**
 * @fileoverview Calcul pur des soldes par compte, du solde global et des flux entrées/sorties.
 * Le solde n'est jamais stocké en dur : il dérive toujours de l'historique des transactions.
 */
import type { Account, Transaction } from '../types';

/**
 * Calcule le solde actuel d'un compte donné à partir de toutes les transactions.
 */
export function calculateAccountBalance(accountId: string, transactions: Transaction[]): number {
  let balance = 0;

  for (const tx of transactions) {
    if (tx.type === 'income' && tx.accountId === accountId) {
      balance += tx.amount;
    } else if (tx.type === 'expense' && tx.accountId === accountId) {
      balance -= tx.amount;
    } else if (tx.type === 'transfer') {
      if (tx.accountId === accountId) {
        balance -= tx.amount;
      }
      if (tx.toAccountId === accountId) {
        balance += tx.amount;
      }
    } else if (tx.type === 'adjustment' && tx.accountId === accountId) {
      balance += tx.amount;
    }
  }

  return balance;
}

/**
 * Calcule les soldes de tous les comptes fournis sous forme de dictionnaire `{ [accountId]: solde }`.
 */
export function calculateAllBalances(
  accounts: Account[],
  transactions: Transaction[],
): Record<string, number> {
  const map: Record<string, number> = {};
  for (const account of accounts) {
    map[account.id] = 0;
  }

  for (const tx of transactions) {
    if (tx.type === 'income' && tx.accountId in map) {
      map[tx.accountId] += tx.amount;
    } else if (tx.type === 'expense' && tx.accountId in map) {
      map[tx.accountId] -= tx.amount;
    } else if (tx.type === 'transfer') {
      if (tx.accountId in map) {
        map[tx.accountId] -= tx.amount;
      }
      if (tx.toAccountId && tx.toAccountId in map) {
        map[tx.toAccountId] += tx.amount;
      }
    } else if (tx.type === 'adjustment' && tx.accountId in map) {
      map[tx.accountId] += tx.amount;
    }
  }

  return map;
}

/**
 * Calcule le solde global (somme des comptes non archivés).
 */
export function calculateGlobalBalance(
  accounts: Account[],
  transactions: Transaction[],
): number {
  const activeAccounts = accounts.filter((a) => !a.isArchived);
  const balances = calculateAllBalances(activeAccounts, transactions);
  return Object.values(balances).reduce((sum, val) => sum + val, 0);
}

/**
 * Calcule le total des entrées et des sorties (hors transferts internes).
 * Si `monthPrefix` (`YYYY-MM`) est fourni, filtre sur ce mois.
 */
export function calculateCashFlowSummary(
  transactions: Transaction[],
  monthPrefix?: string,
): { totalIncome: number; totalExpense: number; net: number } {
  let totalIncome = 0;
  let totalExpense = 0;

  for (const tx of transactions) {
    if (monthPrefix && !tx.date.startsWith(monthPrefix)) {
      continue;
    }
    if (tx.type === 'income') {
      totalIncome += tx.amount;
    } else if (tx.type === 'expense') {
      totalExpense += tx.amount;
    }
  }

  return {
    totalIncome,
    totalExpense,
    net: totalIncome - totalExpense,
  };
}
