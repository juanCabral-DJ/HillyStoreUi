import { Audience, CategoryDto } from '../contracts';

/** Si una categoría vale para ese público; las que no tienen público valen para ambos. */
export function fitsAudience(category: CategoryDto, audience: Audience): boolean {
  return !category.audience || category.audience === audience;
}
