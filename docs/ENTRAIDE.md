# Entraide étudiante

1. Appliquer `supabase/migrations/20261204000800_help.sql` (après 000700) dans le SQL Editor, puis mettre à jour le code.
2. Étudiants : publier (3 par 24 h), répondre (20 par 24 h), chercher par texte et catégorie, retirer, signaler un abus.
3. Administration : Gestion > Modération de l'entraide. Un administrateur de site modère les contenus des auteurs de son site.
4. Les auteurs apparaissent sous la forme « Prénom N. ». Les responsables n'ont pas accès à l'entraide.
5. Un contenu retiré par son auteur reste en base (limites et modération).

Test : publier avec un compte étudiant, répondre et signaler avec un second, masquer avec l'administrateur.
Vérifié sur base locale simulée et API simulée ; non vérifié sur un vrai projet Supabase.
