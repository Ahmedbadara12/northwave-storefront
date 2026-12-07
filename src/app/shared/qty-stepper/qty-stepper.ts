import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';

@Component({
  selector: 'app-qty-stepper',
  template: `
    <div class="qty" [class.qty--sm]="size() === 'sm'">
      <button
        type="button"
        class="qty__btn"
        (click)="decrease()"
        [disabled]="value() <= min()"
        [attr.aria-label]="'Decrease quantity of ' + label()"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">
          <path d="M5 12h14" />
        </svg>
      </button>
      <input
        class="qty__value"
        type="number"
        [value]="value()"
        [min]="min()"
        [max]="max()"
        [attr.aria-label]="'Quantity of ' + label()"
        (change)="onInput($event)"
      />
      <button
        type="button"
        class="qty__btn"
        (click)="increase()"
        [disabled]="value() >= max()"
        [attr.aria-label]="'Increase quantity of ' + label()"
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>
    </div>
  `,
  styles: `
    .qty {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--line-strong);
      border-radius: var(--radius-pill);
      background: var(--surface);
      height: 44px;
      padding: 0 4px;
    }

    .qty--sm {
      height: 36px;
    }

    .qty__btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      color: var(--ink);
      transition: background-color 0.14s ease;
    }

    .qty--sm .qty__btn {
      width: 26px;
      height: 26px;
    }

    .qty__btn:hover:not(:disabled) {
      background: #f1f2f6;
    }

    .qty__btn:disabled {
      opacity: 0.32;
      cursor: not-allowed;
    }

    .qty__value {
      width: 34px;
      border: 0;
      background: none;
      text-align: center;
      font-weight: 600;
      font-size: 14px;
      outline: none;
      -moz-appearance: textfield;
      appearance: textfield;
    }

    .qty__value::-webkit-outer-spin-button,
    .qty__value::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QtyStepper {
  readonly value = model.required<number>();
  readonly min = input(1);
  readonly max = input(99);
  readonly size = input<'sm' | 'md'>('md');
  readonly label = input('item');

  protected increase(): void {
    this.value.set(Math.min(this.max(), this.value() + 1));
  }

  protected decrease(): void {
    this.value.set(Math.max(this.min(), this.value() - 1));
  }

  protected onInput(event: Event): void {
    const raw = Number((event.target as HTMLInputElement).value);
    const next = Number.isFinite(raw) ? Math.floor(raw) : this.min();
    this.value.set(Math.max(this.min(), Math.min(this.max(), next)));
    (event.target as HTMLInputElement).value = String(this.value());
  }
}
