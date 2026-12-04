import { useState } from 'react';
import { Alert } from '../../../components/ui/Alert';
import { Button } from '../../../components/ui/Button';
import { Card } from '../../../components/ui/Card';
import { Select, Textarea } from '../../../components/ui/Field';
import { errorMessage } from '../../../lib/errors';
import type { ReportRow, Role } from '../../../types/database';
import { useManagers } from '../../admin/hooks';
import { useReportAction } from '../hooks';
import { addComment, assignReport, changeStatus } from '../service';
import { allowedTransitions } from '../status';

export function ReportActions({ report, role }: { report: ReportRow; role: Exclude<Role, 'student'> }) {
  const action = useReportAction();
  const managers = useManagers(role === 'admin');
  const [comment, setComment] = useState('');
  const [missing, setMissing] = useState(false);
  const closed = report.status === 'resolved' || report.status === 'rejected';

  function run(task: () => Promise<void>, needsComment: boolean) {
    if (needsComment && !comment.trim()) {
      action.reset(); // Efface le message de l’action précédente.
      return setMissing(true);
    }
    setMissing(false);
    action.mutate(task, { onSuccess: () => setComment('') });
  }

  return (
    <Card className="space-y-4">
      <h2 className="font-semibold">Traitement</h2>
      {role === 'admin' &&
        (managers.data ? (
          <Select
            label="Responsable affecté"
            value={report.assigned_to ?? ''}
            disabled={closed || action.isPending}
            onChange={(e) => {
              const managerId = e.target.value || null;
              action.mutate(() => assignReport(report.id, managerId));
            }}
          >
            <option value="">Non affecté</option>
            {managers.data.map((m) => (
              <option key={m.user_id} value={m.user_id}>
                {m.profiles?.first_name} {m.profiles?.last_name}
              </option>
            ))}
          </Select>
        ) : (
          <p className="text-sm text-muted">{managers.isError ? 'Responsables indisponibles.' : 'Chargement des responsables…'}</p>
        ))}
      <Textarea
        label="Commentaire ou action menée (visible par l’étudiant)"
        value={comment}
        maxLength={1000}
        onChange={(e) => setComment(e.target.value)}
        error={missing ? 'Un commentaire est obligatoire pour cette action.' : undefined}
      />
      <div className="flex flex-wrap gap-2">
        {allowedTransitions(role, report.status).map((t) => (
          <Button
            key={t.to}
            variant={t.to === 'rejected' ? 'secondary' : 'primary'}
            disabled={action.isPending}
            onClick={() => run(() => changeStatus(report.id, t.to, comment), t.commentRequired)}
          >
            {t.label}
          </Button>
        ))}
        <Button variant="secondary" disabled={action.isPending} onClick={() => run(() => addComment(report.id, comment), true)}>
          Ajouter le commentaire
        </Button>
      </div>
      {action.isPending && <p role="status" className="text-sm text-muted">Enregistrement…</p>}
      {action.isError && <Alert tone="error">{errorMessage(action.error)}</Alert>}
      {action.isSuccess && <Alert tone="success">Dossier mis à jour.</Alert>}
    </Card>
  );
}
