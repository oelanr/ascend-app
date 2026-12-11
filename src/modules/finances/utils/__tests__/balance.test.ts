import { describe, it, expect } from 'vitest';
import { formatMGA } from '../currency';
import {
  calculateAccountBalance,
  calculateGlobalBalance,
  calculateCashFlowSummary,
} from '../balance';
import type { Account, Transaction } from '../../types';

const ACCOUNTS: Account[] = [
  { id: 'mvola', name: 'MVola', type: 'mvola', currency: 'MGA', isArchived: false, createdAt: '2026-12-10' },
  { id: 'cash', name: 'Cash', type: 'cash', currency: 'MGA', isArchived: false, createdAt: '2026-12-10' },
  { id: 'bank', name: 'Banque', type: 'bank', currency: 'MGA', isArchived: false, createdAt: '2026-12-10' },
];

const TRANSACTIONS: Transaction[] = [
  { id: 't1', accountId: 'mvola', type: 'income', amount: 200000, note: 'Salaire', date: '2026-12-01', createdAt: '' },
  { id: 't2', accountId: 'mvola', type: 'expense', amount: 50000, needOrWant: 'need', note: 'Courses', date: '2026-12-02', createdAt: '' },
  { id: 't3', accountId: 'mvola', toAccountId: 'cash', type: 'transfer', amount: 30000, note: 'Retrait', date: '2026-12-03', createdAt: '' },
  { id: 't4', accountId: 'cash', type: 'adjustment', amount: -5000, note: 'Écart caisse', date: '2026-12-04', createdAt: '' },
];

describe('currency — formatMGA', () => {
  it('formate les montants en Ariary avec séparateurs de milliers', () => {
    expect(formatMGA(0)).toBe('0 Ar');
    expect(formatMGA(150000)).toBe('150 000 Ar');
    expect(formatMGA(-2500)).toBe('-2 500 Ar');
    expect(formatMGA(5000, true)).toBe('+5 000 Ar');
  });
});

describe('balance — Calcul automatique des soldes', () => {
  it('calcule le solde de chaque compte depuis ses transactions', () => {
    expect(calculateAccountBalance('mvola', TRANSACTIONS)).toBe(120000);
    expect(calculateAccountBalance('cash', TRANSACTIONS)).toBe(25000);
    expect(calculateAccountBalance('bank', TRANSACTIONS)).toBe(0);
  });

  it('calcule le solde global sans compter les transferts comme des dépenses', () => {
    expect(calculateGlobalBalance(ACCOUNTS, TRANSACTIONS)).toBe(145000);
  });

  it('calcule les entrées et sorties mensuelles hors transferts', () => {
    const flow = calculateCashFlowSummary(TRANSACTIONS, '2026-12');
    expect(flow.totalIncome).toBe(200000);
    expect(flow.totalExpense).toBe(50000);
    expect(flow.net).toBe(150000);
  });
});
