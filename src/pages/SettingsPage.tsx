/**
 * @fileoverview Écran Réglages & Système : gestion du thème clair/sombre et préférences locales.
 */
import { Moon, Sun } from 'lucide-react';
import { useSystemStore, type ThemeMode } from '../stores/useSystemStore';

const THEME_OPTIONS: {
  id: ThemeMode;
  label: string;
  description: string;
  icon: typeof Moon;
}[] = [
  {
    id: 'dark',
    label: 'Mode sombre',
    description: 'Style Système néon (par défaut)',
    icon: Moon,
  },
  {
    id: 'light',
    label: 'Mode clair',
    description: 'Interface lumineuse pour le jour',
    icon: Sun,
  },
];

/**
 * Page des paramètres de l'application Ascend.
 */
export function SettingsPage() {
  const { theme, setTheme } = useSystemStore();

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-cyan-400/80">Système · Réglages</p>
        <h2 className="text-xl font-bold text-slate-100">Réglages & Système</h2>
      </div>

      <section className="holo-panel rounded-2xl p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-200">
            Apparence
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Choisis entre le mode sombre holographique et le mode clair.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup" aria-label="Thème">
          {THEME_OPTIONS.map(({ id, label, description, icon: Icon }) => {
            const active = theme === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setTheme(id)}
                className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
                  active
                    ? 'border-cyan-400 bg-cyan-500/15 text-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.18)]'
                    : 'border-slate-700/80 bg-slate-900/40 text-slate-300 hover:border-cyan-500/40'
                }`}
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                    active
                      ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-300'
                      : 'border-slate-700 bg-slate-800/70 text-slate-400'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold">{label}</p>
                  <p className="text-xs text-slate-400">{description}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="holo-panel rounded-2xl p-5 space-y-1.5">
        <p className="text-xs uppercase tracking-[0.2em] text-cyan-400/80">Prochaines options</p>
        <p className="text-sm text-slate-400">
          Identités, notifications locales, sons System Alert et export/import JSON.
        </p>
      </section>
    </div>
  );
}
