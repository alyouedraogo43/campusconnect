import { useState, type FormEvent } from 'react';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Field';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { useAdminAction, useReference } from '../../features/admin/hooks';
import { addReference, updateReference, type ReferenceTable } from '../../features/admin/service';
import { errorMessage } from '../../lib/errors';

const valid = (name: string) => name.trim().length >= 2 && name.trim().length <= 80;

export function ReferencePage({ table, title }: { table: ReferenceTable; title: string }) {
  const items = useReference(table);
  const action = useAdminAction('reference', 'categories', 'campuses', 'reports');
  const [name, setName] = useState('');

  function add(event: FormEvent) {
    event.preventDefault();
    if (valid(name)) action.mutate(() => addReference(table, name), { onSuccess: () => setName('') });
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-brand-dark">{title}</h1>
      <Card>
        <form onSubmit={add} className="flex flex-wrap items-end gap-2">
          <div className="min-w-48 flex-1">
            <Input label="Nouveau nom" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />
          </div>
          <Button type="submit" disabled={!valid(name) || action.isPending}>Ajouter</Button>
        </form>
      </Card>
      {action.isError && <Alert tone="error">{errorMessage(action.error)}</Alert>}
      {items.isPending ? (
        <Spinner />
      ) : !items.data ? (
        <LoadFailure message="Impossible de charger la liste." onRetry={() => void items.refetch()} />
      ) : (
        <ul className="space-y-2">
          {items.data.map((item) => (
            <li key={item.id}>
              <Card className="flex flex-wrap items-center justify-between gap-2 !p-3">
                <p className={item.is_active ? 'font-medium' : 'text-muted line-through'}>{item.name}</p>
                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    disabled={action.isPending}
                    onClick={() => {
                      const next = window.prompt('Nouveau nom', item.name);
                      if (next && valid(next)) action.mutate(() => updateReference(table, item.id, { name: next.trim() }));
                    }}
                  >
                    Renommer
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={action.isPending}
                    onClick={() => action.mutate(() => updateReference(table, item.id, { is_active: !item.is_active }))}
                  >
                    {item.is_active ? 'Désactiver' : 'Réactiver'}
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
