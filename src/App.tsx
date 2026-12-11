/**
 * @fileoverview Point d'entrée UI principal d'Ascend ; initialise les données locales et gère la navigation + saisie rapide.
 */
import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { AppShell } from './components/layout/AppShell';
import { useSystemStore, type NavTab } from './stores/useSystemStore';
import { ensureInitialData } from './db/seed';
import { FinancesPage } from './pages/FinancesPage';
import { SettingsPage } from './pages/SettingsPage';
import { QuickEntryModal } from './modules/finances/components/QuickEntryModal';
import { useFinanceData } from './modules/finances/hooks/useFinanceData';

const TAB_PLACEHOLDERS: Record<Exclude<NavTab, 'finances' | 'settings'>, { title: string; subtitle: string }> = {
  status: {
    title: 'Fenêtre de Statut',
    subtitle: 'Profil Chasseur, 3 quêtes du jour et votes d’identité.',
  },
  quests: {
    title: 'Quêtes & Progression',
    subtitle: 'Habitudes, donjons, épreuves de rang et revue hebdomadaire.',
  },
};

/**
 * Composant racine de l'application Ascend.
 */
export function App() {
  const activeTab = useSystemStore((s) => s.activeTab);
  const theme = useSystemStore((s) => s.theme);
  const [quickEntryOpen, setQuickEntryOpen] = useState(false);
  const { accounts, categories, addTransaction } = useFinanceData();

  useEffect(() => {
    void ensureInitialData();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <AppShell>
      {activeTab === 'finances' ? (
        <FinancesPage onOpenQuickEntry={() => setQuickEntryOpen(true)} />
      ) : activeTab === 'settings' ? (
        <SettingsPage />
      ) : (
        <section className="holo-panel rounded-2xl p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-400/80 mb-1">
            Initialisation système
          </p>
          <h2 className="text-xl font-bold text-slate-100">{TAB_PLACEHOLDERS[activeTab].title}</h2>
          <p className="mt-2 text-sm text-slate-400">{TAB_PLACEHOLDERS[activeTab].subtitle}</p>
        </section>
      )}

      {/* Bouton flottant de saisie rapide 3 taps */}
      <button
        type="button"
        onClick={() => setQuickEntryOpen(true)}
        aria-label="Saisie rapide"
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-cyan-500 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.45)] hover:bg-cyan-400 transition"
      >
        <Plus className="h-6 w-6" />
      </button>

      <QuickEntryModal
        isOpen={quickEntryOpen}
        onClose={() => setQuickEntryOpen(false)}
        accounts={accounts}
        categories={categories}
        onSubmit={addTransaction}
      />
    </AppShell>
  );
}

export default App;
