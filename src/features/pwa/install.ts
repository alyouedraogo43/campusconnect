import { useSyncExternalStore } from 'react';

// Événement propre à Chromium (Android, ordinateur) ; absent d'iOS et de Firefox.
type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

export type InstallState = 'installed' | 'available' | 'ios' | 'manual';

let promptEvent: InstallEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

// Écouté dès le démarrage : l'événement peut précéder l'affichage de la page d'installation.
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  promptEvent = event as InstallEvent;
  emit();
});
window.addEventListener('appinstalled', () => {
  installed = true;
  promptEvent = null;
  emit();
});

function snapshot(): InstallState {
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (installed || standalone) return 'installed';
  if (promptEvent) return 'available';
  // Un iPad récent se présente comme un Mac tactile.
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (/macintosh/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return ios ? 'ios' : 'manual';
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const useInstallState = () => useSyncExternalStore(subscribe, snapshot);

export async function promptInstall() {
  const event = promptEvent;
  if (!event) return;
  promptEvent = null; // Utilisable une seule fois.
  await event.prompt();
  await event.userChoice;
  emit();
}
