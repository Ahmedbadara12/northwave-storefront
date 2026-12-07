import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Northwave — Audio, desk and everyday objects',
    loadComponent: () => import('./features/catalog/catalog').then((m) => m.Catalog),
  },
  {
    path: 'product/:id',
    title: 'Product — Northwave',
    loadComponent: () =>
      import('./features/product-detail/product-detail').then((m) => m.ProductDetail),
  },
  {
    path: 'cart',
    title: 'Your bag — Northwave',
    loadComponent: () => import('./features/cart/cart').then((m) => m.Cart),
  },
  {
    path: 'checkout',
    title: 'Checkout — Northwave',
    loadComponent: () => import('./features/checkout/checkout').then((m) => m.Checkout),
  },
  {
    path: 'confirmation/:id',
    title: 'Order confirmed — Northwave',
    loadComponent: () =>
      import('./features/confirmation/confirmation').then((m) => m.Confirmation),
  },
  {
    path: 'admin',
    title: 'Orders dashboard — Northwave',
    loadComponent: () => import('./features/admin/admin').then((m) => m.Admin),
  },
  {
    path: '**',
    title: 'Not found — Northwave',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
