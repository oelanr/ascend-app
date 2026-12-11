/**
 * @fileoverview Historique filtrable des transactions (entrées, sorties, transferts, ajustements).
 */
import { useState } from 'react';
import { Trash2, ArrowLeftRight, SlidersHorizontal, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import type { Account, Category, Transaction, TransactionType } from '../types';
import { formatMGA } from '../utils/currency';

interface TransactionsListProps {
  transactions: Transaction[];
  accounts: Account[];
  categories: Category[];
  onDelete: (id: string) => Promise<void>;
}

/**
 * Affiche la liste des transactions avec filtres par compte, type et tag Besoin/Envie.
 */
export function TransactionsList({
  transactions,
  accounts,
  categories,
  onDelete,
}: TransactionsListProps) {
  const [accountFilter, setAccountFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [needFilter, setNeedFilter] = useState<'all' | 'need' | 'want'>('all');

  const accountMap = new Map(accounts.map((a) => [a.id, a.name]));
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const filtered = transactions.filter((tx) => {
    if (
      accountFilter !== 'all' &&
      tx.accountId !== accountFilter &&
      tx.toAccountId !== accountFilter
    ) {
      return false;
    }
    if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
    if (needFilter !== 'all' && tx.needOrWant !== needFilter) return false;
    return true;
  });

  return (
    <div className="space-y-3">
      {/* Filtres */}
      <div className="flex flex-wrap gap-2">
        <select
          value={accountFilter}
          onChange={(e) => setAccountFilter(e.target.value)}
          aria-label="Filtrer par compte"
          className="rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
        >
          <option value="all">Tous les comptes</option>
          {accounts.map((acc) => (
            <option key={acc.id} value={acc.id}>
              {acc.name}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as 'all' | TransactionType)}
          aria-label="Filtrer par type"
          className="rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
        >
          <option value="all">Tous les types</option>
          <option value="expense">Sorties</option>
          <option value="income">Entrées</option>
          <option value="transfer">Transferts</option>
          <option value="adjustment">Ajustements</option>
        </select>

        <select
          value={needFilter}
          onChange={(e) => setNeedFilter(e.target.value as 'all' | 'need' | 'want')}
          aria-label="Filtrer besoin ou envie"
          className="rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1.5 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
        >
          <option value="all">Besoin & Envie</option>
          <option value="need">Besoin uniquement</option>
          <option value="want">Envie uniquement</option>
        </select>
      </div>

      {/* Liste */}
      {filtered.length === 0 ? (
        <div className="holo-panel rounded-xl p-6 text-center text-sm text-slate-400">
          Aucune transaction enregistrée pour ce filtre. Utilise le bouton + pour en saisir une en 3 taps.
        </div>
      ) : (
        <ul className="space-y-2">
          {filtered.map((tx) => {
            const accName = accountMap.get(tx.accountId) ?? 'Compte';
            const toAccName = tx.toAccountId ? accountMap.get(tx.toAccountId) : undefined;
            const catName = tx.categoryId ? categoryMap.get(tx.categoryId) : undefined;

            const isPositive =
              tx.type === 'income' || (tx.type === 'adjustment' && tx.amount > 0);
            const signedAmount =
              tx.type === 'expense'
                ? -tx.amount
                : tx.type === 'income'
                  ? tx.amount
                  : tx.amount;

            return (
              <li
                key={tx.id}
                className="holo-panel rounded-xl px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-800/80 text-slate-300">
                    {tx.type === 'income' && <ArrowDownLeft className="h-4 w-4 text-emerald-400" />}
                    {tx.type === 'expense' && <ArrowUpRight className="h-4 w-4 text-rose-400" />}
                    {tx.type === 'transfer' && <ArrowLeftRight className="h-4 w-4 text-cyan-400" />}
                    {tx.type === 'adjustment' && (
                      <SlidersHorizontal className="h-4 w-4 text-violet-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-100">
                      {tx.note || catName || (tx.type === 'transfer' ? 'Transfert' : 'Opération')}
                    </p>
                    <p className="text-xs text-slate-400 truncate">
                      {tx.date} · {accName}
                      {toAccName ? ` → ${toAccName}` : ''}
                      {catName ? ` · ${catName}` : ''}
                      {tx.needOrWant && (
                        <span
                          className={`ml-1.5 rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                            tx.needOrWant === 'need'
                              ? 'bg-cyan-500/15 text-cyan-300'
                              : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {tx.needOrWant === 'need' ? 'Besoin' : 'Envie'}
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-sm font-bold ${
                      tx.type === 'transfer'
                        ? 'text-cyan-300'
                        : isPositive
                          ? 'text-emerald-300'
                          : 'text-rose-300'
                    }`}
                  >
                    {tx.type === 'transfer'
                      ? formatMGA(tx.amount)
                      : formatMGA(signedAmount, true)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDelete(tx.id)}
                    aria-label="Supprimer la transaction"
                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-300 transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
