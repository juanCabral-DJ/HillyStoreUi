import { ProductDetailDto } from '../../../../../shared/contracts';
import { formatPrice } from '../../../../../shared/utils';

type Product = Pick<ProductDetailDto, 'name' | 'price'>;

/** Mensaje para ir a probarse la prenda en la tienda */
export function fittingInquiry({ name, price }: Product, size: string | null): string {
  const inSize = size ? ` en talla ${size}` : '';
  return `¡Hola HillyStore! Me interesa pasar por la tienda en Baní para probarme esta prenda${inSize}:\n• *${name}* (${formatPrice(price)})\n¿La tienen disponible hoy?`;
}

/** Mensaje para preguntar si volverá una prenda agotada */
export function restockInquiry({ name }: Product): string {
  return `¡Hola HillyStore! Vi que *${name}* está agotada. ¿Saben si volverá a estar disponible?`;
}
