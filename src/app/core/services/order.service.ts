import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { Customer, Order, OrderItem, OrderStatus } from '../models';
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FLAT, TAX_RATE, promoRate, round2 } from '../pricing';
import { ProductService } from './product.service';
import { CartEntry } from '../models';

const ORDERS_KEY = 'northwave.orders.v1';

interface SeedOrder {
  id: string;
  daysAgo: number;
  status: OrderStatus;
  customer: Customer;
  items: { productId: string; qty: number }[];
  promoCode?: string;
}

const SEEDS: SeedOrder[] = [
  {
    id: 'NW-284913',
    daysAgo: 0,
    status: 'processing',
    customer: {
      fullName: 'Mariam Fouad',
      email: 'mariam.fouad@example.com',
      phone: '+20 100 233 8871',
      address: '14 Sharia 9, Maadi',
      city: 'Cairo',
      region: 'Cairo Governorate',
      postalCode: '11728',
      country: 'Egypt',
    },
    items: [
      { productId: 'h1-headphones', qty: 1 },
      { productId: 'slate-notebook', qty: 2 },
    ],
    promoCode: 'WELCOME10',
  },
  {
    id: 'NW-284877',
    daysAgo: 1,
    status: 'shipped',
    customer: {
      fullName: 'Omar Khaled',
      email: 'omar.khaled@example.com',
      phone: '+20 122 908 4410',
      address: '31 Road 200, Degla',
      city: 'Cairo',
      region: 'Cairo Governorate',
      postalCode: '11435',
      country: 'Egypt',
    },
    items: [{ productId: 'type-65-keyboard', qty: 1 }],
  },
  {
    id: 'NW-284802',
    daysAgo: 2,
    status: 'delivered',
    customer: {
      fullName: 'Salma Nabil',
      email: 'salma.nabil@example.com',
      phone: '+20 111 445 2299',
      address: '8 Al Ahram Street, Heliopolis',
      city: 'Cairo',
      region: 'Cairo Governorate',
      postalCode: '11341',
      country: 'Egypt',
    },
    items: [
      { productId: 'grid-backpack', qty: 1 },
      { productId: 'ceramic-mug-set', qty: 1 },
    ],
  },
  {
    id: 'NW-284751',
    daysAgo: 3,
    status: 'delivered',
    customer: {
      fullName: 'Youssef Amin',
      email: 'youssef.amin@example.com',
      phone: '+20 106 771 3320',
      address: '22 Ahmed Orabi, Mohandessin',
      city: 'Giza',
      region: 'Giza Governorate',
      postalCode: '12411',
      country: 'Egypt',
    },
    items: [
      { productId: 'deck-turntable', qty: 1 },
      { productId: 'linen-throw', qty: 1 },
    ],
  },
  {
    id: 'NW-284735',
    daysAgo: 2,
    status: 'shipped',
    customer: {
      fullName: 'Layla Mostafa',
      email: 'layla.mostafa@example.com',
      phone: '+20 100 774 5561',
      address: '9 Mohamed Mazhar, Zamalek',
      city: 'Cairo',
      region: 'Cairo Governorate',
      postalCode: '11211',
      country: 'Egypt',
    },
    items: [
      { productId: 'everyday-tote', qty: 1 },
      { productId: 'ceramic-mug-set', qty: 1 },
    ],
  },
  {
    id: 'NW-284690',
    daysAgo: 4,
    status: 'cancelled',
    customer: {
      fullName: 'Hana Adel',
      email: 'hana.adel@example.com',
      phone: '+20 128 330 6654',
      address: '5 El Nasr Street, Nasr City',
      city: 'Cairo',
      region: 'Cairo Governorate',
      postalCode: '11765',
      country: 'Egypt',
    },
    items: [{ productId: 'buds-air', qty: 1 }],
  },
  {
    id: 'NW-284644',
    daysAgo: 5,
    status: 'shipped',
    customer: {
      fullName: 'Karim Hany',
      email: 'karim.hany@example.com',
      phone: '+20 109 552 7781',
      address: '40 Tahrir Street, Dokki',
      city: 'Giza',
      region: 'Giza Governorate',
      postalCode: '12611',
      country: 'Egypt',
    },
    items: [
      { productId: 'field-watch', qty: 1 },
      { productId: 'everyday-tote', qty: 1 },
    ],
    promoCode: 'NORTHWAVE15',
  },
  {
    id: 'NW-284590',
    daysAgo: 6,
    status: 'delivered',
    customer: {
      fullName: 'Nour El Sayed',
      email: 'nour.elsayed@example.com',
      phone: '+20 101 664 9903',
      address: '12 Ibn Battuta, Mohandessin',
      city: 'Giza',
      region: 'Giza Governorate',
      postalCode: '12411',
      country: 'Egypt',
    },
    items: [
      { productId: 'arc-task-lamp', qty: 1 },
      { productId: 'slate-notebook', qty: 3 },
    ],
  },
];

function readOrders(): Order[] | null {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) {
      return null;
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : null;
  } catch {
    return null;
  }
}

