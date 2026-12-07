import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { CartEntry, CartLine, CartTotals } from '../models';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT, TAX_RATE, promoRate, round2 } from '../pricing';
import { ProductService } from './product.service';

const LINES_KEY = 'northwave.cart.v1';
const PROMO_KEY = 'northwave.promo.v1';

function readLines(): CartLine[] {
  try {
    const raw = localStorage.getItem(LINES_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed
      .filter(
        (line): line is CartLine =>
          typeof line === 'object' &&
          line !== null &&
          typeof (line as CartLine).productId === 'string' &&
          typeof (line as CartLine).variantId === 'string' &&
          typeof (line as CartLine).qty === 'number',
      )
      .map((line) => ({ ...line, qty: Math.max(1, Math.floor(line.qty)) }));
  } catch {
    return [];
  }
}

function readPromo(): string | null {
  try {
    return localStorage.getItem(PROMO_KEY) || null;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly products = inject(ProductService);

  private readonly linesState = signal<CartLine[]>(readLines());
  private readonly promoState = signal<string | null>(readPromo());

  readonly lines = this.linesState.asReadonly();
  readonly promo = this.promoState.asReadonly();

  readonly entries = computed<CartEntry[]>(() => {
    const result: CartEntry[] = [];
    for (const line of this.linesState()) {
      const product = this.products.byId(line.productId);
      if (!product) {
        continue;
      }
      const variant = product.variants.find((v) => v.id === line.variantId) ?? product.variants[0];
      if (!variant) {
        continue;
      }
      result.push({
        ...line,
        variantId: variant.id,
        product,
        variant,
        lineTotal: round2(product.price * line.qty),
      });
    }
    return result;
  });

  readonly count = computed(() => this.entries().reduce((total, entry) => total + entry.qty, 0));

  readonly isEmpty = computed(() => this.entries().length === 0);

  readonly subtotal = computed(() =>
    round2(this.entries().reduce((total, entry) => total + entry.lineTotal, 0)),
  );

  readonly discount = computed(() => round2(this.subtotal() * promoRate(this.promoState())));

  readonly shipping = computed(() => {
    if (this.isEmpty()) {
      return 0;
    }
    return this.subtotal() - this.discount() >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
  });

  readonly tax = computed(() => round2((this.subtotal() - this.discount()) * TAX_RATE));

  readonly total = computed(() =>
    round2(this.subtotal() - this.discount() + this.shipping() + this.tax()),
  );

  readonly totals = computed<CartTotals>(() => ({
    subtotal: this.subtotal(),
    discount: this.discount(),
    shipping: this.shipping(),
    tax: this.tax(),
    total: this.total(),
  }));

  readonly remainingForFreeShipping = computed(() =>
    Math.max(0, round2(FREE_SHIPPING_THRESHOLD - (this.subtotal() - this.discount()))),
  );

  readonly freeShippingProgress = computed(() => {
    const spend = this.subtotal() - this.discount();
    return Math.min(100, Math.round((spend / FREE_SHIPPING_THRESHOLD) * 100));
  });

  constructor() {
    effect(() => {
      const lines = this.linesState();
      try {
        localStorage.setItem(LINES_KEY, JSON.stringify(lines));
      } catch {
        // storage full or unavailable: the cart still works in memory
      }
    });
    effect(() => {
      const promo = this.promoState();
      try {
        if (promo) {
          localStorage.setItem(PROMO_KEY, promo);
        } else {
          localStorage.removeItem(PROMO_KEY);
        }
      } catch {
        // ignore
      }
    });
  }

  add(productId: string, variantId?: string, qty = 1): boolean {
    const product = this.products.byId(productId);
    if (!product || product.stock <= 0) {
      return false;
    }
    const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    if (!variant) {
      return false;
    }
    const current = this.linesState();
    const existing = current.find((l) => l.productId === product.id && l.variantId === variant.id);
    const nextQty = Math.min(product.stock, (existing?.qty ?? 0) + Math.max(1, qty));
    const next: CartLine[] = existing
      ? current.map((l) =>
          l.productId === product.id && l.variantId === variant.id ? { ...l, qty: nextQty } : l,
        )
      : [...current, { productId: product.id, variantId: variant.id, qty: nextQty }];
    this.linesState.set(next);
    return true;
  }

  setQty(productId: string, variantId: string, qty: number): void {
    const product = this.products.byId(productId);
    const capped = Math.min(product?.stock ?? 99, Math.max(0, Math.floor(qty)));
    if (capped <= 0) {
      this.remove(productId, variantId);
      return;
    }
    this.linesState.set(
      this.linesState().map((l) =>
        l.productId === productId && l.variantId === variantId ? { ...l, qty: capped } : l,
      ),
    );
  }

  remove(productId: string, variantId: string): void {
    this.linesState.set(
      this.linesState().filter((l) => !(l.productId === productId && l.variantId === variantId)),
    );
  }

  clear(): void {
    this.linesState.set([]);
    this.promoState.set(null);
  }

  applyPromo(code: string): boolean {
    const normalised = code.trim().toUpperCase();
    if (!normalised || promoRate(normalised) === 0) {
      return false;
    }
    this.promoState.set(normalised);
    return true;
  }

  removePromo(): void {
    this.promoState.set(null);
  }
}
