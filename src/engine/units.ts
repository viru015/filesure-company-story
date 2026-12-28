import type { FinancialUnit } from './types';

export const UNIT_MULTIPLIERS: Record<FinancialUnit, number> = {
  rupees: 1,
  lakhs: 100_000,
  crores: 10_000_000,
};

const UNIT_ALIASES: Record<string, FinancialUnit> = {
  rupee: 'rupees',
  rupees: 'rupees',
  inr: 'rupees',
  rs: 'rupees',
  'rs.': 'rupees',
  lakh: 'lakhs',
  lakhs: 'lakhs',
  lac: 'lakhs',
  lacs: 'lakhs',
  crore: 'crores',
  crores: 'crores',
  cr: 'crores',
  'cr.': 'crores',
};

export function parseFinancialUnit(raw: unknown): FinancialUnit | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim().toLowerCase();
  return UNIT_ALIASES[cleaned] ?? null;
}

export function normalizeToInr(value: number | null, unit: FinancialUnit | null): number | null {
  if (value === null || !Number.isFinite(value) || unit === null) return null;
  const result = value * UNIT_MULTIPLIERS[unit];
  // Avoid IEEE-754 noise like 21470000.000000004 for decimal lakhs/crores
  return Math.round(result * 100) / 100;
}

const inrFormatter0 = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export function formatExactInr(amount: number | null): string {
  if (amount === null || !Number.isFinite(amount)) return '—';
  const sign = amount < 0 ? '−' : '';
  return `${sign}₹${inrFormatter0.format(Math.abs(Math.round(amount)))}`;
}

/**
 * Formats an INR amount into a readable Indian short unit (₹ Cr / ₹ L / ₹).
 * Uses true minus sign `−` for clean tabular typography.
 */
export function formatInrCompact(amount: number | null, decimals = 2): string {
  if (amount === null || !Number.isFinite(amount)) return '—';
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '−' : '';

  if (abs >= 10_000_000) {
    return `${sign}₹${(abs / 10_000_000).toFixed(decimals)} Cr`;
  }
  if (abs >= 100_000) {
    return `${sign}₹${(abs / 100_000).toFixed(decimals)} L`;
  }
  return `${sign}₹${inrFormatter0.format(Math.round(abs))}`;
}

export function formatInrLakhs(amount: number | null, decimals = 2): string {
  if (amount === null || !Number.isFinite(amount)) return '—';
  const sign = amount < 0 ? '−' : '';
  return `${sign}₹${(Math.abs(amount) / 100_000).toFixed(decimals)} L`;
}

export function formatPercent(value: number | null, decimals = 1, showPlus = false): string {
  if (value === null || !Number.isFinite(value)) return '—';
  const sign = value < 0 ? '−' : showPlus && value > 0 ? '+' : '';
  return `${sign}${Math.abs(value).toFixed(decimals)}%`;
}
