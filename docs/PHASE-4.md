# Phase 4 : traitement et administration

## Objectif
Tableau de bord, filtres, affectation, statuts, notifications, statistiques, annonces et gestion.

## Fichiers concernés
| Chemin | Rôle |
| --- | --- |
| `supabase/migrations/20261203000600_admin_stats.sql` | Statistiques calculées en base |
| `supabase/seed.sql` | Deux annonces fictives de démonstration |
| `src/features/{admin,announcements,notifications}/` | Logique métier |
| `src/features/reports/components/{ReportActions,ReportTable}.tsx` | Traitement et tableau |
| `src/pages/{admin,manager,shared}/` | Écrans |
| `src/pages/student/NotificationsPage.tsx` | Notifications |

`ReportDetailPage` est devenue commune aux trois rôles ; `DashboardPage` (provisoire) est supprimée.

## Choix techniques
- Graphiques en HTML/CSS, à la place de `recharts` : valeurs écrites et aucun poids ajouté.
- Statistiques sur la page d'accueil de l'administration (pas de page séparée).
- « Gestion des responsables » : page Utilisateurs, filtrée sur le rôle Responsable.
- Notifications dans l'application, relues chaque minute. Ni e-mail ni push.
- Taux de résolution : résolus ÷ signalements non rejetés.
- Annonces : 50 plus récentes. Images publiques : n'y mettre rien de confidentiel.

## Commandes
```bash
npx supabase@3 db push
npm ci && npm run build && npm run lint && npm test && npm run test:db
```
Annonces de démonstration : exécuter `supabase/seed.sql` dans le SQL Editor.

## Procédure de test (vrai projet)
Préparer trois comptes : étudiant, responsable, administrateur (rôles via la page Utilisateurs
après création du premier administrateur, voir PHASE-2).

| Scène | Action | Résultat attendu |
| --- | --- | --- |
| 1 | L'étudiant ouvre Annonces | Annonces publiées seulement |
| 2 | Il crée « Indisponibilité des repas » (Restauration, Nasso) | Référence affichée |
| 3 | L'administrateur ouvre le dossier et l'affecte | Noms de l'auteur et du responsable |
| 4 | Le responsable prend en charge, puis résout avec commentaire | Historique complet |
| 5 | L'étudiant ouvre la cloche | Deux notifications, statut Résolu |
| 6 | L'administrateur ouvre l'accueil | Compteurs conformes à la base |

Vérifier aussi : filtres (surtout par période), publication d'une annonce avec image,
suppression d'un brouillon, désactivation d'un compte.

## Vérifié / non vérifié
Vérifié : build, lint, 14 tests unitaires, 64 vérifications de permissions (PostgreSQL 16, Supabase simulé),
89 vérifications dans Chromium avec API simulée (34 authentification, 24 signalement, 31 traitement).

Non vérifié : les requêtes contre l'API réelle de Supabase (en particulier les jointures
auteur/responsable, la recherche d'utilisateurs et les filtres), le stockage, les e-mails,
le déploiement, les téléphones réels.

## Risques
- L'API simulée reproduit ce que le frontend attend : une erreur de syntaxe de requête
  n'apparaîtrait qu'avec le vrai Supabase.

## Reste à faire (phase 5)
PWA, page Paramètres, groupes de révision, entraide et modération, ressources, opportunités.
