import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category, Product } from '../../core/models';
import { CartService } from '../../core/services/cart.service';
import { CatalogStore } from '../../core/services/catalog.store';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { ProductCard } from '../../shared/product-card/product-card';

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'newest';

@Component({
  selector: 'app-catalog',
  imports: [ProductCard, RouterLink, CurrencyPipe],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Catalog {
  private readonly products = inject(ProductService);
  private readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);
  protected readonly catalog = inject(CatalogStore);

  protected readonly allProducts = this.products.products;
  protected readonly categories = this.products.categories;
  protected readonly categoryCounts = this.products.countByCategory();
  protected readonly bounds = this.products.priceBounds();

  protected readonly selectedCategories = signal<ReadonlySet<Category>>(new Set<Category>());
  protected readonly maxPrice = signal(this.bounds.max);
  protected readonly minRating = signal(0);
  protected readonly inStockOnly = signal(false);
  protected readonly sort = signal<SortKey>('featured');
  protected readonly filtersOpen = signal(false);

  protected readonly sortOptions: { value: SortKey; label: string }[] = [
    { value: 'featured', label: 'Featured' },
    { value: 'price-asc', label: 'Price: low to high' },
    { value: 'price-desc', label: 'Price: high to low' },
    { value: 'rating', label: 'Top rated' },
    { value: 'newest', label: 'Newest' },
  ];

  protected readonly ratingOptions = [
    { value: 0, label: 'Any rating' },
    { value: 4.5, label: '4.5 and up' },
    { value: 4, label: '4.0 and up' },
    { value: 3.5, label: '3.5 and up' },
  ];

  protected readonly activeFilterCount = computed(() => {
    let count = this.selectedCategories().size;
    if (this.maxPrice() < this.bounds.max) {
      count += 1;
    }
    if (this.minRating() > 0) {
      count += 1;
    }
    if (this.inStockOnly()) {
      count += 1;
    }
    return count;
  });

  protected readonly results = computed<Product[]>(() => {
    const term = this.catalog.query().trim().toLowerCase();
    const categories = this.selectedCategories();

    const filtered = this.allProducts.filter((product) => {
      if (categories.size > 0 && !categories.has(product.category)) {
        return false;
      }
      if (product.price > this.maxPrice()) {
        return false;
      }
      if (product.rating < this.minRating()) {
        return false;
      }
      if (this.inStockOnly() && product.stock <= 0) {
        return false;
      }
      if (term) {
        const haystack =
          `${product.name} ${product.tagline} ${product.description} ${product.category}`.toLowerCase();
        if (!haystack.includes(term)) {
          return false;
        }
      }
      return true;
    });

    const sort = this.sort();
    const sorted = [...filtered];
    switch (sort) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
        break;
      case 'newest':
        sorted.sort((a, b) => b.addedAt.localeCompare(a.addedAt));
        break;
      default:
        break;
    }
    return sorted;
  });

  protected readonly hasAnyFilter = computed(
    () => this.activeFilterCount() > 0 || this.catalog.query().trim().length > 0,
  );

  protected readonly categoryLabel = computed(() => {
    const selected = [...this.selectedCategories()];
    if (selected.length !== 1) {
      return 'All products';
    }
    return this.products.label(selected[0]);
  });

  protected toggleCategory(category: Category): void {
    const next = new Set(this.selectedCategories());
    if (next.has(category)) {
      next.delete(category);
    } else {
      next.add(category);
    }
    this.selectedCategories.set(next);
  }

  protected onMaxPrice(event: Event): void {
    this.maxPrice.set(Number((event.target as HTMLInputElement).value));
  }

  protected setRating(value: number): void {
    this.minRating.set(value);
  }

  protected toggleStock(): void {
    this.inStockOnly.update((value) => !value);
  }

  protected onSort(event: Event): void {
    this.sort.set((event.target as HTMLSelectElement).value as SortKey);
  }

  protected clearFilters(): void {
    this.selectedCategories.set(new Set<Category>());
    this.maxPrice.set(this.bounds.max);
    this.minRating.set(0);
    this.inStockOnly.set(false);
    this.catalog.clear();
  }

  protected addToCart(product: Product): void {
    if (this.cart.add(product.id)) {
      this.toast.show(`${product.name} added to your bag`);
    }
  }

  protected scrollToResults(): void {
    document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
