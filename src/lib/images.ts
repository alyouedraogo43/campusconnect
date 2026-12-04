export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SOURCE_BYTES = 15 * 1024 * 1024;

export class ImageError extends Error {}

/**
 * Redimensionne et réencode en JPEG dans le navigateur. Le passage par un canevas
 * retire les métadonnées (dont la position GPS) et applique l'orientation.
 */
export async function compressImage(file: File, maxSide: number, maxBytes: number): Promise<Blob> {
  if (!IMAGE_TYPES.includes(file.type)) throw new ImageError('Formats acceptés : JPEG, PNG ou WebP.');
  if (file.size > MAX_SOURCE_BYTES) throw new ImageError('Image trop lourde (15 Mo maximum).');

  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new ImageError('Cette image est illisible. Choisissez-en une autre.');
  });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new ImageError('Impossible de traiter l’image sur cet appareil.');
  context.fillStyle = '#fff'; // La transparence deviendrait noire en JPEG.
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  for (const quality of [0.82, 0.65, 0.5]) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));
    if (blob && blob.size <= maxBytes) return blob;
  }
  throw new ImageError('Impossible de réduire suffisamment cette image.');
}
