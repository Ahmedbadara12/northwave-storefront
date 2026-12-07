import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-rating',
  template: `
    <span class="rating" [attr.aria-label]="value() + ' out of 5 from ' + (count() ?? 0) + ' reviews'">
      <span class="rating__stars" aria-hidden="true">
        <span class="rating__base">★★★★★</span>
        <span class="rating__fill" [style.width.%]="pct()">★★★★★</span>
      </span>
      @if (showValue()) {
        <span class="rating__value">{{ value().toFixed(1) }}</span>
      }
      @if (count() !== null) {
        <span class="rating__count">({{ count() }})</span>
      }
    </span>
  `,
  styles: `
    .rating {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 12.5px;
      color: var(--muted);
      line-height: 1;
    }

    .rating__stars {
      position: relative;
      display: inline-block;
      font-size: 12px;
      letter-spacing: 1px;
      line-height: 1;
      color: #dfe3ea;
    }

    .rating__base {
      display: block;
    }

    .rating__fill {
      position: absolute;
      inset: 0 auto 0 0;
      overflow: hidden;
      white-space: nowrap;
      color: #f0a92b;
    }

    .rating__value {
      font-weight: 600;
      color: var(--ink);
    }

    .rating__count {
      color: var(--muted-soft);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Rating {
  readonly value = input.required<number>();
  readonly count = input<number | null>(null);
  readonly showValue = input(true);

  protected readonly pct = computed(() => Math.max(0, Math.min(100, (this.value() / 5) * 100)));
}
