/**
 * @fileoverview Vue d'ensemble du solde global, des flux du mois et de chaque portefeuille (MVola, Orange Money, Cash, Banque).
 */
import { useState } from 'react';
import { Wallet, Smartphone, Banknote, Landmark, SlidersHorizontal, Plus, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import type { Account, AccountType } from '../types';
import { formatMGA } from '../utils/currency';

interface AccountsOverviewProps {
  accounts: Account[];
  balances: Record<string, number>;
  globalBalance: number;
  monthlyFlow: { totalIncome: number; totalExpense: number; net: number };
  onAdjustBalance: (accountId: string, actualBalance: number, note?: string) => Promise<void>;
  onAddAccount: (name: string, type: AccountType) => Promise<void>;
}

const ACCOUNT_ICON: Record<AccountType, typeof Wallet> = {
  mvola: Smartphone,
  orange_money: Smartphone,
  airtel_money: Smartphone,
  cash: Banknote,
  bank: Landmark,
};

const ACCOUNT_LABEL: Record<AccountType, string> = {
  mvola: 'Mobile Money',
  orange_money: 'Mobile Money',
  airtel_money: 'Mobile Money',
  cash: 'Espèces',
  bank: 'Banque',
};

/**
 * Affiche le solde global, les entrées/sorties du mois et les cartes par portefeuille avec ajustement rapide.
 */
export function AccountsOverview({
  accounts,
  balances,
  globalBalance,
  monthlyFlow,
  onAdjustBalance,
  onAddAccount,
}: AccountsOverviewProps) {
  const [adjustingAccount, setAdjustingAccount] = useState<Account | null>(null);
  const [actualInput, setActualInput] = useState('');
  const [adjustNote, setAdjustNote] = useState('');
  const [showNewAccount, setShowNewAccount] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<AccountType>('bank');

  const currentAdjustBalance = adjustingAccount ? (balances[adjustingAccount.id] ?? 0) : 0;
  const parsedActual = actualInput.trim() === '' ? Number.NaN : Number(actualInput);
  const adjustDiff = Number.isNaN(parsedActual) ? 0 : parsedActual - currentAdjustBalance;

  async function handleConfirmAdjust(e: React.FormEvent) {
    e.preventDefault();
    if (!adjustingAccount || Number.isNaN(parsedActual) || adjustDiff === 0) return;
    await onAdjustBalance(
      adjustingAccount.id,
      parsedActual,
      adjustNote.trim() || undefined,
    );
    setAdjustingAccount(null);
    setActualInput('');
    setAdjustNote('');
  }

  async function handleCreateAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    await onAddAccount(newName, newType);
    setNewName('');
    setShowNewAccount(false);
  }

  return (
    <div className="space-y-4">
      {/* Solde Global + Flux du mois */}
      <div className="holo-panel rounded-2xl p-5">
        <p className="text-xs uppercase tracking-[0.2em] text-cyan-400/80">Solde Global</p>
        <p className="mt-1 text-3xl font-bold tracking-tight text-cyan-300 holo-glow">
          {formatMGA(globalBalance)}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3">
            <div className="flex items-center gap-1.5 text-xs text-emerald-300">
              <ArrowDownLeft className="h-3.5 w-3.5" />
              <span>Entrées (mois)</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-emerald-200">
              {formatMGA(monthlyFlow.totalIncome)}
            </p>
          </div>
          <div className="rounded-xl border border-rose-500/20 bg-rose-500/10 p-3">
            <div className="flex items-center gap-1.5 text-xs text-rose-300">
              <ArrowUpRight className="h-3.5 w-3.5" />
              <span>Sorties (mois)</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-rose-200">
              {formatMGA(monthlyFlow.totalExpense)}
            </p>
          </div>
        </div>
      </div>

      {/* Liste des portefeuilles */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
          Portefeuilles
        </h3>
        <button
          type="button"
          onClick={() => setShowNewAccount((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-300 hover:bg-cyan-500/20 transition"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Ajouter</span>
        </button>
      </div>

      {showNewAccount && (
        <form
          onSubmit={handleCreateAccount}
          className="holo-panel rounded-xl p-4 flex flex-col sm:flex-row gap-2"
        >
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Nom du compte (ex: BNI, Airtel Money)"
            className="flex-1 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
          />
          <select
            value={newType}
            onChange={(e) => setNewType(e.target.value as AccountType)}
            className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
          >
            <option value="mvola">MVola</option>
            <option value="orange_money">Orange Money</option>
            <option value="airtel_money">Airtel Money</option>
            <option value="cash">Cash</option>
            <option value="bank">Banque</option>
          </select>
          <button
            type="submit"
            className="rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400 transition"
          >
            Créer
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {accounts.map((account) => {
          const Icon = ACCOUNT_ICON[account.type] ?? Wallet;
          const balance = balances[account.id] ?? 0;
          return (
            <div
              key={account.id}
              className="holo-panel rounded-xl p-4 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/10 text-cyan-300">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-100">{account.name}</p>
                  <p className="text-xs text-slate-400">{ACCOUNT_LABEL[account.type]}</p>
                </div>
              </div>

              <div className="text-right">
                <p
                  className={`text-base font-bold ${
                    balance < 0 ? 'text-rose-300' : 'text-slate-100'
                  }`}
                >
                  {formatMGA(balance)}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setAdjustingAccount(account);
                    setActualInput(String(balance));
                    setAdjustNote('');
                  }}
                  title="Réconcilier avec le solde réel"
                  className="mt-1.5 inline-flex items-center gap-1 rounded-md border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[11px] font-medium text-cyan-400 hover:bg-cyan-500/20 hover:text-cyan-300 transition"
                >
                  <SlidersHorizontal className="h-3 w-3" />
                  <span>Ajuster</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modale d'ajustement de solde */}
      {adjustingAccount && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form
            onSubmit={handleConfirmAdjust}
            className="holo-panel w-full max-w-sm rounded-2xl p-5 space-y-4"
          >
            <div>
              <p className="text-xs uppercase tracking-widest text-cyan-400">
                Réconciliation
              </p>
              <h4 className="text-lg font-bold text-slate-100">
                Ajuster {adjustingAccount.name}
              </h4>
            </div>

            <div className="rounded-xl border border-slate-700/80 bg-slate-900/60 px-3.5 py-2.5 flex items-center justify-between">
              <span className="text-xs text-slate-400">Solde actuel calculé</span>
              <span className="text-sm font-semibold text-slate-200">
                {formatMGA(currentAdjustBalance)}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="actual-balance-input"
                  className="text-xs font-medium text-slate-300"
                >
                  Nouveau solde réel constaté
                </label>
                {actualInput !== '' && (
                  <button
                    type="button"
                    onClick={() => setActualInput('')}
                    className="text-[11px] text-slate-400 hover:text-cyan-300"
                  >
                    Effacer
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  id="actual-balance-input"
                  type="number"
                  value={actualInput}
                  onChange={(e) => setActualInput(e.target.value)}
                  placeholder="Ex: 150000"
                  className="w-full rounded-xl border border-cyan-500/30 bg-slate-900 px-3 py-2.5 pr-12 text-lg font-semibold text-slate-100 focus:border-cyan-400 focus:outline-none"
                  autoFocus
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                  Ar
                </span>
              </div>
            </div>

            {/* Aperçu en direct de l'écart */}
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs ${
                Number.isNaN(parsedActual) || adjustDiff === 0
                  ? 'border-slate-700/70 bg-slate-900/40 text-slate-400'
                  : adjustDiff > 0
                    ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-300'
              }`}
            >
              {Number.isNaN(parsedActual) ? (
                <span>Saisis le montant réel pour calculer l’écart.</span>
              ) : adjustDiff === 0 ? (
                <span>Aucun écart — le solde est déjà à jour.</span>
              ) : (
                <div className="flex items-center justify-between font-semibold">
                  <span>{adjustDiff > 0 ? 'Ajustement (ajout)' : 'Ajustement (retrait)'}</span>
                  <span>
                    {adjustDiff > 0 ? '+' : ''}
                    {formatMGA(adjustDiff)}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label htmlFor="adjust-note-input" className="text-xs font-medium text-slate-400">
                Motif (optionnel)
              </label>
              <input
                id="adjust-note-input"
                type="text"
                value={adjustNote}
                onChange={(e) => setAdjustNote(e.target.value)}
                placeholder="Ex: frais oubliés, espèces comptées"
                className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setAdjustingAccount(null)}
                className="rounded-lg border border-slate-700 px-3 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={Number.isNaN(parsedActual) || adjustDiff === 0}
                className="rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed transition"
              >
                Appliquer l’ajustement
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
