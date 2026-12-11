/**
 * @fileoverview Modale de saisie rapide en 3 taps maximum (Type + Montant -> Compte/Catégorie -> Valider).
 */
import { useState } from 'react';
import { X, Check } from 'lucide-react';
import type { Account, Category, NeedOrWant, Transaction, TransactionType } from '../types';

interface QuickEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  accounts: Account[];
  categories: Category[];
  onSubmit: (tx: Omit<Transaction, 'id' | 'createdAt'>) => Promise<void>;
}

/**
 * Tiroir/Modale permettant d'enregistrer une dépense, une entrée ou un transfert en 3 taps.
 */
export function QuickEntryModal({
  isOpen,
  onClose,
  accounts,
  categories,
  onSubmit,
}: QuickEntryModalProps) {
  const [type, setType] = useState<'expense' | 'income' | 'transfer'>('expense');
  const [amountInput, setAmountInput] = useState('');
  const [accountId, setAccountId] = useState<string>(accounts[0]?.id ?? 'acc-mvola');
  const [toAccountId, setToAccountId] = useState<string>(accounts[2]?.id ?? 'acc-cash');
  const [categoryId, setCategoryId] = useState<string>('');
  const [needOrWant, setNeedOrWant] = useState<NeedOrWant>('need');
  const [note, setNote] = useState('');

  if (!isOpen) return null;

  const filteredCategories = categories.filter((c) =>
    type === 'income' ? c.type === 'income' : c.type === 'expense',
  );

  const effectiveAccountId = accounts.some((a) => a.id === accountId)
    ? accountId
    : accounts[0]?.id ?? '';
  const effectiveToAccountId = accounts.some((a) => a.id === toAccountId)
    ? toAccountId
    : accounts[1]?.id ?? accounts[0]?.id ?? '';

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const amount = Number(amountInput);
    if (!amount || amount <= 0 || !effectiveAccountId) return;
    if (type === 'transfer' && effectiveAccountId === effectiveToAccountId) return;

    const txType: TransactionType = type;
    await onSubmit({
      accountId: effectiveAccountId,
      toAccountId: type === 'transfer' ? effectiveToAccountId : undefined,
      type: txType,
      amount,
      categoryId: type === 'transfer' ? undefined : categoryId || filteredCategories[0]?.id,
      needOrWant: type === 'expense' ? needOrWant : undefined,
      note: note.trim(),
      date: new Date().toISOString().slice(0, 10),
    });

    setAmountInput('');
    setNote('');
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4">
      <form
        onSubmit={handleSave}
        className="holo-panel w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl p-5 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-cyan-400">Saisie Rapide</p>
            <h3 className="text-lg font-bold text-slate-100">Nouvelle opération</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tap 1 : Type + Montant */}
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: 'expense', label: 'Sortie' },
              { id: 'income', label: 'Entrée' },
              { id: 'transfer', label: 'Transfert' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setType(item.id);
                setCategoryId('');
              }}
              className={`rounded-xl py-2 text-xs font-semibold border transition ${
                type === item.id
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-700 bg-slate-900/60 text-slate-400'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Montant (MGA)</label>
          <input
            type="number"
            min="1"
            step="any"
            required
            placeholder="Ex: 15000"
            value={amountInput}
            onChange={(e) => setAmountInput(e.target.value)}
            className="w-full rounded-xl border border-cyan-500/30 bg-slate-900 px-3 py-2.5 text-xl font-bold text-slate-100 focus:border-cyan-400 focus:outline-none"
            autoFocus
          />
        </div>

        {/* Tap 2 : Compte(s) + Catégorie / Besoin-Envie */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              {type === 'transfer' ? 'Compte source' : 'Portefeuille'}
            </label>
            <select
              value={effectiveAccountId}
              onChange={(e) => setAccountId(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>

          {type === 'transfer' ? (
            <div>
              <label className="block text-xs text-slate-400 mb-1">Compte destination</label>
              <select
                value={effectiveToAccountId}
                onChange={(e) => setToAccountId(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              >
                {accounts.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-xs text-slate-400 mb-1">Catégorie</label>
              <select
                value={categoryId || filteredCategories[0]?.id || ''}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              >
                {filteredCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {type === 'expense' && (
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setNeedOrWant('need')}
              className={`flex-1 rounded-xl py-1.5 text-xs font-semibold border transition ${
                needOrWant === 'need'
                  ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-700 bg-slate-900/60 text-slate-400'
              }`}
            >
              Besoin
            </button>
            <button
              type="button"
              onClick={() => setNeedOrWant('want')}
              className={`flex-1 rounded-xl py-1.5 text-xs font-semibold border transition ${
                needOrWant === 'want'
                  ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                  : 'border-slate-700 bg-slate-900/60 text-slate-400'
              }`}
            >
              Envie
            </button>
          </div>
        )}

        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Note optionnelle (ex: Déjeuner, Versement...)"
          className="w-full rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
        />

        {/* Tap 3 : Valider */}
        <button
          type="submit"
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3 text-sm font-bold text-slate-950 hover:bg-cyan-400 transition"
        >
          <Check className="h-4 w-4" />
          <span>Valider l’opération</span>
        </button>
      </form>
    </div>
  );
}
