import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, input, model, signal } from '@angular/core';
import { ImgFallbackDirective } from '../../../shared/ui';

const MAX_MB = 10; // límite del backend
const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

/** Elegir, previsualizar o quitar la foto de una prenda o categoría. No sube nada por sí mismo. */
@Component({
  selector: 'hs-image-picker',
  imports: [DecimalPipe, ImgFallbackDirective],
  templateUrl: './image-picker.component.html',
  styleUrl: './image-picker.component.scss',
})
export class ImagePickerComponent {
  /** Foto que ya está en el servidor */
  readonly currentUrl = input<string | null>(null);
  /** Foto nueva pendiente de subir */
  readonly file = model<File | null>(null);
  /** El usuario pidió quitar la foto del servidor */
  readonly removed = model(false);

  protected readonly accept = ACCEPTED_TYPES.join(',');
  protected readonly maxMb = MAX_MB;
  protected readonly error = signal<string | null>(null);
  private readonly filePreview = signal<string | null>(null);
  protected readonly preview = computed(
    () => this.filePreview() ?? (this.removed() ? null : this.currentUrl()),
  );

  constructor() {
    effect((onCleanup) => {
      const file = this.file();
      if (!file) {
        this.filePreview.set(null);
        return;
      }
      const url = URL.createObjectURL(file);
      this.filePreview.set(url);
      onCleanup(() => URL.revokeObjectURL(url));
    });
  }

  protected onFileSelected(event: Event): void {
    const field = event.target as HTMLInputElement;
    const file = field.files?.[0];
    field.value = ''; // permite volver a elegir el mismo archivo
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      this.error.set('Usa una foto JPG, PNG o WebP.');
    } else if (file.size > MAX_MB * 1024 * 1024) {
      this.error.set(`La foto no debe superar los ${MAX_MB} MB.`);
    } else {
      this.error.set(null);
      this.file.set(file);
    }
  }

  /** Descarta la foto nueva o, si no hay, marca la actual para quitarla */
  protected clear(): void {
    this.error.set(null);
    if (this.file()) {
      this.file.set(null);
    } else {
      this.removed.set(true);
    }
  }
}
