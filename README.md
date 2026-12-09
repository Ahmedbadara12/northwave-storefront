# Northwave Storefront

A single-page e-commerce storefront built with Angular. It runs entirely in the browser: a typed
mock catalogue stands in for a backend, and cart and order state persist in `localStorage`, so the
catalogue, cart, checkout and orders dashboard all work with no server to run.

Live demo: https://northwave-storefront.vercel.app

## What is in it

**Catalogue** (`/`)
- 12 products across four categories, with a hero, product grid and quick add to bag
- Live search from the header, category checkboxes, max price slider, rating filter, in-stock toggle
- Sorting by featured, price, rating and newest, with a results count and an empty state
- Filter panel collapses into a toggle on small screens

**Product page** (`/product/:id`)
- Gallery with three views, colour swatches, stock state, quantity stepper
- Details, specs and shipping tabs, related products, add to bag

**Cart** (`/cart`)
- Line items with quantity steppers and remove, free-shipping progress bar
- Promo codes (`WELCOME10` for 10 percent, `NORTHWAVE15` for 15 percent)
- Subtotal, discount, shipping, 8 percent tax and total, all computed from one source
- Persists across reloads, and the header badge stays in sync

**Checkout** (`/checkout`)
- Reactive form with validation for contact, shipping address and card details
- Card number formatting with a Luhn check, expiry formatting with an expired-card check
- Inline field errors, invalid-submit handling, duplicate-submit guard, demo test card button
- Placing an order writes it to the order store, clears the cart and routes to the confirmation

**Order confirmation** (`/confirmation/:id`)
- Order number, items, totals, shipping address, estimated delivery date

**Orders dashboard** (`/admin`)
- Revenue, order count, average order value and items sold, all derived from the order store
- Seven day revenue chart
- Status tabs, search across order number, customer and email, expandable order details
- Status changes save and persist; seeded demo orders plus anything placed at checkout
- Reset demo data button

## Tech

- Angular 22, standalone components, no NgModules
- Signals and computed state throughout, zoneless change detection, `OnPush` components
- Typed mock data service, no HTTP calls
- Lazy loaded routes with `provideRouter` and component input binding
- Reactive forms with custom validators
- Plain CSS with design tokens, responsive from 1440 down to 375
- No UI framework, no icon library, no external images: product art is generated SVG

## Run it

```bash
npm install
npm start
```

Then open http://localhost:4200.

Production build:

```bash
npm run build
```

Unit tests (vitest, via the Angular test builder):

```bash
npm test -- --watch=false
```

They cover the shared pricing rules, the card and expiry validators, the cart service and the
order service, so the money and validation logic the catalogue, cart, checkout and dashboard all
depend on is checked without a browser.

The output lands in `dist/storefront/browser`. The live demo is deployed from this repository on
Vercel, which builds it with the Angular preset.

## Structure

```
src/app
  core
    data/products.ts        typed catalogue
    models.ts               Product, CartLine, Order and friends
    pricing.ts              shipping, tax and promo rules
    validators.ts           card number (Luhn) and expiry validators
    services
      product.service.ts    catalogue reads
      cart.service.ts       cart state, totals, persistence
      order.service.ts      order store, seeds, stats
      catalog.store.ts      shared search term
      toast.service.ts      transient confirmations
  shared                  header, footer, rating, quantity stepper, product card
  features
    catalog               product grid, filters, sort
    product-detail        single product
    cart                  bag
    checkout              form and order placement
    confirmation          order receipt
    admin                 orders dashboard
    not-found
```

## Notes

- Checkout is a demo. No payment is processed and no card data leaves the browser.
- Orders and the cart live in `localStorage` under `northwave.*` keys. Clearing site data resets them.
- The dashboard seeds eight sample orders on first load so it is not empty.
