import { Observable, concat, defaultIfEmpty, last, tap } from 'rxjs';
import { ApiClient } from '../../../../../core/api';
import { ProductImageDto } from '../../../../../shared/contracts';

/** Cambios de fotos pendientes: no se aplican hasta guardar la prenda. */
export interface PhotoChanges {
  /** Foto nueva por subir */
  file: File | null;
  removedIds: readonly number[];
  /** Foto guardada elegida como principal */
  primaryId: number | null;
}

export const EMPTY_PHOTOS: PhotoChanges = { file: null, removedIds: [], primaryId: null };

export function removePhoto(changes: PhotoChanges, id: number): PhotoChanges {
  return {
    ...changes,
    removedIds: [...changes.removedIds, id],
    primaryId: changes.primaryId === id ? null : changes.primaryId,
  };
}

/** Fotos guardadas que quedarán tras aplicar los cambios */
export function remainingPhotos(
  images: readonly ProductImageDto[],
  { removedIds }: Pick<PhotoChanges, 'removedIds'>,
): ProductImageDto[] {
  return images.filter((img) => !removedIds.includes(img.id));
}

/** Principal tras guardar: la elegida; si no, la foto nueva (null); si no, la primera que queda */
export function mainPhotoId(
  images: readonly ProductImageDto[],
  changes: PhotoChanges,
): number | null {
  if (changes.primaryId !== null) return changes.primaryId;
  return changes.file ? null : (remainingPhotos(images, changes)[0]?.id ?? null);
}

/** Aplica en orden los cambios de fotos. La subida va al final: reintentar no la duplica. */
export function applyPhotoChanges(
  api: Pick<ApiClient, 'deleteProductImage' | 'setPrimaryProductImage' | 'uploadProductImage'>,
  productId: number,
  { file, removedIds, primaryId }: PhotoChanges,
  onRemoved: (id: number) => void,
): Observable<unknown> {
  const steps: Observable<unknown>[] = removedIds.map((id) =>
    api.deleteProductImage(productId, id).pipe(tap(() => onRemoved(id))),
  );
  if (primaryId !== null) steps.push(api.setPrimaryProductImage(productId, primaryId));
  if (file) {
    steps.push(api.uploadProductImage(productId, file, { isPrimary: primaryId === null }));
  }
  return concat(...steps).pipe(defaultIfEmpty(null), last());
}
