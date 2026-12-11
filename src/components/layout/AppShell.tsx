/**
 * @fileoverview Coque applicative responsive (barre latérale desktop + barre basse mobile).
 * Thème sombre holographique Solo Leveling, sans écran de connexion (usage mono-utilisateur).
 */
import type { ReactNode } from 'react';
import { Shield, Wallet, Handshake, Swords, Settings } from 'lucide-react';
import { useSystemStore, type NavTab } from '../../stores/useSystemStore';

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Shield }[] = [
  { id: 'status', label: 'Statut', icon: Shield },
  { id: 'finances', label: 'Finances', icon: Wallet },
  { id: 'loans', label: 'Prêts', icon: Handshake },
  { id: 'quests', label: 'Quêtes', icon: Swords },
  { id: 'settings', label: 'Réglages', icon: Settings },
];

/**
 * Enveloppe de mise en page principale affichant la navigation et le contenu de l'onglet actif.
 */
export function AppShell({ children }: { children: ReactNode }) {
  const { activeTab, setActiveTab } = useSystemStore();

  return (
    <div className="min-h-screen bg-[#070b14] text-slate-100 flex flex-col md:flex-row">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex md:w-60 md:flex-col border-r border-cyan-500/20 bg-[#0a101f]/90 p-4">
        <div className="mb-8 px-2">
          <p className="text-xs uppercase tracking-[0.25em] text-cyan-400/80">Système</p>
          <h1 className="text-2xl font-bold tracking-wider text-cyan-300 holo-glow">ASCEND</h1>
        </div>
        <nav className="flex flex-col gap-1.5" aria-label="Navigation principale">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-400/40 shadow-[0_0_12px_rgba(34,211,238,0.18)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Header Mobile */}
      <header className="md:hidden flex items-center justify-between border-b border-cyan-500/20 bg-[#0a101f]/90 px-4 py-3">
        <div>
          <span className="text-[10px] uppercase tracking-[0.25em] text-cyan-400/80 block">
            Système
          </span>
          <span className="text-lg font-bold tracking-wider text-cyan-300 holo-glow">ASCEND</span>
        </div>
        <span className="rounded-full border border-violet-400/40 bg-violet-500/15 px-2.5 py-0.5 text-xs font-semibold text-violet-300">
          Rang E
        </span>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 pb-24 md:p-8 md:pb-8 max-w-5xl w-full mx-auto">{children}</main>

      {/* Bottom Nav Mobile */}
      <nav
        className="md:hidden fixed bottom-0 inset-x-0 border-t border-cyan-500/20 bg-[#0a101f]/95 backdrop-blur-md flex justify-around py-2 px-1 z-40"
        aria-label="Navigation mobile"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex flex-col items-center gap-1 rounded-lg px-3 py-1 text-[11px] font-medium transition ${
                active ? 'text-cyan-300' : 'text-slate-400'
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'drop-shadow-[0_0_6px_rgba(34,211,238,0.8)]' : ''}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
