import { Routes } from '@angular/router';
import { adminAuthGuard } from './core/auth';

// Cada import apunta al archivo del componente (no a un index.ts) para que
// el compilador pueda separar cada página en su propio archivo.
// Las rutas públicas no llevan `title`: lo pone SeoService con los datos reales de la página.
export const routes: Routes = [
  // Login de administración (sin layout)
  {
    path: 'admin/login',
    title: 'Iniciar Sesión · Panel Administrativo | HillyStore',
    loadComponent: () =>
      import('./features/admin/pages/admin-login/admin-login.component').then(
        (m) => m.AdminLoginComponent,
      ),
  },

  // Panel de administración protegido
  {
    path: 'admin',
    title: 'Panel Administrativo | HillyStore',
    loadComponent: () =>
      import('./layout/admin-shell/admin-shell.component').then((m) => m.AdminShellComponent),
    canActivate: [adminAuthGuard],
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'productos',
      },
      {
        path: 'productos',
        title: 'Prendas y Stock · Admin | HillyStore',
        loadComponent: () =>
          import('./features/admin/pages/admin-products/admin-products.component').then(
            (m) => m.AdminProductsComponent,
          ),
      },
      {
        path: 'categorias',
        title: 'Categorías de Ropa · Admin | HillyStore',
        loadComponent: () =>
          import('./features/admin/pages/admin-categories/admin-categories.component').then(
            (m) => m.AdminCategoriesComponent,
          ),
      },
      {
        path: 'ajustes',
        title: 'Ajustes de la Tienda · Admin | HillyStore',
        loadComponent: () =>
          import('./features/admin/pages/admin-settings/admin-settings.component').then(
            (m) => m.AdminSettingsComponent,
          ),
      },
      {
        path: 'faqs',
        title: 'Preguntas Frecuentes · Admin | HillyStore',
        loadComponent: () =>
          import('./features/admin/pages/admin-faqs/admin-faqs.component').then(
            (m) => m.AdminFaqsComponent,
          ),
      },
      {
        path: 'contrasena',
        title: 'Contraseña · Admin | HillyStore',
        loadComponent: () =>
          import('./features/admin/pages/admin-password/admin-password.component').then(
            (m) => m.AdminPasswordComponent,
          ),
      },
    ],
  },

  // Rutas públicas
  {
    path: '',
    loadComponent: () =>
      import('./layout/public-shell/public-shell.component').then((m) => m.PublicShellComponent),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
      },
      {
        path: 'catalogo',
        loadComponent: () =>
          import('./features/catalog/pages/catalog-list/catalog-list.component').then(
            (m) => m.CatalogListComponent,
          ),
      },
      {
        path: 'catalogo/:slug',
        loadComponent: () =>
          import('./features/catalog/pages/product-detail/product-detail.component').then(
            (m) => m.ProductDetailComponent,
          ),
      },
      {
        path: 'pedidos-shein',
        loadComponent: () =>
          import('./features/shein-orders/pages/shein-orders/shein-orders.component').then(
            (m) => m.SheinOrdersComponent,
          ),
      },
      {
        path: '**',
        loadComponent: () =>
          import('./features/not-found/not-found.component').then((m) => m.NotFoundComponent),
      },
    ],
  },
];
