import { Directive, ElementRef, inject } from '@angular/core';

export const PRODUCT_PLACEHOLDER = '/images/product-placeholder.svg';

/** Muestra una imagen neutra cuando la foto falla. Uso: `<img [src]="url" hsImgFallback />` */
@Directive({
  selector: 'img[hsImgFallback]',
  host: { '(error)': 'onError()' },
})
export class ImgFallbackDirective {
  private readonly img = inject<ElementRef<HTMLImageElement>>(ElementRef).nativeElement;

  protected onError(): void {
    // Evita un bucle si también fallara la imagen neutra
    if (!this.img.src.endsWith(PRODUCT_PLACEHOLDER)) {
      this.img.src = PRODUCT_PLACEHOLDER;
    }
  }
}
