import { Link } from 'react-router';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { useHelpAction, useOpenFlags, usePosts } from '../../features/help/hooks';
import { moderate, type Target } from '../../features/help/service';
import { errorMessage } from '../../lib/errors';
import { formatDate } from '../../lib/format';

export function ModerationPage() {
  const flags = useOpenFlags();
  const posts = usePosts('', '');
  const action = useHelpAction();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-brand-dark">Modération de l’entraide</h1>
      {action.isError && <Alert tone="error">{errorMessage(action.error)}</Alert>}
      <h2 className="font-semibold">Contenus signalés</h2>
      {flags.isPending ? (
        <Spinner />
      ) : !flags.data ? (
        <LoadFailure message="Impossible de charger les signalements." onRetry={() => void flags.refetch()} />
      ) : flags.data.length === 0 ? (
        <Card><p className="text-sm text-muted">Aucun signalement à traiter.</p></Card>
      ) : (
        <ul className="space-y-2">
          {flags.data.map((flag) => {
            const target: Target = flag.post_id ? { post_id: flag.post_id } : { reply_id: flag.reply_id! };
            const item = flag.help_posts ?? flag.help_replies;
            const postId = flag.post_id ?? flag.help_replies?.post_id;
            return (
              <li key={flag.id}>
                <Card className="space-y-2">
                  <p className="text-sm font-semibold text-danger break-words">Motif : {flag.reason}</p>
                  <p className="text-sm break-words">{item?.content ?? 'Contenu indisponible'}</p>
                  <p className="text-xs text-muted">{item?.author_name} · signalé le {formatDate(flag.created_at)}</p>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button disabled={action.isPending} onClick={() => action.mutate(() => moderate(target, true))}>Masquer</Button>
                    <Button variant="secondary" disabled={action.isPending} onClick={() => action.mutate(() => moderate(target, false))}>Conserver</Button>
                    {postId && <Link to={`/admin/moderation/${postId}`} className="inline-flex min-h-11 items-center text-sm font-medium text-brand">Voir la discussion</Link>}
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
      <h2 className="font-semibold">Publications récentes</h2>
      {posts.isPending ? (
        <Spinner />
      ) : !posts.data ? (
        <LoadFailure message="Impossible de charger les publications." onRetry={() => void posts.refetch()} />
      ) : posts.data.length === 0 ? (
        <Card><p className="text-sm text-muted">Aucune publication.</p></Card>
      ) : (
        <ul className="space-y-2">
          {posts.data.map((post) => (
            <li key={post.id}>
              <Link to={`/admin/moderation/${post.id}`} className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-brand">
                <h3 className="font-semibold break-words">{post.title}</h3>
                <p className="text-xs text-muted">{post.author_name} · {formatDate(post.created_at)}{post.is_hidden && ' · Masquée'}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
