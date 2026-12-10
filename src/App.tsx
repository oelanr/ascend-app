import { AppShell } from './components/layout/AppShell';
import { useSystemStore, type NavTab } from './stores/useSystemStore';

const TAB_PLACEHOLDERS: Record<NavTab, { title: string; subtitle: string }> = {
  status: {
    title: 'Fenêtre de Statut',
    subtitle: 'Profil Chasseur, 3 quêtes du jour et votes d’identité.',
  },
  finances: {
    title: 'Module Finances',
    subtitle: 'Comptes MGA, saisie 3 taps, budgets, épargne et analytique.',
  },
  loans: {
    title: 'Prêts & Dettes',
    subtitle: 'Suivi des créances, remboursements partiels et relances.',
  },
  quests: {
    title: 'Quêtes & Progression',
    subtitle: 'Habitudes, donjons, épreuves de rang et revue hebdomadaire.',
  },
  settings: {
    title: 'Réglages & Système',
    subtitle: 'Identités, notifications, sons et export/import JSON.',
  },
};

export function App() {
  const activeTab = useSystemStore((s) => s.activeTab);
  const current = TAB_PLACEHOLDERS[activeTab];

  return (
    <AppShell>
      <section className="holo-panel rounded-2xl p-6">
        <p className="text-xs uppercase tracking-[0.2em] text-cyan-400/80 mb-1">
          Initialisation système
        </p>
        <h2 className="text-xl font-bold text-slate-100">{current.title}</h2>
        <p className="mt-2 text-sm text-slate-400">{current.subtitle}</p>
      </section>
    </AppShell>
  );
}

export default App;
