import { AdminNavItem } from '../interface/navitem.interface';

/** Páginas del menú del panel */
export const ADMIN_NAV: AdminNavItem[] = [
  { label: 'Prendas y Stock', icon: 'pi pi-tag', routerLink: '/admin/productos' },
  { label: 'Categorías', icon: 'pi pi-folder', routerLink: '/admin/categorias' },
  { label: 'Ajustes de Tienda', icon: 'pi pi-cog', routerLink: '/admin/ajustes' },
  { label: 'Preguntas Frecuentes', icon: 'pi pi-question-circle', routerLink: '/admin/faqs' },
  { label: 'Contraseña', icon: 'pi pi-lock', routerLink: '/admin/contrasena' },
];
