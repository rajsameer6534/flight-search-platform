import { CurrencyCode } from '../types';

export const CURRENCY_RATES: Record<CurrencyCode, { symbol: string; rateFromINR: number; name: string }> = {
  INR: { symbol: '₹', rateFromINR: 1, name: 'Indian Rupee' },
  USD: { symbol: '$', rateFromINR: 0.012, name: 'US Dollar' },
  EUR: { symbol: '€', rateFromINR: 0.011, name: 'Euro' },
  GBP: { symbol: '£', rateFromINR: 0.0094, name: 'British Pound' },
  AED: { symbol: 'د.إ', rateFromINR: 0.044, name: 'UAE Dirham' },
  SGD: { symbol: 'S$', rateFromINR: 0.016, name: 'Singapore Dollar' },
  CAD: { symbol: 'CA$', rateFromINR: 0.016, name: 'Canadian Dollar' },
  AUD: { symbol: 'AU$', rateFromINR: 0.018, name: 'Australian Dollar' },
};

export function formatPrice(amountInINR: number, currency: CurrencyCode = 'INR'): string {
  const config = CURRENCY_RATES[currency] || CURRENCY_RATES.INR;
  const converted = Math.round(amountInINR * config.rateFromINR);
  return `${config.symbol} ${converted.toLocaleString('en-US')}`;
}
