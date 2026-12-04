import { Link } from 'react-router';

export function Brand() {
  return (
    <Link to="/" className="text-lg font-bold text-brand-dark">
      UNB<span className="text-brand">-360</span>
    </Link>
  );
}

export function UnofficialNotice() {
  return <p className="py-4 text-center text-xs text-muted">Projet de hackathon, non officiel.</p>;
}
