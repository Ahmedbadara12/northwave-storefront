import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { deliveryEstimate, OrderService } from '../../core/services/order.service';

@Component({
  selector: 'app-confirmation',
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './confirmation.html',
  styleUrl: './confirmation.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Confirmation {
  readonly id = input.required<string>();

  private readonly orders = inject(OrderService);

  protected readonly order = computed(() => this.orders.byId(this.id()));
  protected readonly estimate = computed(() => {
    const order = this.order();
    return order ? deliveryEstimate(new Date(order.createdAt)) : null;
  });
  protected readonly itemCount = computed(
    () => this.order()?.items.reduce((total, item) => total + item.qty, 0) ?? 0,
  );
}
