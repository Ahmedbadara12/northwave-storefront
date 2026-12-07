import { CurrencyPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { ProductService } from '../../core/services/product.service';
import { ToastService } from '../../core/services/toast.service';
import { ProductCard } from '../../shared/product-card/product-card';
import { QtyStepper } from '../../shared/qty-stepper/qty-stepper';
import { Rating } from '../../shared/rating/rating';

type Tab = 'details' | 'specs' | 'shipping';

@Component({
  selector: 'app-product-detail',
  imports: [RouterLink, CurrencyPipe, Rating, QtyStepper, ProductCard],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductDetail {
  readonly id = input.required<string>();

  private readonly products = inject(ProductService);
  private readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);

  protected readonly product = computed(() => this.products.byId(this.id()));
  protected readonly related = computed(() => {
    const product = this.product();
    return product ? this.products.related(product, 3) : [];
  });
  protected readonly categoryLabel = computed(() => {
    const product = this.product();
    return product ? this.products.label(product.category) : '';
  });

  protected readonly variantId = linkedSignal(
    () => this.product()?.variants[0]?.id ?? '',
  );
  protected readonly qty = linkedSignal(() => {
    this.product();
    return 1;
  });
  protected readonly view = signal(0);
  protected readonly tab = signal<Tab>('details');

  protected readonly soldOut = computed(() => (this.product()?.stock ?? 0) <= 0);
  protected readonly onSale = computed(() => {
    const product = this.product();
    return !!product && (product.compareAtPrice ?? 0) > product.price;
  });
  protected readonly selectedVariant = computed(() => {
    const product = this.product();
    if (!product) {
      return undefined;
    }
    return product.variants.find((variant) => variant.id === this.variantId()) ?? product.variants[0];
  });

  protected readonly views = [
    { id: 0, label: 'Front' },
    { id: 1, label: 'Detail' },
    { id: 2, label: 'Neutral' },
  ];

  protected setVariant(id: string): void {
    this.variantId.set(id);
  }

  protected setTab(tab: Tab): void {
    this.tab.set(tab);
  }

  protected addToCart(): void {
    const product = this.product();
    if (!product) {
      return;
    }
    if (this.cart.add(product.id, this.variantId(), this.qty())) {
      this.toast.show(`${product.name} added to your bag`);
    }
  }

  protected addRelated(relatedProduct: { id: string; name: string }): void {
    if (this.cart.add(relatedProduct.id)) {
      this.toast.show(`${relatedProduct.name} added to your bag`);
    }
  }
}
