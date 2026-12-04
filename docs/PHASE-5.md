# Phase 5, tranche 1 : PWA et Paramètres

## Objectif
Application installable, fichiers statiques en cache, état hors ligne annoncé, page Paramètres.

## Fichiers
| Chemin | Rôle |
| --- | --- |
| `vite.config.ts` | Manifest et service worker (`vite-plugin-pwa`) |
| `public/*.png`, `scripts/make-icons.mjs` | Icônes (le script demande Playwright, non inclus) |
| `src/features/pwa/` | Invite d'installation, bandeau hors ligne, mise à jour |
| `src/pages/public/InstallPage.tsx` | Écran d'installation (`/installer`) |
| `src/pages/shared/SettingsPage.tsx` | Paramètres (`/parametres`), tous les rôles |

## Choix techniques
- Seuls les fichiers du site sont mis en cache (environ 915 Ko non compressés au premier passage).
  Aucune réponse de Supabase : pas de données personnelles gardées sur un téléphone partagé.
- Hors ligne, l'application s'ouvre mais ne charge et n'envoie rien. Elle le dit.
- Mise à jour proposée par un bouton, jamais imposée pendant une saisie.
- `package.json` force `glob` 14 sous `workbox-build` : les versions 9 à 13.0.7 ont des alertes `npm audit`.
  Retirer ce forçage quand `workbox-build` aura été mis à jour.

## Commandes
```bash
npm ci && npm run build && npm run preview
```
Le service worker n'est pas actif avec `npm run dev`.

## Test sur téléphone (après déploiement HTTPS)
| Action | Résultat attendu |
| --- | --- |
| Android, Chrome : ouvrir `/installer` | Bouton « Installer l'application » ou instructions |
| iPhone, Safari : ouvrir `/installer` | Instructions « Partager » |
| Ouvrir depuis l'écran d'accueil | Plein écran, icône « 360 » |
| Mode avion puis relancer | Bandeau hors ligne, pas de page blanche |
| Redéployer puis rouvrir | « Une nouvelle version est disponible » |

## Vérifié / non vérifié
Vérifié dans Chromium : manifest, icônes, service worker, contenu du cache, hors ligne, mise à jour,
page Paramètres. L'invite d'installation et l'iPhone sont **simulés**.
Non vérifié : installation réelle sur Android et iPhone, déploiement Vercel.

## Reste (phase 5, tranche 2)
Groupes de révision, entraide et modération, ressources, opportunités.
