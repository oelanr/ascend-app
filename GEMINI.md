# Ascend : application personnelle de gestion de vie gamifiée

Tu es un lead développeur full-stack. Construis "Ascend", une application
personnelle de gestion de vie gamifiée façon "Solo Leveling" (le Système,
rangs E→S, quêtes, XP, stats), dont la conception comportementale repose
sur "Atomic Habits" (James Clear) et les principes de "Gamify Your Life".
Je suis le seul utilisateur. Il n'y a pas encore de code : le projet part de zéro.

Périmètre actuel : module FINANCES uniquement. L'architecture doit permettre
d'ajouter d'autres modules plus tard (santé, études, journal).

## Stack
- Web : React + TypeScript + Vite, installable en PWA
- Cibles : Android (APK via Capacitor, avec notifications locales) et
  navigateur PC ; UI responsive, mobile-first
- Stockage local-first : IndexedDB via Dexie, aucun compte requis
- État : Zustand ; style : Tailwind CSS ; graphiques : Recharts
- Tests : Vitest
- Export/import JSON des données dès le MVP (pour passer d'un appareil à
  l'autre) ; architecture prête pour une synchronisation cloud future
- Le moteur XP/niveaux/streaks/quêtes est du TypeScript pur, indépendant
  de l'UI, couvert par des tests unitaires
- Migrations Dexie versionnées : ne jamais modifier le schéma de façon à
  risquer la perte de données

## Principes comportementaux (contraintes de conception)
1. Évident : l'écran d'accueil affiche 3 quêtes du jour maximum. Chaque
   habitude a un déclencheur : "Après [habitude existante], à [lieu/heure],
   je fais [action]", avec notification associée.
2. Attirant : animations et sons "System Alert", temptation bundling (je
   définis une récompense perso débloquée après une quête ou un donjon).
3. Facile : chaque habitude a une version complète ET une "version
   2 minutes". Valider la version mini compte et donne un peu d'XP.
   Saisie en 3 taps maximum.
4. Satisfaisant : feedback immédiat à chaque validation, barre d'XP animée,
   calendrier de suivi visuel (heatmap).
5. Identité : je choisis des identités cibles (ex. "Je suis quelqu'un qui
   maîtrise son argent"). Chaque habitude est rattachée à une identité ;
   chaque validation est un "vote" pour elle (compteur affiché). Titres et
   rangs reflètent ces identités.
6. "Ne jamais rater deux fois" : un jour manqué ne casse pas le streak,
   deux jours consécutifs si. Pénalité d'XP douce, jamais punitive.
7. Difficulté adaptative (Goldilocks) : habitude réussie à plus de 90 %
   sur 2 semaines → proposer d'augmenter la difficulté ; moins de 40 % →
   proposer de la réduire.
8. Revue hebdomadaire guidée : bilan (ce qui a marché, ce qui a bloqué,
   un ajustement à choisir).

## Noyau gamification
- Profil Chasseur : niveau, XP, rang (E, D, C, B, A, S), titre
- Stats : RICHESSE et DISCIPLINE actives ; VITALITÉ, FORCE, CONNAISSANCE
  présentes mais verrouillées jusqu'aux futurs modules
- Quêtes quotidiennes (habitudes) + donjons hebdo/mensuels (objectifs
  plus gros)
- Épreuves de promotion de rang (ex. passer E→D = tenir 30 jours de
  saisie quotidienne des dépenses)
- Fenêtre de statut centrale ; thème sombre néon bleu/violet, style
  fenêtre holographique

## Module FINANCES
Devise par défaut : Ariary (MGA), formatage avec séparateurs de milliers.

### Comptes et transactions
- Comptes multiples : cash, MVola, Orange Money, Airtel Money, banque
- Saisie rapide d'une dépense, d'un revenu ou d'un transfert entre comptes
  (3 taps maximum)
- Catégories personnalisables ; tag "besoin" / "envie" pour repérer les
  dépenses impulsives
- Transactions récurrentes (loyer, abonnements, internet...)
- Le solde de chaque compte est calculé automatiquement à partir des
  transactions, jamais saisi à la main ; un écart avec la réalité se
  corrige via une transaction d'ajustement

### Budgets et épargne
- Budgets mensuels par catégorie, avec barre de progression et alerte à 80 %
- Objectifs d'épargne avec progression visuelle

### Prêts : les gens qui m'empruntent de l'argent (important)
- Fiche par emprunteur : nom, téléphone, note libre
- Chaque prêt : montant, compte d'origine, date du prêt, date de
  remboursement prévue (optionnelle), motif, statut (en cours / partiel /
  remboursé / en retard)
- Remboursements partiels enregistrables ; reste dû calculé automatiquement
- Rappels pour moi : notification la veille et le jour de l'échéance, puis
  relance périodique réglable (ex. tous les 3 jours) tant que le prêt est
  en retard ; possibilité de reporter un rappel ("snooze") ou de modifier
  l'échéance
- Pour chaque prêt en retard, un bouton qui génère un message de relance
  poli, prêt à copier (WhatsApp/SMS), avec le montant restant dû ; trois
  tons au choix (amical, neutre, ferme)
- Vue d'ensemble : total prêté, total encore dû, liste triée par urgence,
  historique par personne
- Distinguer ce que je prête (créances) de ce que je dois (dettes), avec
  le même fonctionnement de rappels pour mes propres dettes

### Habitudes de départ (finances)
1. Saisie : "Noter mes entrées/sorties du jour, par catégorie"
   - Version 2 min : noter une seule transaction
   - Déclencheur : chaque soir. XP en DISCIPLINE
2. Épargne : "Mettre de côté un montant fixe quand je reçois de l'argent"
   - Version 2 min : transférer le montant minimum défini
   - XP en RICHESSE
3. Solde : "Vérifier mon solde et le réconcilier avec mes comptes réels"
   - Version 2 min : consulter le solde
   - Déclencheur : chaque dimanche. XP en DISCIPLINE
4. Prêts : "Faire le point sur mes prêts"
   - Version 2 min : ouvrir la liste des prêts en retard
   - Déclencheur : chaque semaine
   - Récupérer un prêt donne de l'XP en RICHESSE
Les déclencheurs, montants et jours sont modifiables dans les réglages.

### Visualisation
- Dépenses par catégorie, évolution du solde, comparaison mensuelle,
  heatmap de saisie

## Extensibilité
Chaque module est un dossier isolé qui s'enregistre auprès du moteur
quêtes/XP/habitudes/notifications via une interface commune.

## Règles de travail (à respecter en permanence)
- Ne fais qu'une étape à la fois et attends ma validation avant la suivante.
- Lance toujours `npm test` et `npm run build` après chaque modification et
  corrige les erreurs avant de me répondre.
- Écris les tests du moteur XP/streaks avant son implémentation.
- Ne modifie pas le schéma de base de données sans me le signaler.
- Pose-moi des questions si un point est ambigu plutôt que de supposer.

## Ordre de livraison
0. Plan d'implémentation : architecture des dossiers, schéma Dexie, liste
   des écrans, ordre des étapes. Ne code rien avant ma validation.
1. Squelette : Vite + React + TS + Tailwind + Dexie + Zustand + Vitest,
   avec build et tests qui passent.
2. Moteur XP, niveaux, rangs, streaks (TypeScript pur + tests).
3. Comptes et transactions.
4. Prêts avec rappels.
5. Budgets, épargne, habitudes et identités.
6. Export/import JSON, puis Capacitor et génération de l'APK.
Fournis des données de démo et les instructions pour lancer l'app en web
et générer l'APK.
