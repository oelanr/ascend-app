# Plan d'implémentation — Ascend (Module Finances)

> Document d'architecture et de planification (Étape 0). Aucun code ne sera écrit avant validation.

### Règles de progression & extensibilité future
- **Rangs (`E → S`)** : **Rang Global** (Niveau global + réussite d'une épreuve de promotion) + **sous-rang par module**. Chaque module actif déclare ses critères d'épreuve dans `AscendModule` ; le passage de rang global évalue dynamiquement les modules actifs.
- **Stats extensibles** : `stats` est un dictionnaire extensible (`RICHESSE`, `DISCIPLINE` actives ; `VITALITÉ`, `FORCE`, `CONNAISSANCE` verrouillées) avec support de sous-stats pour les futurs modules (ex. Sport/Santé : cardio, mobilité, vitesse, hypertrophie).
- **Calendrier transverse** : composant et moteur de planification partagés (Finances : échéances, récurrences, heatmap ; futur Sport/Santé : programmes d'entraînement).
- **IA optionnelle** : interface `AIProvider` dans `src/services/ai/` pour les futurs modules, sans dépendance ni connexion requise pour Finances (100 % local-first).

---

## 1. Architecture des dossiers

L'architecture isole le **noyau métier pur TypeScript** (sans dépendance React/Dexie) et rend chaque domaine fonctionnel (**modules**) branchable via une interface commune `AscendModule`.

```text
ascend-app/
├── public/
│   ├── icons/                     # Icônes PWA (192x192, 512x512)
│   └── sounds/                    # Sons "System Alert" (level-up, quest-done, alert)
├── src/
│   ├── core/                      # Noyau pur TypeScript (testé en TDD, 0 dépendance UI/DB)
│   │   ├── types.ts               # Types: Rank, StatType, HunterProfile, Habit, Dungeon, Identity...
│   │   ├── xpEngine.ts            # Calcul XP, niveaux, seuils de rang (E → S), titres
│   │   ├── streakEngine.ts        # Règle "Ne jamais rater deux fois", pénalité douce
│   │   ├── goldilocksEngine.ts    # Difficulté adaptative (>90% sur 14j → +1, <40% → -1)
│   │   ├── questEngine.ts         # Sélection des 3 quêtes max du jour, validation normale / 2 min
│   │   ├── rankEngine.ts          # Rang Global (E→S) + sous-rangs par module + épreuves dynamiques
│   │   ├── scheduler.ts           # Planificateur transverse (habitudes, échéances, futurs programmes)
│   │   ├── moduleRegistry.ts      # Interface AscendModule et registre extensible (stats, épreuves)
│   │   └── __tests__/             # Tests unitaires Vitest du noyau
│   ├── db/                        # Couche persistance local-first (Dexie / IndexedDB)
│   │   ├── database.ts            # Instance Dexie + migrations versionnées (v1, v2...)
│   │   ├── exportImport.ts        # Export / Import JSON complet avec validation de schéma
│   │   └── seed.ts                # Données de démo + initialisation habitudes/catégories
│   ├── modules/                   # Modules métier isolés
│   │   └── finances/              # Module FINANCES (premier module actif)
│   │       ├── module.ts          # Enregistrement AscendModule (stats, quêtes, hooks)
│   │       ├── types.ts           # Account, Transaction, Loan, Budget, SavingsGoal...
│   │       ├── utils/
│   │       │   ├── currency.ts    # Formatage Ariary (MGA) avec séparateurs de milliers
│   │       │   ├── balance.ts     # Calcul pur du solde par compte depuis les transactions
│   │       │   ├── loanMessages.ts# Générateur de relances WhatsApp/SMS (amical/neutre/ferme)
│   │       │   └── __tests__/     # Tests unitaires métier finances
│   │       ├── hooks/             # Hooks React/Dexie (useAccounts, useLoans, useBudgets...)
│   │       └── components/        # Composants UI spécifiques Finances
│   ├── services/                  # Services transverses (navigateur + Capacitor)
│   │   ├── ai/                    # Interface AIProvider optionnelle (futurs modules Santé/Savoir)
│   │   ├── notifications.ts       # Rappels prêts & habitudes (Capacitor LocalNotifications / Web)
│   │   └── sound.ts               # Lecture sons System Alert (respectant les réglages)
│   ├── stores/                    # État UI global (Zustand)
│   │   ├── useSystemStore.ts      # Alertes "System Alert", modale Level Up, saisie rapide
│   │   └── useSettingsStore.ts    # Préférences (sons, notifications, mode démo)
│   ├── components/                # Composants UI partagés (thème holographique néon bleu/violet)
│   │   ├── layout/                # Shell responsive (BottomNav mobile / Sidebar desktop)
│   │   ├── system/                # StatusWindow, XpBar, SystemAlertToast, RankBadge
│   │   └── ui/                    # Boutons, Modales, Cartes holographiques, Calendrier, Heatmap
│   ├── pages/                     # Écrans principaux de l'application
│   │   ├── StatusPage.tsx         # Accueil : Statut Chasseur + 3 Quêtes du jour
│   │   ├── FinancesPage.tsx       # Comptes, Transactions, Budgets, Épargne, Graphiques
│   │   ├── LoansPage.tsx          # Créances & Dettes, relances, remboursements
│   │   ├── QuestsPage.tsx         # Habitudes, Donjons, Épreuves de rang, Revue hebdo
│   │   └── SettingsPage.tsx       # Identités, Déclencheurs, Export/Import JSON, Démo
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css                  # Tailwind CSS + variables thème Solo Leveling
├── capacitor.config.ts            # Configuration Android APK (étape 6)
├── vite.config.ts                 # Vite + vite-plugin-pwa
├── vitest.config.ts
└── package.json
```

---

## 2. Schéma Dexie (IndexedDB — Version 1)

Règle stricte : toute évolution future créera une `db.version(N)` avec fonction `.upgrade(...)` sans jamais altérer les versions précédentes.

### Tables du Noyau (partagées entre futurs modules)

| Table | Clé primaire & Index | Champs principaux |
| :--- | :--- | :--- |
| `hunterProfile` | `id` | `level`, `totalXp`, `rank` (`'E' \| 'D' \| 'C' \| 'B' \| 'A' \| 'S'`), `moduleRanks` (`Record<string, Rank>`), `title`, `stats` (`Record<string, number>` extensible + sous-stats), `unlockedStats` (`['wealth', 'discipline']`), `updatedAt` |
| `identities` | `id, moduleId` | `moduleId`, `label` (ex: *"Je maîtrise mon argent"*), `votesCount`, `createdAt` |
| `habits` | `id, moduleId, identityId, isArchived` | `title`, `twoMinTitle`, `triggerCue`, `triggerTime`, `triggerDays` (`number[]`), `statType`, `difficulty` (`1..5`), `xpReward`, `twoMinXpReward`, `streakCount`, `missedYesterday` (`boolean`), `lastCompletedDate`, `isArchived` |
| `questLogs` | `id, habitId, date` | `habitId`, `date` (`YYYY-MM-DD`), `isTwoMin`, `xpEarned`, `completedAt` |
| `dungeons` | `id, moduleId, status, endDate` | `title`, `periodType` (`'weekly' \| 'monthly'`), `targetCount`, `currentCount`, `xpReward`, `statType`, `rewardBundle` (temptation bundling), `startDate`, `endDate`, `status` (`'active' \| 'completed' \| 'failed'`) |
| `rankTrials` | `id, fromRank, toRank, status` | `title`, `description`, `requirementType`, `targetValue`, `currentValue`, `status` (`'locked' \| 'active' \| 'completed'`), `completedAt` |
| `weeklyReviews` | `id, weekStartDate` | `weekStartDate`, `whatWorked`, `whatBlocked`, `chosenAdjustment`, `completedAt` |
| `appSettings` | `key` | `key` (`'currency'`, `'soundEnabled'`, `'notificationsEnabled'`, `'lastBackupAt'`), `value` |

### Tables du Module Finances

| Table | Clé primaire & Index | Champs principaux |
| :--- | :--- | :--- |
| `accounts` | `id, type, isArchived` | `name`, `type` (`'cash' \| 'mvola' \| 'orange_money' \| 'airtel_money' \| 'bank'`), `currency` (`'MGA'`), `isArchived`, `createdAt` *(solde toujours calculé via `transactions`)* |
| `categories` | `id, type` | `name`, `type` (`'expense' \| 'income'`), `icon`, `color`, `isDefault` |
| `transactions` | `id, accountId, toAccountId, type, categoryId, date, recurringId` | `accountId`, `toAccountId?`, `type` (`'expense' \| 'income' \| 'transfer' \| 'adjustment'`), `amount`, `categoryId?`, `needOrWant?` (`'need' \| 'want'`), `note`, `date` (`YYYY-MM-DD`), `recurringId?`, `createdAt` |
| `recurringTransactions` | `id, isActive, nextDueDate` | `accountId`, `toAccountId?`, `type`, `amount`, `categoryId?`, `needOrWant?`, `note`, `frequency` (`'weekly' \| 'monthly' \| 'yearly'`), `nextDueDate`, `isActive` |
| `budgets` | `id, categoryId, month, [categoryId+month]` | `categoryId`, `month` (`YYYY-MM`), `limitAmount`, `alertThreshold` (`0.8`) |
| `savingsGoals` | `id, accountId` | `name`, `targetAmount`, `currentAmount`, `accountId?`, `deadline?`, `createdAt` |
| `contacts` | `id, name` | `name`, `phone`, `note`, `createdAt` |
| `loans` | `id, contactId, direction, status, dueDate` | `contactId`, `direction` (`'lent' \| 'borrowed'`), `accountId`, `principalAmount`, `remainingAmount`, `loanDate`, `dueDate?`, `reason`, `status` (`'active' \| 'partial' \| 'paid' \| 'overdue'`), `reminderIntervalDays`, `snoozedUntil?`, `lastRemindedAt?`, `createdAt` |
| `loanRepayments` | `id, loanId, date` | `loanId`, `accountId`, `amount`, `date`, `note`, `transactionId?`, `createdAt` |

---

## 3. Liste des écrans & navigation

Interface **mobile-first** sombre, néon bleu/violet, effet fenêtre holographique.
Barre de navigation basse sur mobile (5 onglets) / barre latérale sur desktop + bouton flottant (FAB) pour la **saisie rapide en 3 taps**.

1. **Écran Statut (Accueil — `/`)**
   - Fenêtre de statut du Chasseur : Rang (`E`→`S`), Niveau, Titre, barre d'XP animée.
   - Stats : `RICHESSE` et `DISCIPLINE` actives ; `VITALITÉ`, `FORCE`, `CONNAISSANCE` affichées verrouillées.
   - **Quêtes du jour (3 max)** : déclencheur affiché, bouton validation complète et bouton *Version 2 min*, compteur de votes d'identité.
   - Bandeau d'alerte contextuel : prêts arrivant à échéance / en retard, ou revue hebdomadaire disponible.

2. **Écran Finances (`/finances`)** — organisé en 4 sous-onglets :
   - *Comptes* : solde total en MGA, cartes par compte (Cash, MVola, Orange Money, Airtel Money, Banque) avec solde calculé automatiquement et action *Ajuster le solde*.
   - *Transactions* : historique filtrable (besoin/envie, catégorie, compte), gestion des transactions récurrentes et des catégories personnalisables.
   - *Budgets & Épargne* : budgets mensuels par catégorie (jauge + alerte visuelle à 80 %), objectifs d'épargne avec progression.
   - *Analytique* : graphiques Recharts (dépenses par catégorie, évolution du solde, comparaison mensuelle) + heatmap calendrier de saisie.

3. **Modale / Tiroir Saisie Rapide 3 Taps** (accessible partout via FAB) :
   - Tap 1 : Type (Dépense / Revenu / Transfert) + Montant (pavé numérique rapide).
   - Tap 2 : Compte + Catégorie (et tag `Besoin` / `Envie` pour les dépenses).
   - Tap 3 : Valider (feedback immédiat + XP si quête liée).

4. **Écran Prêts & Dettes (`/loans`)**
   - Sélecteur *Créances (On me doit)* / *Dettes (Je dois)*.
   - Synthèse : total prêté/emprunté, total restant dû, liste triée par urgence.
   - Fiche Emprunteur/Contact : téléphone, note, historique des prêts.
   - Fiche Prêt : enregistrer un remboursement partiel (met à jour `remainingAmount` et crée la transaction associée), reporter un rappel (*snooze*) ou modifier l'échéance.
   - **Générateur de relance** (prêts en retard) : aperçu + bouton copier (WhatsApp/SMS) en 3 tons (*Amical*, *Neutre*, *Ferme*) incluant le montant restant dû en MGA.

5. **Écran Quêtes & Progression (`/quests`)**
   - Liste des habitudes (avec édition des déclencheurs *"Après..., à..., je fais..."* et version 2 min) + suggestions adaptatives Goldilocks.
   - Donjons hebdomadaires / mensuels + récompense perso (*temptation bundling*).
   - Épreuve de promotion de rang en cours (ex. `E → D` : 30 jours de saisie quotidienne).
   - **Revue hebdomadaire guidée** : formulaire 3 étapes (*Ce qui a marché*, *Ce qui a bloqué*, *Un ajustement à choisir*).

6. **Écran Réglages & Système (`/settings`)**
   - Gestion des identités cibles.
   - Paramètres des notifications locales (rappels habitudes, veille/jour/relance prêts) et sons *System Alert*.
   - **Export / Import JSON** complet (sauvegarde et transfert entre appareils).
   - Bouton *Charger les données de démo* / *Réinitialiser*.

---

## 4. Ordre des étapes de livraison

Chaque étape se termine par `npm test` et `npm run build` sans erreur, et attend ta validation avant de passer à la suivante.

| Étape | Périmètre | Livrables & Vérification |
| :--- | :--- | :--- |
| **1. Squelette** | Initialisation Vite + React + TS + Tailwind + Dexie + Zustand + Vitest + PWA | Thème sombre néon bleu/violet, shell responsive 5 onglets, 1er test Vitest + `npm run build` OK |
| **2. Noyau Gamification (TDD)** | Tests d'abord, puis implémentation pure TS (`xpEngine`, `streakEngine`, `goldilocksEngine`, `questEngine`, `moduleRegistry`) | Couverture unitaire complète des règles XP, rangs `E→S`, "ne jamais rater deux fois", Goldilocks |
| **3. Dexie + Comptes & Transactions** | Schéma Dexie v1, module Finances (`accounts`, `categories`, `transactions`, `recurringTransactions`), saisie 3 taps, calcul auto des soldes | Tests calcul de solde & formatage MGA, création/ajustement comptes, saisie rapide fonctionnelle |
| **4. Prêts, Dettes & Rappels** | `contacts`, `loans`, `loanRepayments`, remboursements partiels, générateur de relance 3 tons, service de notifications locales/web + snooze | Tests calcul reste dû & statuts (`active/partial/paid/overdue`), relances copiables |
| **5. Budgets, Épargne, Habitudes & Visualisations** | Budgets (alerte 80 %), épargne, 4 habitudes de départ, identités, donjons, épreuves de rang, revue hebdo, graphiques Recharts + heatmap | Parcours complet gamifié relié aux actions financières |
| **6. Export/Import, Démo, Sons & APK** | Export/Import JSON, seed démo réaliste (MGA), sons/animations *System Alert*, configuration Capacitor + guide build APK | App installable PWA + instructions web & génération APK Android |
