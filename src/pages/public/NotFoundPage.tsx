import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-3 p-4 text-center">
      <p className="text-4xl font-bold text-brand">404</p>
      <h1 className="text-xl font-semibold">Page introuvable</h1>
      <Link to="/" className="text-sm font-semibold text-brand">
        Retour à l’accueil
      </Link>
    </main>
  );
}
