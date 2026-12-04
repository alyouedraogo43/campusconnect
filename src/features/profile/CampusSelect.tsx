import type { Ref, SelectHTMLAttributes } from 'react';
import { Select } from '../../components/ui/Field';
import { useCampuses } from './hooks';

type Props = SelectHTMLAttributes<HTMLSelectElement> & { error?: string; ref?: Ref<HTMLSelectElement> };

export function CampusSelect({ error, ...props }: Props) {
  const { data, isError, isPending, refetch } = useCampuses();
  // Le champ n'est monté qu'une fois les options connues, pour conserver la valeur enregistrée.
  if (isPending) return <p className="text-sm text-muted">Chargement des sites…</p>;
  if (isError) {
    return (
      <p className="text-sm text-danger">
        Impossible de charger les sites.{' '}
        <button type="button" className="font-semibold underline" onClick={() => void refetch()}>
          Réessayer
        </button>
      </p>
    );
  }
  return (
    <Select label="Site universitaire" error={error} {...props}>
      <option value="">Choisir…</option>
      {data.map((campus) => (
        <option key={campus.id} value={campus.id}>
          {campus.name}
        </option>
      ))}
    </Select>
  );
}
