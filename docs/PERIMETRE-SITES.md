# Profils par rôle et périmètre par site

1. Appliquer `supabase/migrations/20261204000700_admin_site_scope.sql` (SQL Editor), **avant** de mettre à jour le code.
2. `user_roles.campus_id` vide = administrateur général ; renseigné = administrateur de ce site.
3. Un administrateur de site voit les dossiers, statistiques et comptes de son site (plus les personnes liées à un
   dossier du site). Les annonces restent communes. Sites et catégories : administrateur général seulement.
4. Seul l'administrateur général nomme un administrateur ; depuis l'application, celui-ci est limité au site de son profil.

Vérifié : 77 vérifications de permissions sur base locale simulée, parcours Chromium avec API simulée.
Non vérifié : sur un vrai projet Supabase.
