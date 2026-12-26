import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ProductDetailDto } from '../../shared/contracts';
import { formatPrice } from '../../shared/utils';
import { SettingsService } from '../settings/settings.service';

export interface PageSeoConfig {
  title: string;
  description?: string;
  imageUrl?: string | null;
  canonicalPath?: string;
  type?: 'website' | 'product';
  /** Excluye la página de los buscadores (panel, 404) */
  noIndex?: boolean;
}

const SITE_NAME = 'HillyStore';
const DEFAULT_IMAGE = '/images/og-image.jpg';
const PRODUCT_SCHEMA_ID = 'hs-product-schema';
const DEFAULT_DESCRIPTION =
  'Tienda de ropa en Baní, República Dominicana. Pedidos por encargo de Shein y catálogo en stock para mujeres y hombres.';

/**
 * Configura título, descripción, etiquetas Open Graph / Twitter y canonical por página
 * durante el render del servidor (SSR) para las vistas previas en WhatsApp e Instagram.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);
  private readonly settingsService = inject(SettingsService);

  /** Configura título, meta description, etiquetas Open Graph / Twitter y canonical */
  setPageSeo(config: PageSeoConfig): void {
    const fullTitle = config.title.includes(SITE_NAME)
      ? config.title
      : `${config.title} · ${SITE_NAME}`;

    const description = config.description?.trim() || DEFAULT_DESCRIPTION;
    const ogType = config.type ?? 'website';

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: description });

    // Open Graph (WhatsApp, Instagram, Facebook)
    this.meta.updateTag({ property: 'og:site_name', content: SITE_NAME });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:type', content: ogType });
    this.meta.updateTag({ property: 'og:locale', content: 'es_DO' });

    // WhatsApp y Facebook solo aceptan imágenes con URL absoluta
    const image = this.toAbsolute(config.imageUrl || DEFAULT_IMAGE);
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:image', content: image });
    this.meta.updateTag({
      name: 'robots',
      content: config.noIndex ? 'noindex, nofollow' : 'index, follow',
    });
    this.setStructuredData(PRODUCT_SCHEMA_ID, null);

    this.meta.updateTag({ name: 'twitter:title', content: fullTitle });
    this.meta.updateTag({ name: 'twitter:description', content: description });

    if (config.canonicalPath !== undefined) {
      this.updateCanonical(config.canonicalPath);
    } else {
      this.doc.head.querySelector('link[rel="canonical"]')?.remove();
    }
  }

  /** Atajo específico para la vista previa de una prenda en WhatsApp / Instagram */
  setProductSeo(product: ProductDetailDto): void {
    const primaryImage =
      product.images.find((img) => img.isPrimary)?.url ?? product.images[0]?.url ?? null;

    const priceFormatted = formatPrice(product.price);
    const availabilityLabel = product.isAvailable ? 'Disponible en stock' : 'Agotado';
    const sizesLabel =
      product.usesSizes && product.sizes.length > 0
        ? ` · Tallas: ${product.sizes
            .filter((s) => s.inStock)
            .map((s) => s.label)
            .join(', ')}`
        : '';

    const description =
      product.description?.trim() ||
      `${priceFormatted} · ${availabilityLabel}${sizesLabel} en ${SITE_NAME} (${this.settingsService.settings().address}).`;

    this.setPageSeo({
      title: `${product.name} (${priceFormatted})`,
      description,
      imageUrl: primaryImage,
      canonicalPath: `/catalogo/${product.slug}`,
      type: 'product',
    });

    this.setStructuredData(PRODUCT_SCHEMA_ID, {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      description,
      category: product.categoryName,
      image: product.images.map((img) => this.toAbsolute(img.url)),
      offers: {
        '@type': 'Offer',
        price: product.price,
        priceCurrency: 'DOP',
        availability: `https://schema.org/${product.isAvailable ? 'InStock' : 'OutOfStock'}`,
        url: this.toAbsolute(`/catalogo/${product.slug}`),
      },
    });
  }

  /** Datos del local físico para Google (inicio) */
  setStoreSchema(): void {
    const s = this.settingsService.settings();
    this.setStructuredData('hs-store-schema', {
      '@context': 'https://schema.org',
      '@type': 'ClothingStore',
      name: SITE_NAME,
      url: this.toAbsolute('/'),
      image: this.toAbsolute(DEFAULT_IMAGE),
      address: { '@type': 'PostalAddress', streetAddress: s.address, addressCountry: 'DO' },
      openingHoursSpecification: {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: s.opensAt,
        closes: s.closesAt,
      },
      sameAs: [s.instagramUrl, s.facebookUrl, s.tikTokUrl].filter(Boolean),
    });
  }

  private setStructuredData(id: string, data: object | null): void {
    const current = this.doc.getElementById(id);
    if (!data) {
      current?.remove();
      return;
    }
    const script = current ?? this.doc.head.appendChild(this.doc.createElement('script'));
    script.id = id;
    script.setAttribute('type', 'application/ld+json');
    // '<' escapado: el nombre de una prenda no puede cerrar la etiqueta <script>
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
  }

  private toAbsolute(path: string): string {
    if (/^https?:\/\//.test(path)) return path;
    const origin = this.doc.location?.origin ?? '';
    return `${origin}${path.startsWith('/') ? path : `/${path}`}`;
  }

  private updateCanonical(path: string): void {
    const href = this.toAbsolute(path);

    let link: HTMLLinkElement | null = this.doc.querySelector("link[rel='canonical']");
    if (!link) {
      link = this.doc.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.doc.head.appendChild(link);
    }
    link.setAttribute('href', href);
    this.meta.updateTag({ property: 'og:url', content: href });
  }
}
