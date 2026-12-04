# Phase 2 : infrastructure et authentification

## Objectif
Projet initialisé, base sécurisée, inscription, connexion, mot de passe, profil, routes par rôle.

## Fichiers concernés
| Chemin | Rôle |
| --- | --- |
| `supabase/migrations/20261203000100_schema.sql` | 8 tables du noyau, sites et catégories |
| `supabase/migrations/20261203000200_functions.sql` | Inscription, statuts, affectation, rôles |
| `supabase/migrations/20261203000300_security.sql` | Droits (GRANT) et politiques RLS |
| `supabase/migrations/20261203000400_storage.sql` | Espaces de fichiers et politiques |
| `supabase/tests/`, `scripts/test-db.sh` | Tests de permissions |
| `src/features/auth/`, `src/features/profile/` | Logique métier |
| `src/pages/`, `src/routes/`, `src/components/` | Interface |

## Choix techniques
- Les statuts, l'affectation et les rôles passent uniquement par des fonctions SQL.
- Un responsable obtient les noms via `report_people`, jamais le profil complet d'un étudiant.
- Limite de 10 signalements par étudiant sur 24 heures.
- `src/types/database.ts` est écrit à la main : le régénérer une fois le projet Supabase créé.
- Niveaux proposés : L1, L2, L3, M1, M2, Doctorat. La filière est saisie librement.

## Commandes de mise en ligne
1. Créer un projet sur supabase.com.
2. Appliquer les migrations :
   ```bash
   npx supabase@3 init        # une seule fois, conserve le dossier migrations
   npx supabase@3 login
   npx supabase@3 link --project-ref <identifiant>
   npx supabase@3 db push
   ```
3. Supabase > Authentication > URL Configuration : définir l'URL du site et ajouter
   `https://<site>/connexion`, `https://<site>/reinitialisation`,
   `http://localhost:5173/connexion`, `http://localhost:5173/reinitialisation`.
4. Supabase > Authentication > Emails > SMTP : configurer un fournisseur (Brevo, par exemple)
   avec une adresse d'expéditeur de votre domaine vérifié (SPF, DKIM). Garder la confirmation d'e-mail activée.
   Longueur minimale du mot de passe : 8.
5. Vercel : importer le dépôt, ajouter les deux variables d'environnement, déployer.
6. Premier administrateur : s'inscrire normalement, puis dans Supabase > SQL Editor :
   ```sql
   update public.user_roles set role = 'admin'
   where user_id = (select id from public.profiles where email = 'vous@exemple.com');
   ```
   Pour un responsable avant l'écran d'administration : même requête avec `role = 'manager'`.

Ne jamais exécuter `supabase/tests/local_stubs.sql` sur Supabase.

## Procédure de test après mise en ligne
| Test | Résultat attendu |
| --- | --- |
| Inscription avec une adresse hors équipe | E-mail reçu, connexion possible après confirmation |
| Mot de passe oublié | Lien reçu, nouveau mot de passe accepté |
| Étudiant ouvre `/admin` | Renvoyé vers `/etudiant` |
| Modification du profil puis rechargement | Valeurs conservées |
| Compte avec `is_active = false` | Message « compte désactivé » |
| Supabase > Advisors > Security | Examiner chaque alerte ; les fonctions `security definer` appelables sont volontaires et contrôlent le rôle |

## Vérifié / non vérifié
Vérifié le 3 décembre 2026 : build, lint, 6 tests unitaires, 58 vérifications de permissions sur PostgreSQL 16
(authentification et stockage Supabase simulés), 34 vérifications de parcours dans Chromium à 360 px
avec une API Supabase simulée.

Non vérifié : migrations sur un vrai projet Supabase, envoi des e-mails, limites de taille et de type
du stockage, déploiement Vercel, iPhone et Android réels.

## Risques
- Une migration peut se comporter différemment sur Supabase (schémas `auth` et `storage`) : l'appliquer tôt.
- Script principal d'environ 170 Ko compressés : à surveiller sur réseau lent.

## Reporté
Photo de profil (avec la compression des photos, phase 3), PWA et page Paramètres (phase 5),
tables de la communauté, des ressources et des opportunités (phase 5).
