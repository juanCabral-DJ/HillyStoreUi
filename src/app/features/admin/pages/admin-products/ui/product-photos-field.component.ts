import { ChangeDetectionStrategy, Component, computed, input, model } from '@angular/core';
import { ProductImageDto } from '../../../../../shared/contracts';
import { ImgFallbackDirective } from '../../../../../shared/ui';
import { ImagePickerComponent } from '../../../ui';
import { PhotoChanges, mainPhotoId, remainingPhotos, removePhoto } from '../data/product-photos';

/** Fotos de una prenda: principal, borrar y añadir. Los cambios se aplican al guardar. */
@Component({
  selector: 'app-product-photos-field',
  imports: [ImagePickerComponent, ImgFallbackDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-photos-field.component.html',
  styleUrl: './product-photos-field.component.scss',
})
export class ProductPhotosFieldComponent {
  /** Fotos que ya están en el servidor */
  readonly images = input.required<ProductImageDto[]>();
  readonly changes = model.required<PhotoChanges>();
  readonly busy = input(false);

  protected readonly gallery = computed(() => remainingPhotos(this.images(), this.changes()));
  protected readonly mainId = computed(() => mainPhotoId(this.images(), this.changes()));

  protected patch(changes: Partial<PhotoChanges>): void {
    this.changes.update((current) => ({ ...current, ...changes }));
  }

  protected remove(id: number): void {
    this.changes.update((current) => removePhoto(current, id));
  }
}
