/**
 * @fileoverview Écran principal du module Finances : solde global, portefeuilles et historique des opérations.
 */
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useFinanceData } from '../modules/finances/hooks/useFinanceData';
import { AccountsOverview } from '../modules/finances/components/AccountsOverview';
import { TransactionsList } from '../modules/finances/components/TransactionsList';

type FinanceSubTab = 'accounts' | 'transactions' | 'loans';

interface FinancesPageProps {
  onOpenQuickEntry: () => void;
}

/**
 * Page Finances avec navigation interne entre Portefeuilles et Transactions.
 */
export function FinancesPage({ onOpenQuickEntry }: FinancesPageProps) {
  const [subTab, setSubTab] = useState<FinanceSubTab>('accounts');
  const {
    accounts,
    categories,
    transactions,
    balances,
    globalBalance,
    monthlyFlow,
    adjustAccountBalance,
    deleteTransaction,
    addAccount,
  } = useFinanceData();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-400/80">Système · Finances</p>
          <h2 className="text-xl font-bold text-slate-100">Module Finances</h2>
        </div>
        <button
          type="button"
          onClick={onOpenQuickEntry}
          className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition"
        >
          <Plus className="h-4 w-4" />
          <span>Saisie 3 taps</span>
        </button>
      </div>

      {/* Sous-onglets */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-2">
        <button
          type="button"
          onClick={() => setSubTab('accounts')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            subTab === 'accounts'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Comptes & Solde global
        </button>
        <button
          type="button"
          onClick={() => setSubTab('transactions')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            subTab === 'transactions'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Transactions ({transactions.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('loans')}
          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
            subTab === 'loans'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Dettes & Créances
        </button>
      </div>

      {subTab === 'accounts' && (
        <AccountsOverview
          accounts={accounts}
          balances={balances}
          globalBalance={globalBalance}
          monthlyFlow={monthlyFlow}
          onAdjustBalance={adjustAccountBalance}
          onAddAccount={addAccount}
        />
      )}

      {subTab === 'transactions' && (
        <TransactionsList
          transactions={transactions}
          accounts={accounts}
          categories={categories}
          onDelete={deleteTransaction}
        />
      )}

      {subTab === 'loans' && (
        <section className="holo-panel rounded-2xl p-6 space-y-2">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-400/80">
            Finances · Dettes & Créances
          </p>
          <h3 className="text-lg font-bold text-slate-100">Prêts & Dettes</h3>
          <p className="text-sm text-slate-400">
            Suivi des créances (ce qu’on me doit), des dettes (ce que je dois), remboursements partiels et rappels d’échéance.
          </p>
        </section>
      )}
    </div>
  );
}
