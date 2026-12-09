import { TestBed } from '@angular/core/testing';
import { CartService } from './cart.service';

describe('CartService', () => {
  let cart: CartService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    cart = TestBed.inject(CartService);
  });

  it('starts empty with zeroed totals', () => {
    expect(cart.isEmpty()).toBe(true);
    expect(cart.count()).toBe(0);
    expect(cart.totals()).toEqual({ subtotal: 0, discount: 0, shipping: 0, tax: 0, total: 0 });
  });

  it('refuses unknown products and products with no stock', () => {
    expect(cart.add('does-not-exist')).toBe(false);
    expect(cart.add('sound-block')).toBe(false);
    expect(cart.isEmpty()).toBe(true);
  });

  it('adds a line with the first variant when none is chosen', () => {
    expect(cart.add('slate-notebook')).toBe(true);
    expect(cart.count()).toBe(1);
    expect(cart.entries()[0].product.id).toBe('slate-notebook');
    expect(cart.entries()[0].qty).toBe(1);
  });

  it('never lets a line exceed the stock on hand', () => {
    cart.add('deck-turntable', undefined, 9);
    expect(cart.entries()[0].qty).toBe(5);
  });

  it('removes a line when its quantity drops to zero', () => {
    cart.add('slate-notebook', undefined, 3);
    const line = cart.lines()[0];
    cart.setQty(line.productId, line.variantId, 0);
    expect(cart.isEmpty()).toBe(true);
  });

  it('drops a line on remove', () => {
    cart.add('slate-notebook');
    cart.add('buds-air');
    const line = cart.lines()[0];
    cart.remove(line.productId, line.variantId);
    expect(cart.entries()).toHaveLength(1);
    expect(cart.entries()[0].product.id).toBe('buds-air');
  });

  it('prices a single cheap line with shipping and tax', () => {
    cart.add('slate-notebook');
    expect(cart.totals()).toEqual({ subtotal: 28, discount: 0, shipping: 9.95, tax: 2.24, total: 40.19 });
    expect(cart.remainingForFreeShipping()).toBe(72);
  });

  it('applies a known promo code and refuses an unknown one', () => {
    cart.add('slate-notebook');
    expect(cart.applyPromo('nope')).toBe(false);
    expect(cart.promo()).toBeNull();

    expect(cart.applyPromo('welcome10')).toBe(true);
    expect(cart.promo()).toBe('WELCOME10');
    expect(cart.discount()).toBe(2.8);
    expect(cart.total()).toBe(37.17);
  });

  it('drops the promo when it is removed', () => {
    cart.add('slate-notebook');
    cart.applyPromo('NORTHWAVE15');
    cart.removePromo();
    expect(cart.promo()).toBeNull();
    expect(cart.discount()).toBe(0);
  });

  it('waives shipping once the discounted subtotal clears the threshold', () => {
    cart.add('slate-notebook');
    expect(cart.shipping()).toBe(9.95);
    cart.add('h1-headphones');
    expect(cart.shipping()).toBe(0);
    expect(cart.freeShippingProgress()).toBe(100);
  });

  it('totals a large basket from one source of truth', () => {
    cart.add('h1-headphones', undefined, 2);
    expect(cart.totals()).toEqual({ subtotal: 698, discount: 0, shipping: 0, tax: 55.84, total: 753.84 });
  });

  it('clears the cart and the promo together', () => {
    cart.add('slate-notebook');
    cart.applyPromo('WELCOME10');
    cart.clear();
    expect(cart.isEmpty()).toBe(true);
    expect(cart.promo()).toBeNull();
  });

  it('restores a saved cart from storage', () => {
    TestBed.resetTestingModule();
    localStorage.setItem(
      'northwave.cart.v1',
      JSON.stringify([{ productId: 'slate-notebook', variantId: 'paper', qty: 2 }]),
    );
    TestBed.configureTestingModule({});
    const restored = TestBed.inject(CartService);
    expect(restored.count()).toBe(2);
    expect(restored.subtotal()).toBe(56);
  });

  it('ignores unreadable stored state', () => {
    TestBed.resetTestingModule();
    localStorage.setItem('northwave.cart.v1', 'not json');
    TestBed.configureTestingModule({});
    expect(TestBed.inject(CartService).isEmpty()).toBe(true);
  });
});