function deliveryEstimate(from: Date): string {
  const date = new Date(from);
  let added = 0;
  while (added < 4) {
    date.setDate(date.getDate() + 1);
    const day = date.getDay();
    if (day !== 0 && day !== 6) {
      added += 1;
    }
  }
  return date.toISOString();
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly products = inject(ProductService);

  private readonly ordersState = signal<Order[]>(readOrders() ?? this.buildSeeds());

  readonly orders = this.ordersState.asReadonly();

  readonly stats = computed(() => {
    const orders = this.ordersState();
    const billable = orders.filter((order) => order.status !== 'cancelled');
    const revenue = round2(billable.reduce((total, order) => total + order.total, 0));
    const itemsSold = billable.reduce(
      (total, order) => total + order.items.reduce((count, item) => count + item.qty, 0),
      0,
    );
    return {
      revenue,
      orderCount: orders.length,
      avgOrderValue: billable.length ? round2(revenue / billable.length) : 0,
      itemsSold,
      openOrders: orders.filter((order) => order.status === 'processing' || order.status === 'shipped')
        .length,
    };
  });

  readonly revenueByDay = computed(() => {
    const days: { label: string; iso: string; value: number; orders: number }[] = [];
    const today = new Date();
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date(today);
      date.setDate(today.getDate() - offset);
      const iso = date.toISOString().slice(0, 10);
      days.push({
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        iso,
        value: 0,
        orders: 0,
      });
    }
    for (const order of this.ordersState()) {
      if (order.status === 'cancelled') {
        continue;
      }
      const iso = order.createdAt.slice(0, 10);
      const bucket = days.find((day) => day.iso === iso);
      if (bucket) {
        bucket.value = round2(bucket.value + order.total);
        bucket.orders += 1;
      }
    }
    return days;
  });

  readonly statusCounts = computed(() => {
    const counts: Record<OrderStatus, number> = {
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };
    for (const order of this.ordersState()) {
      counts[order.status] += 1;
    }
    return counts;
  });

  constructor() {
    effect(() => {
      const orders = this.ordersState();
      try {
        localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
      } catch {
        // ignore storage failures, the session keeps working
      }
    });
  }

  byId(id: string | null | undefined): Order | undefined {
    return id ? this.ordersState().find((order) => order.id === id) : undefined;
  }

  create(input: {
    customer: Customer;
    entries: CartEntry[];
    promoCode?: string | null;
    notes?: string;
  }): Order {
    const items: OrderItem[] = input.entries.map((entry) => ({
      productId: entry.productId,
      name: entry.product.name,
      variantName: entry.variant.name,
      image: entry.product.image,
      unitPrice: entry.product.price,
      qty: entry.qty,
    }));

    const subtotal = round2(items.reduce((total, item) => total + item.unitPrice * item.qty, 0));
    const discount = round2(subtotal * promoRate(input.promoCode));
    const shipping = subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
    const tax = round2((subtotal - discount) * TAX_RATE);
    const total = round2(subtotal - discount + shipping + tax);
    const now = new Date();

    const order: Order = {
      id: this.nextId(),
      createdAt: now.toISOString(),
      customer: input.customer,
      items,
      subtotal,
      discount,
      shipping,
      tax,
      total,
      status: 'processing',
      promoCode: input.promoCode ?? undefined,
      notes: input.notes,
    };

    this.ordersState.set([order, ...this.ordersState()]);
    return order;
  }

  updateStatus(id: string, status: OrderStatus): void {
    this.ordersState.set(
      this.ordersState().map((order) => (order.id === id ? { ...order, status } : order)),
    );
  }

  resetDemoData(): void {
    this.ordersState.set(this.buildSeeds());
  }

  private nextId(): string {
    const existing = new Set(this.ordersState().map((order) => order.id));
    let candidate = '';
    do {
      const random = Math.floor(100000 + Math.random() * 899999);
      candidate = `NW-${random}`;
    } while (existing.has(candidate));
    return candidate;
  }

  private buildSeeds(): Order[] {
    return SEEDS.map((seed) => {
      const items: OrderItem[] = seed.items
        .map((line) => {
          const product = this.products.byId(line.productId);
          if (!product) {
            return null;
          }
          return {
            productId: product.id,
            name: product.name,
            variantName: product.variants[0]?.name ?? 'Default',
            image: product.image,
            unitPrice: product.price,
            qty: line.qty,
          } satisfies OrderItem;
        })
        .filter((item): item is OrderItem => item !== null);

      const subtotal = round2(items.reduce((total, item) => total + item.unitPrice * item.qty, 0));
      const discount = round2(subtotal * promoRate(seed.promoCode));
      const shipping = subtotal - discount >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FLAT;
      const tax = round2((subtotal - discount) * TAX_RATE);
      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - seed.daysAgo);
      createdAt.setHours(9 + ((seed.daysAgo * 3) % 9), 12, 0, 0);

      return {
        id: seed.id,
        createdAt: createdAt.toISOString(),
        customer: seed.customer,
        items,
        subtotal,
        discount,
        shipping,
        tax,
        total: round2(subtotal - discount + shipping + tax),
        status: seed.status,
        promoCode: seed.promoCode,
      } satisfies Order;
    });
  }
}

export { deliveryEstimate };
