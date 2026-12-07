import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { ToastService } from '../../core/services/toast.service';
import { cardNumberValidator, expiryValidator } from '../../core/validators';

@Component({
  selector: 'app-checkout',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Checkout {
  private readonly fb = inject(FormBuilder);
  private readonly orders = inject(OrderService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  protected readonly cart = inject(CartService);

  protected readonly submitting = signal(false);
  protected readonly attempted = signal(false);
  protected readonly finished = signal(false);

  protected readonly countries = [
    'Egypt',
    'United Arab Emirates',
    'Saudi Arabia',
    'United Kingdom',
    'Germany',
    'France',
    'United States',
    'Canada',
  ];

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9][0-9\s()-]{6,19}$/)]],
    fullName: ['', [Validators.required, Validators.minLength(3)]],
    address: ['', [Validators.required, Validators.minLength(6)]],
    city: ['', [Validators.required, Validators.minLength(2)]],
    region: ['', [Validators.required, Validators.minLength(2)]],
    postalCode: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9][A-Za-z0-9\s-]{2,9}$/)]],
    country: ['Egypt', [Validators.required]],
    cardName: ['', [Validators.required, Validators.minLength(3)]],
    cardNumber: ['', [Validators.required, cardNumberValidator]],
    expiry: ['', [Validators.required, expiryValidator]],
    cvc: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
    notes: ['', [Validators.maxLength(200)]],
  });

  protected readonly itemCount = computed(() => this.cart.count());

  protected isInvalid(name: string): boolean {
    const control = this.form.get(name);
    if (!control) {
      return false;
    }
    return control.invalid && (control.touched || this.attempted());
  }

  protected errorMessage(name: string): string {
    const control = this.form.get(name);
    const errors = control?.errors;
    if (!errors) {
      return '';
    }
    if (errors['required']) {
      return 'This field is required';
    }
    if (errors['email']) {
      return 'Enter a valid email address';
    }
    if (errors['minlength']) {
      return `Use at least ${errors['minlength'].requiredLength} characters`;
    }
    if (errors['maxlength']) {
      return `Keep it under ${errors['maxlength'].requiredLength} characters`;
    }
    if (errors['pattern']) {
      if (name === 'cvc') {
        return 'CVC is 3 or 4 digits';
      }
      if (name === 'phone') {
        return 'Enter a reachable phone number';
      }
      if (name === 'postalCode') {
        return 'Enter a valid postal code';
      }
      return 'Check the format';
    }
    if (errors['cardNumber']) {
      return String(errors['cardNumber']);
    }
    if (errors['expiry']) {
      return String(errors['expiry']);
    }
    return 'Check this field';
  }

  protected onCardInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 19);
    const grouped = digits.replace(/(\d{4})(?=\d)/g, '$1 ');
    input.value = grouped;
    this.form.controls.cardNumber.setValue(grouped);
  }

  protected onExpiryInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const digits = input.value.replace(/\D/g, '').slice(0, 4);
    const formatted = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    input.value = formatted;
    this.form.controls.expiry.setValue(formatted);
  }

  protected useDemoCard(): void {
    this.form.patchValue({
      cardName: this.form.controls.fullName.value || 'Ahmed Badr',
      cardNumber: '4242 4242 4242 4242',
      expiry: '11/29',
      cvc: '123',
    });
  }

  protected async placeOrder(): Promise<void> {
    if (this.submitting()) {
      return;
    }
    this.attempted.set(true);
    this.form.markAllAsTouched();

    if (this.cart.isEmpty()) {
      this.toast.show('Your bag is empty');
      return;
    }

    if (this.form.invalid) {
      this.toast.show('Check the highlighted fields');
      const firstInvalid = document.querySelector('.field.has-error');
      firstInvalid?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    this.submitting.set(true);
    const value = this.form.getRawValue();
    const order = this.orders.create({
      customer: {
        fullName: value.fullName.trim(),
        email: value.email.trim(),
        phone: value.phone.trim(),
        address: value.address.trim(),
        city: value.city.trim(),
        region: value.region.trim(),
        postalCode: value.postalCode.trim(),
        country: value.country,
      },
      entries: this.cart.entries(),
      promoCode: this.cart.promo(),
      notes: value.notes.trim() || undefined,
    });

    this.finished.set(true);
    await this.router.navigate(['/confirmation', order.id]);
    this.cart.clear();
    this.submitting.set(false);
  }
}
