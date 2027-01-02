import { AdminNavGroup } from '../interface/navitem.interface';

/** Menú del panel. Solo lleva a pantallas que ya existen. */
export const ADMIN_NAV: AdminNavGroup[] = [
  {
    label: 'Inventario',
    icon: 'pi pi-tag',
    items: [
      { label: 'Prendas y existencias', routerLink: '/admin/productos' },
      { label: 'Categorías', routerLink: '/admin/categorias' },
    ],
  },
  {
    label: 'Configuración',
    icon: 'pi pi-cog',
    items: [
      { label: 'Ajustes de la tienda', routerLink: '/admin/ajustes' },
      { label: 'Preguntas frecuentes', routerLink: '/admin/faqs' },
      { label: 'Contraseña', routerLink: '/admin/contrasena' },
    ],
  },
];
