import { Injectable } from '@angular/core';
import { CATEGORIES, CATEGORY_LABELS, PRODUCTS } from '../data/products';
import { Category, Product } from '../models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  readonly products: readonly Product[] = PRODUCTS;
  readonly categories = CATEGORIES;

  private readonly index = new Map<string, Product>(PRODUCTS.map((p) => [p.id, p]));

  byId(id: string | null | undefined): Product | undefined {
    return id ? this.index.get(id) : undefined;
  }

  label(category: Category): string {
    return CATEGORY_LABELS[category];
  }

  countByCategory(): Record<Category, number> {
    const counts = { audio: 0, desk: 0, carry: 0, home: 0 };
    for (const product of PRODUCTS) {
      counts[product.category] += 1;
    }
    return counts;
  }

  priceBounds(): { min: number; max: number } {
    const prices = PRODUCTS.map((p) => p.price);
    return { min: Math.min(...prices), max: Math.max(...prices) };
  }

  related(product: Product, limit = 4): Product[] {
    const sameCategory = PRODUCTS.filter((p) => p.id !== product.id && p.category === product.category);
    const others = PRODUCTS.filter((p) => p.id !== product.id && p.category !== product.category);
    return [...sameCategory, ...others].slice(0, limit);
  }

  bestSellers(limit = 4): Product[] {
    return [...PRODUCTS]
      .filter((p) => p.stock > 0)
      .sort((a, b) => b.rating * Math.log(b.reviewCount + 10) - a.rating * Math.log(a.reviewCount + 10))
      .slice(0, limit);
  }
}
