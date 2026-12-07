import { AbstractControl, ValidationErrors } from '@angular/forms';

export function luhnValid(digits: string): boolean {
  let sum = 0;
  let double = false;
  for (let index = digits.length - 1; index >= 0; index -= 1) {
    let digit = Number(digits[index]);
    if (double) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
    double = !double;
  }
  return sum % 10 === 0;
}

export function cardNumberValidator(control: AbstractControl): ValidationErrors | null {
  const raw = String(control.value ?? '').replace(/\s+/g, '');
  if (!raw) {
    return null;
  }
  if (!/^\d{13,19}$/.test(raw)) {
    return { cardNumber: 'Card numbers have 13 to 19 digits' };
  }
  if (!luhnValid(raw)) {
    return { cardNumber: 'That card number does not look right' };
  }
  return null;
}

export function expiryValidator(control: AbstractControl): ValidationErrors | null {
  const raw = String(control.value ?? '').trim();
  if (!raw) {
    return null;
  }
  const match = /^(\d{2})\s*\/\s*(\d{2})$/.exec(raw);
  if (!match) {
    return { expiry: 'Use MM/YY' };
  }
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) {
    return { expiry: 'Month must be 01 to 12' };
  }
  const expiryStart = new Date(year, month - 1, 1);
  const thisMonth = new Date();
  thisMonth.setDate(1);
  thisMonth.setHours(0, 0, 0, 0);
  if (expiryStart < thisMonth) {
    return { expiry: 'That card has expired' };
  }
  return null;
}
