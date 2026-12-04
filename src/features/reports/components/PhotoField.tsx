import { Camera, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { compressImage, IMAGE_TYPES, ImageError } from '../../../lib/images';
import type { Photo } from '../service';

type Props = { photo: Photo | null; onChange: (photo: Photo | null) => void; onBusy: (busy: boolean) => void };

export function PhotoField({ photo, onChange, onBusy }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!photo) return;
    const url = URL.createObjectURL(photo.blob);
    setPreview(url);
    return () => {
      URL.revokeObjectURL(url);
      setPreview(null);
    };
  }, [photo]);

  async function select(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = ''; // Permet de resélectionner le même fichier.
    if (!file) return;
    setError(null);
    onBusy(true);
    try {
      onChange({ blob: await compressImage(file, 1600, 2 * 1024 * 1024), token: crypto.randomUUID().slice(0, 8) });
    } catch (e) {
      setError(e instanceof ImageError ? e.message : 'Impossible de traiter cette image.');
    } finally {
      onBusy(false);
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">Photo (facultative)</p>
      {preview ? (
        <div>
          <img src={preview} alt="Aperçu de la photo choisie" className="max-h-60 rounded-lg border border-slate-200" />
          <button type="button" onClick={() => onChange(null)} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-danger">
            <X className="size-4" aria-hidden />
            Retirer la photo
          </button>
        </div>
      ) : (
        <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white p-4 text-sm font-semibold text-brand focus-within:outline-2 focus-within:outline-brand hover:bg-brand-light">
          <Camera className="size-5" aria-hidden />
          Ajouter une photo
          <input type="file" accept={IMAGE_TYPES.join(',')} className="sr-only" onChange={(e) => void select(e.currentTarget)} />
        </label>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
      <p className="text-xs text-muted">Évitez de photographier des personnes identifiables.</p>
    </div>
  );
}
