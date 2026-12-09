import { TestBed } from '@angular/core/testing';
import { Customer } from '../models';
import { round2 } from '../pricing';
import { CartService } from './cart.service';
import { OrderService } from './order.service';

const CUSTOMER: Customer = {
  fullName: 'Ahmed Badr',
  email: 'ahmed.badr.mostafaa@gmail.com',
  phone: '+20 155 435 7738',
  address: '12 Nile Street',
  city: 'Cairo',
  region: 'Cairo Governorate',
  postalCode: '11511',
  country: 'Egypt',
};

describe('OrderService', () => {
  let cart: CartService;
  let orders: OrderService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    cart = TestBed.inject(CartService);
    orders = TestBed.inject(OrderService);
  });

  it('seeds the demo orders on a first visit', () => {
    expect(orders.orders()).toHaveLength(8);
  });

  it('creates an order from the cart with the same money the cart showed', () => {
    cart.add('slate-notebook', undefined, 2);
    const order = orders.create({ customer: CUSTOMER, entries: cart.entries(), promoCode: 'WELCOME10' });

    expect(order.id).toMatch(/^NW-\d{6}$/);
    expect(order.subtotal).toBe(56);
    expect(order.discount).toBe(5.6);
    expect(order.shipping).toBe(9.95);
    expect(order.tax).toBe(4.03);
    expect(order.total).toBe(64.38);
    expect(order.status).toBe('processing');
    expect(order.promoCode).toBe('WELCOME10');
    expect(orders.orders()[0]).toBe(order);
    expect(orders.orders()).toHaveLength(9);
  });

  it('copies the product details onto each order line', () => {
    cart.add('h1-headphones');
    const order = orders.create({ customer: CUSTOMER, entries: cart.entries() });
    expect(order.items).toHaveLength(1);
    expect(order.items[0].name).toBe('H1 Over-Ear Headphones');
    expect(order.items[0].unitPrice).toBe(349);
    expect(order.items[0].qty).toBe(1);
  });

  it('saves a status change', () => {
    const order = orders.orders()[0];
    orders.updateStatus(order.id, 'delivered');
    expect(orders.byId(order.id)?.status).toBe('delivered');
    expect(orders.statusCounts().delivered).toBeGreaterThan(0);
  });

  it('keeps cancelled orders out of revenue and items sold', () => {
    const before = orders.stats();
    const target = orders.orders().find((order) => order.status === 'processing');
    expect(target).toBeDefined();

    orders.updateStatus(target!.id, 'cancelled');
    const after = orders.stats();
    const cancelledQty = target!.items.reduce((count, item) => count + item.qty, 0);

    expect(after.revenue).toBe(round2(before.revenue - target!.total));
    expect(after.itemsSold).toBe(before.itemsSold - cancelledQty);
    expect(after.orderCount).toBe(before.orderCount);
  });

  it('counts a new order into today on the revenue chart', () => {
    cart.add('h1-headphones');
    const order = orders.create({ customer: CUSTOMER, entries: cart.entries() });
    const today = orders.revenueByDay().at(-1);

    expect(today?.orders).toBeGreaterThanOrEqual(1);
    expect(today?.value).toBeGreaterThanOrEqual(order.total);
  });

  it('restores the demo data on reset', () => {
    cart.add('slate-notebook');
    orders.create({ customer: CUSTOMER, entries: cart.entries() });
    orders.resetDemoData();
    expect(orders.orders()).toHaveLength(8);
    expect(orders.stats().orderCount).toBe(8);
  });
});
