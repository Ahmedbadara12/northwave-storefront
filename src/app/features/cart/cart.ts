import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CartEntry } from '../../core/models';
import { FREE_SHIPPING_THRESHOLD } from '../../core/pricing';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { QtyStepper } from '../../shared/qty-stepper/qty-stepper';

@Component({
  selector: 'app-cart',
  imports: [RouterLink, CurrencyPipe, QtyStepper],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Cart {
  protected readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);

  protected readonly threshold = FREE_SHIPPING_THRESHOLD;
  protected readonly promoInput = signal('');
  protected readonly promoError = signal<string | null>(null);

  protected setQty(entry: CartEntry, qty: number): void {
    this.cart.setQty(entry.productId, entry.variantId, qty);
  }

  protected remove(entry: CartEntry): void {
    this.cart.remove(entry.productId, entry.variantId);
    this.toast.show(`${entry.product.name} removed`);
  }

  protected onPromoInput(event: Event): void {
    this.promoInput.set((event.target as HTMLInputElement).value);
    this.promoError.set(null);
  }

  protected applyPromo(): void {
    const code = this.promoInput().trim();
    if (!code) {
      this.promoError.set('Enter a code first');
      return;
    }
    if (this.cart.applyPromo(code)) {
      this.promoInput.set('');
      this.promoError.set(null);
      this.toast.show('Promo code applied');
    } else {
      this.promoError.set('That code is not valid. Try WELCOME10.');
    }
  }

  protected removePromo(): void {
    this.cart.removePromo();
    this.toast.show('Promo code removed');
  }
}
