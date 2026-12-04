import { useState, type FormEvent } from 'react';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Field';
import { errorMessage } from '../../lib/errors';
import { useHelpAction } from './hooks';
import { flagContent, type Target } from './service';

/** Signalement d'un abus, avec motif. */
export function FlagButton({ target }: { target: Target }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('');
  const action = useHelpAction();

  if (action.isSuccess) return <Alert tone="success">Signalement transmis à l’administration.</Alert>;
  if (!open) {
    return (
      <button type="button" className="min-h-11 text-sm font-medium text-muted underline" onClick={() => setOpen(true)}>
        Signaler un abus
      </button>
    );
  }
  function send(event: FormEvent) {
    event.preventDefault();
    if (reason.trim().length >= 5) action.mutate(() => flagContent(target, reason.trim()));
  }
  return (
    <form onSubmit={send} className="w-full space-y-2">
      <Input label="Motif (5 caractères minimum)" value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} />
      {action.isError && <Alert tone="error">{errorMessage(action.error)}</Alert>}
      <div className="flex gap-2">
        <Button type="submit" loading={action.isPending} disabled={reason.trim().length < 5}>Envoyer</Button>
        <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Annuler</Button>
      </div>
    </form>
  );
}
