import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Order, OrderStatus } from '../../core/models';
import { OrderService } from '../../core/services/order.service';
import { ToastService } from '../../core/services/toast.service';

type StatusFilter = 'all' | OrderStatus;

@Component({
  selector: 'app-admin',
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './admin.html',
  styleUrl: './admin.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Admin {
  private readonly orderService = inject(OrderService);
  private readonly toast = inject(ToastService);

  protected readonly orders = this.orderService.orders;
  protected readonly stats = this.orderService.stats;
  protected readonly revenueByDay = this.orderService.revenueByDay;
  protected readonly statusCounts = this.orderService.statusCounts;

  protected readonly filter = signal<StatusFilter>('all');
  protected readonly search = signal('');
  protected readonly expanded = signal<string | null>(null);

  protected readonly statuses: { value: StatusFilter; label: string }[] = [
    { value: 'all', label: 'All orders' },
    { value: 'processing', label: 'Processing' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  protected readonly statusOptions: OrderStatus[] = ['processing', 'shipped', 'delivered', 'cancelled'];

  protected readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    const filter = this.filter();
    return this.orders().filter((order) => {
      if (filter !== 'all' && order.status !== filter) {
        return false;
      }
      if (term) {
        const haystack =
          `${order.id} ${order.customer.fullName} ${order.customer.email} ${order.customer.city}`.toLowerCase();
        if (!haystack.includes(term)) {
          return false;
        }
      }
      return true;
    });
  });

  protected readonly peak = computed(() =>
    Math.max(1, ...this.revenueByDay().map((day) => day.value)),
  );

  protected barHeight(value: number): number {
    return Math.max(3, Math.round((value / this.peak()) * 100));
  }

  protected countFor(status: StatusFilter): number {
    return status === 'all' ? this.orders().length : this.statusCounts()[status];
  }

  protected itemCount(order: Order): number {
    return order.items.reduce((total, item) => total + item.qty, 0);
  }

  protected onSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected toggle(orderId: string): void {
    this.expanded.set(this.expanded() === orderId ? null : orderId);
  }

  protected onStatusChange(order: Order, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as OrderStatus;
    this.orderService.updateStatus(order.id, status);
    this.toast.show(`${order.id} marked ${status}`);
  }

  protected resetDemoData(): void {
    if (window.confirm('Replace the current orders with the seeded demo set?')) {
      this.orderService.resetDemoData();
      this.expanded.set(null);
      this.toast.show('Demo orders reset');
    }
  }
}
