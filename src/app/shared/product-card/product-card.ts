import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Product } from '../../core/models';
import { ProductService } from '../../core/services/product.service';
import { Rating } from '../rating/rating';

@Component({
  selector: 'app-product-card',
  imports: [RouterLink, CurrencyPipe, Rating],
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductCard {
  private readonly catalogue = inject(ProductService);

  readonly product = input.required<Product>();
  readonly add = output<Product>();

  protected readonly soldOut = computed(() => this.product().stock <= 0);
  protected readonly onSale = computed(
    () => (this.product().compareAtPrice ?? 0) > this.product().price,
  );
  protected readonly lowStock = computed(() => {
    const stock = this.product().stock;
    return stock > 0 && stock <= 10;
  });

  protected categoryLabel(): string {
    return this.catalogue.label(this.product().category);
  }

  protected addToBag(): void {
    this.add.emit(this.product());
  }
}
