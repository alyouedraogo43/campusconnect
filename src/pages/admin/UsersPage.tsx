import { useState } from 'react';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input, Select } from '../../components/ui/Field';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { useAdminAction, useUsers } from '../../features/admin/hooks';
import { setUserActive, setUserRole } from '../../features/admin/service';
import { useAuth } from '../../features/auth/context';
import { errorMessage } from '../../lib/errors';
import type { Role } from '../../types/database';

const ROLE_LABELS: Record<Role, string> = { student: 'Étudiant', manager: 'Responsable', admin: 'Administrateur' };
const roleOptions = Object.entries(ROLE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>);

export function UsersPage() {
  const { profile, adminCampusId } = useAuth();
  const me = profile!.id;
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<Role | ''>('');
  const users = useUsers(search, role, adminCampusId);
  const action = useAdminAction('users', 'reports');

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-brand-dark">Utilisateurs et responsables</h1>
      <Card className="grid gap-3 sm:grid-cols-2">
        <Input label="Rechercher (nom ou e-mail)" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Select label="Rôle" value={role} onChange={(e) => setRole(e.target.value as Role | '')}>
          <option value="">Tous</option>
          {roleOptions}
        </Select>
      </Card>
      {action.isError && <Alert tone="error">{errorMessage(action.error)}</Alert>}
      {users.isPending ? (
        <Spinner />
      ) : !users.data ? (
        <LoadFailure message="Impossible de charger les utilisateurs." onRetry={() => void users.refetch()} />
      ) : users.data.length === 0 ? (
        <Card><p className="text-sm text-muted">Aucun compte ne correspond.</p></Card>
      ) : (
        <ul className="space-y-2">
          {users.data.map((user) => (
            <li key={user.id}>
              <Card className="grid items-end gap-3 sm:grid-cols-[1fr_12rem_9rem]">
                <div className="min-w-0 self-center">
                  <p className="font-semibold">{user.first_name} {user.last_name}</p>
                  <p className="text-sm break-all text-muted">{user.email}</p>
                  {!user.is_active && <p className="text-sm font-semibold text-danger">Compte désactivé</p>}
                  {user.id === me && <p className="text-xs text-muted">Votre compte (non modifiable ici)</p>}
                </div>
                <Select
                  label="Rôle"
                  value={user.user_roles?.role ?? 'student'}
                  disabled={user.id === me || action.isPending || (Boolean(adminCampusId) && user.user_roles?.role === 'admin')}
                  onChange={(e) => {
                    const next = e.target.value as Role;
                    if (window.confirm(`Donner le rôle « ${ROLE_LABELS[next]} » à ${user.email} ?`)) {
                      action.mutate(() => setUserRole(user.id, next));
                    }
                  }}
                >
                  {/* Seul l'administrateur général nomme un administrateur. */}
                  {Object.entries(ROLE_LABELS)
                    .filter(([value]) => !adminCampusId || value !== 'admin' || user.user_roles?.role === 'admin')
                    .map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </Select>
                <Button
                  variant="secondary"
                  disabled={user.id === me || action.isPending || (Boolean(adminCampusId) && user.user_roles?.role === 'admin')}
                  onClick={() => {
                    if (!user.is_active || window.confirm(`Désactiver le compte ${user.email} ?`)) {
                      action.mutate(() => setUserActive(user.id, !user.is_active));
                    }
                  }}
                >
                  {user.is_active ? 'Désactiver' : 'Réactiver'}
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      )}
      {users.data?.length === 50 && <p className="text-xs text-muted">50 premiers résultats : précisez la recherche.</p>}
    </div>
  );
}
