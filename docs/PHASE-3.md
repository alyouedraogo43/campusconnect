# Phase 3 : signalements côté étudiant

## Objectif
Créer un signalement avec photo, consulter la liste, le détail et l'historique. Ajouter la photo de profil.

## Fichiers concernés
| Chemin | Rôle |
| --- | --- |
| `supabase/migrations/20261203000500_report_client_id.sql` | Identifiant fourni par le téléphone |
| `src/features/reports/` | Validation, brouillon, accès aux données, composants |
| `src/pages/student/` | Accueil, nouveau signalement, liste, détail |
| `src/lib/images.ts` | Compression des photos |
| `src/features/profile/AvatarField.tsx` | Photo de profil |
| `src/lib/errors.ts` | Déplacé depuis `features/auth` car partagé |

## Choix techniques
- Photos réencodées par le navigateur (canevas), à la place de `browser-image-compression` :
  dépendance non mise à jour depuis 2023 et inutile ici. 1600 px maximum, JPEG, 2 Mo.
- Chaque saisie a un identifiant fixe : après une coupure, renvoyer ne crée pas de doublon.
- Brouillon texte par utilisateur, effacé à l'envoi et à la déconnexion.
- Photos lues par URL signée valable une heure.

## Commandes
```bash
npx supabase@3 db push     # applique la nouvelle migration
npm ci && npm run build && npm run lint && npm test && npm run test:db
```

## Procédure de test (sur le vrai projet, depuis un téléphone)
| Test | Résultat attendu |
| --- | --- |
| Créer « Indisponibilité des repas » à Nasso avec photo | Référence `UNB-2026-…`, statut En attente |
| Ouvrir le détail | Photo visible, historique « Signalement créé » |
| Couper le réseau puis envoyer, rétablir, renvoyer | Message d'erreur, puis un seul signalement |
| Se connecter avec un autre étudiant et ouvrir la même adresse | « Signalement introuvable » |
| Télécharger la photo depuis Supabase Storage | Aucune position GPS dans ses informations |
| Envoyer un PDF renommé directement à l'API de stockage | Refusé par le bucket |
| Changer la photo de profil | Nouvelle photo visible après rechargement |

## Vérifié / non vérifié
Vérifié : build, lint, 11 tests unitaires, 59 vérifications de permissions (PostgreSQL 16, Supabase simulé),
24 vérifications du parcours signalement et 34 de la phase 2 dans Chromium à 360 px avec API simulée.

Non vérifié : tout échange avec un vrai projet Supabase (requêtes, stockage, URL signées),
Safari sur iPhone, appareil Android réel, photos HEIC (refusées si le téléphone les fournit telles quelles).

## Risques
- Les types de `src/types/database.ts` sont écrits à la main : les régénérer après `db push`.
- La porte de validation « un signalement réel depuis un téléphone » reste ouverte.

## Reporté en phase 4
Traitement par les responsables, tableau d'administration, notifications, statistiques, annonces.
