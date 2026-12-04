import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { UserRound } from 'lucide-react';
import { compressImage, IMAGE_TYPES, ImageError } from '../../lib/images';
import { errorMessage } from '../../lib/errors';
import type { ProfileRow } from '../../types/database';
import { fetchAvatarUrl, replaceAvatar } from './service';

export function AvatarField({ profile }: { profile: ProfileRow }) {
  const queryClient = useQueryClient();
  const url = useQuery({
    queryKey: ['avatar', profile.avatar_url],
    queryFn: () => fetchAvatarUrl(profile.avatar_url!),
    enabled: Boolean(profile.avatar_url),
    staleTime: 50 * 60_000,
  });
  const upload = useMutation({
    mutationFn: async (file: File) =>
      replaceAvatar(profile.id, await compressImage(file, 512, 1024 * 1024), profile.avatar_url),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['account', profile.id] }),
  });

  return (
    <div className="flex items-center gap-4">
      {url.data ? (
        <img src={url.data} alt="Votre photo de profil" className="size-16 rounded-full object-cover" />
      ) : (
        <span className="flex size-16 items-center justify-center rounded-full bg-brand-light text-brand">
          <UserRound className="size-8" aria-hidden />
        </span>
      )}
      <div>
        <label className="cursor-pointer text-sm font-semibold text-brand focus-within:underline">
          {upload.isPending ? 'Envoi en cours…' : 'Changer la photo (facultatif)'}
          <input
            type="file"
            accept={IMAGE_TYPES.join(',')}
            className="sr-only"
            disabled={upload.isPending}
            onChange={(e) => {
              const file = e.currentTarget.files?.[0];
              e.currentTarget.value = '';
              if (file) upload.mutate(file);
            }}
          />
        </label>
        {upload.isError && (
          <p role="alert" className="text-sm text-danger">
            {upload.error instanceof ImageError ? upload.error.message : errorMessage(upload.error)}
          </p>
        )}
        {upload.isSuccess && <p role="status" className="text-sm text-emerald-700">Photo mise à jour.</p>}
      </div>
    </div>
  );
}
