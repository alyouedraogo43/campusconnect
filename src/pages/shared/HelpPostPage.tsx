import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useParams } from 'react-router';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Textarea } from '../../components/ui/Field';
import { LoadFailure } from '../../components/ui/LoadFailure';
import { Spinner } from '../../components/ui/Spinner';
import { useAuth } from '../../features/auth/context';
import { FlagButton } from '../../features/help/FlagButton';
import { useHelpAction, usePost } from '../../features/help/hooks';
import { HELP_LABELS, replySchema, type ReplyValues } from '../../features/help/schema';
import { createReply, moderate, removeMine, type Target } from '../../features/help/service';
import { errorMessage } from '../../lib/errors';
import { formatDateTime } from '../../lib/format';

type Content = { author_id: string; author_name: string; content: string; created_at: string; is_hidden: boolean; deleted_at: string | null };

function Message({ item, target }: { item: Content; target: Target }) {
  const { profile, role } = useAuth();
  const action = useHelpAction();
  const mine = item.author_id === profile!.id;
  return (
    <>
      <p className="text-sm whitespace-pre-wrap break-words">{item.content}</p>
      <p className="mt-2 text-xs text-muted">{item.author_name} · {formatDateTime(item.created_at)}</p>
      {item.is_hidden && <p className="text-xs font-semibold text-danger">Masqué par la modération</p>}
      {item.deleted_at && <p className="text-xs font-semibold text-muted">Retiré par son auteur</p>}
      <div className="mt-1 flex flex-wrap items-center gap-2">
        {role === 'admin' && (
          <Button variant="secondary" loading={action.isPending} onClick={() => action.mutate(() => moderate(target, !item.is_hidden))}>
            {item.is_hidden ? 'Rétablir' : 'Masquer'}
          </Button>
        )}
        {role === 'student' && mine && !item.deleted_at && (
          <button
            type="button"
            className="min-h-11 text-sm font-medium text-muted underline"
            disabled={action.isPending}
            onClick={() => window.confirm('Retirer ce message ?') && action.mutate(() => removeMine(target))}
          >
            Retirer
          </button>
        )}
        {role === 'student' && !mine && <FlagButton target={target} />}
      </div>
      {action.isError && <Alert tone="error">{errorMessage(action.error)}</Alert>}
    </>
  );
}

function ReplyForm({ postId }: { postId: string }) {
  const action = useHelpAction();
  const [id, setId] = useState(() => crypto.randomUUID());
  const { register, handleSubmit, reset, formState: { errors } } = useForm<ReplyValues>({ resolver: zodResolver(replySchema) });
  const send = handleSubmit(({ content }) =>
    action.mutate(() => createReply(id, postId, content), {
      onSuccess: () => {
        reset({ content: '' });
        setId(crypto.randomUUID());
      },
    }),
  );
  return (
    <form onSubmit={send} noValidate className="space-y-2">
      <Textarea label="Votre réponse" rows={3} error={errors.content?.message} {...register('content')} />
      {action.isError && <Alert tone="error">{errorMessage(action.error)}</Alert>}
      <Button type="submit" loading={action.isPending}>Répondre</Button>
    </form>
  );
}

export function HelpPostPage() {
  const { id } = useParams();
  const { role } = useAuth();
  const query = usePost(id!);
  const back = role === 'admin' ? '/admin/moderation' : '/etudiant/entraide';

  if (query.isPending) return <Spinner />;
  if (!query.data) return <LoadFailure message="Impossible de charger la publication." onRetry={() => void query.refetch()} />;
  const { post, replies } = query.data;

  return (
    <div className="space-y-4">
      <Link to={back} className="inline-flex min-h-11 items-center text-sm font-medium text-brand">← Retour</Link>
      {!post || (post.deleted_at && role !== 'admin') ? (
        <Card><p className="text-sm text-muted">Cette publication n’est plus disponible.</p></Card>
      ) : (
        <>
          <Card>
            <p className="text-xs font-semibold text-brand">{HELP_LABELS[post.category]}</p>
            <h1 className="mb-2 text-xl font-bold break-words">{post.title}</h1>
            <Message item={post} target={{ post_id: post.id }} />
          </Card>
          <h2 className="font-semibold">Réponses ({replies.length})</h2>
          {replies.map((reply) => (
            <Card key={reply.id}>
              <Message item={reply} target={{ reply_id: reply.id }} />
            </Card>
          ))}
          {role === 'student' && !post.is_hidden && <ReplyForm postId={post.id} />}
        </>
      )}
    </div>
  );
}
