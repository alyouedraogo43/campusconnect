import { WifiOff } from 'lucide-react';
import { useSyncExternalStore } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { Button } from '../../components/ui/Button';

function subscribe(listener: () => void) {
  window.addEventListener('online', listener);
  window.addEventListener('offline', listener);
  return () => {
    window.removeEventListener('online', listener);
    window.removeEventListener('offline', listener);
  };
}

/** Bandeau hors ligne et proposition de mise à jour, communs à toute l'application. */
export function PwaStatus() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine);
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  return (
    <>
      {!online && (
        <div role="status" className="flex items-start gap-2 border-b border-amber-300 bg-amber-50 px-4 py-2 text-sm text-ink">
          <WifiOff className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>Vous êtes hors ligne. Rien ne peut être chargé ni envoyé tant que la connexion n’est pas revenue.</p>
        </div>
      )}
      {needRefresh && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-brand-light px-4 py-2 text-sm">
          <p>Une nouvelle version est disponible.</p>
          <Button variant="secondary" onClick={() => void updateServiceWorker(true)}>
            Mettre à jour
          </Button>
        </div>
      )}
    </>
  );
}
