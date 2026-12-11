/**
 * @fileoverview Initialisation idempotente des données de base (profil Chasseur, 4 portefeuilles, catégories).
 * S'exécute automatiquement au démarrage s'il n'y a pas encore de comptes ou de profil local.
 */
import { createInitialProfile } from '../core/xpEngine';
import type { Account, Category } from '../modules/finances/types';
import { db } from './database';

const DEFAULT_ACCOUNTS: Omit<Account, 'createdAt'>[] = [
  { id: 'acc-mvola', name: 'MVola', type: 'mvola', currency: 'MGA', isArchived: false },
  { id: 'acc-orange', name: 'Orange Money', type: 'orange_money', currency: 'MGA', isArchived: false },
  { id: 'acc-cash', name: 'Cash', type: 'cash', currency: 'MGA', isArchived: false },
  { id: 'acc-bank', name: 'Compte Bancaire', type: 'bank', currency: 'MGA', isArchived: false },
];

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-food', name: 'Nourriture', type: 'expense', icon: 'utensils', color: '#22d3ee', isDefault: true },
  { id: 'cat-transport', name: 'Transport', type: 'expense', icon: 'car', color: '#38bdf8', isDefault: true },
  { id: 'cat-housing', name: 'Logement', type: 'expense', icon: 'home', color: '#818cf8', isDefault: true },
  { id: 'cat-telecom', name: 'Internet & Crédit', type: 'expense', icon: 'wifi', color: '#a78bfa', isDefault: true },
  { id: 'cat-leisure', name: 'Loisirs', type: 'expense', icon: 'gamepad', color: '#f472b6', isDefault: true },
  { id: 'cat-health', name: 'Santé', type: 'expense', icon: 'heart', color: '#34d399', isDefault: true },
  { id: 'cat-salary', name: 'Salaire / Revenu', type: 'income', icon: 'briefcase', color: '#10b981', isDefault: true },
  { id: 'cat-bonus', name: 'Freelance / Bonus', type: 'income', icon: 'sparkles', color: '#22d3ee', isDefault: true },
  { id: 'cat-other', name: 'Autre', type: 'expense', icon: 'tag', color: '#94a3b8', isDefault: true },
];

/**
 * Initialise les tables essentielles si elles sont vides (sans écraser les données existantes).
 */
export async function ensureInitialData(): Promise<void> {
  if (typeof indexedDB === 'undefined') {
    return;
  }

  const nowIso = new Date().toISOString();

  const existingProfile = await db.hunterProfile.get('hunter-1');
  if (!existingProfile) {
    await db.hunterProfile.put(createInitialProfile(nowIso));
  }

  const accountCount = await db.accounts.count();
  if (accountCount === 0) {
    await db.accounts.bulkPut(
      DEFAULT_ACCOUNTS.map((acc) => ({
        ...acc,
        createdAt: nowIso,
      })),
    );
  }

  const categoryCount = await db.categories.count();
  if (categoryCount === 0) {
    await db.categories.bulkPut(DEFAULT_CATEGORIES);
  }
}
