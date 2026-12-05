import { GraduationCap } from 'lucide-react';
import { Link } from 'react-router';

export function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2 text-xl font-extrabold ${light ? 'text-white' : 'text-brand-dark'}`}>
      <GraduationCap className={`size-8 ${light ? 'text-white' : 'text-brand'}`} aria-hidden />
      <span>
        UNB<span className={light ? 'text-white' : 'text-brand'}>-360</span>
      </span>
    </Link>
  );
}

export function UnofficialNotice() {
  return <p className="py-4 text-center text-xs text-muted">Projet de hackathon, non officiel.</p>;
}
