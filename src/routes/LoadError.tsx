import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';

export function LoadError() {
  return (
    <main className="mx-auto max-w-md space-y-3 p-6">
      <Alert tone="error">La page n’a pas pu être chargée. Vérifiez votre connexion.</Alert>
      <Button onClick={() => window.location.reload()}>Réessayer</Button>
    </main>
  );
}
