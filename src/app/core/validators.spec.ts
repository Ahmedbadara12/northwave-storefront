import { FormControl } from '@angular/forms';
import { cardNumberValidator, expiryValidator, luhnValid } from './validators';

describe('validators', () => {
  describe('luhnValid', () => {
    it('accepts card numbers with a valid checksum', () => {
      expect(luhnValid('4242424242424242')).toBe(true);
      expect(luhnValid('5555555555554444')).toBe(true);
    });

    it('rejects numbers whose checksum is wrong', () => {
      expect(luhnValid('4242424242424241')).toBe(false);
      expect(luhnValid('1234567812345678')).toBe(false);
    });
  });

  describe('cardNumberValidator', () => {
    it('leaves empty input to the required validator', () => {
      expect(cardNumberValidator(new FormControl(''))).toBeNull();
    });

    it('ignores spaces the formatter adds', () => {
      expect(cardNumberValidator(new FormControl('4242 4242 4242 4242'))).toBeNull();
    });

    it('reports a length error outside 13 to 19 digits', () => {
      expect(cardNumberValidator(new FormControl('4242'))).toEqual({
        cardNumber: 'Card numbers have 13 to 19 digits',
      });
    });

    it('reports a checksum error for a well shaped but invalid number', () => {
      expect(cardNumberValidator(new FormControl('4242 4242 4242 4241'))).toEqual({
        cardNumber: 'That card number does not look right',
      });
    });
  });

  describe('expiryValidator', () => {
    it('leaves empty input alone', () => {
      expect(expiryValidator(new FormControl(''))).toBeNull();
    });

    it('requires the MM/YY shape', () => {
      expect(expiryValidator(new FormControl('12/2030'))).toEqual({ expiry: 'Use MM/YY' });
    });

    it('rejects impossible months', () => {
      expect(expiryValidator(new FormControl('13/30'))).toEqual({
        expiry: 'Month must be 01 to 12',
      });
    });

    it('rejects cards that expired before this month', () => {
      expect(expiryValidator(new FormControl('01/20'))).toEqual({
        expiry: 'That card has expired',
      });
    });

    it('accepts the current month and future dates', () => {
      const now = new Date();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const year = String(now.getFullYear() + 2).slice(-2);
      expect(expiryValidator(new FormControl(`${month}/${year}`))).toBeNull();
    });
  });
});
