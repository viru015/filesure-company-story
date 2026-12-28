import type { DateFormatDetected } from './types';

export interface ParsedDate {
  isoDate: string | null;
  timestamp: number | null;
  format: DateFormatDetected;
  valid: boolean;
}

function isValidCalendarDate(year: number, month: number, day: number): boolean {
  if (year < 1800 || year > 2200 || month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function parseFilingDate(raw: unknown): ParsedDate {
  if (typeof raw !== 'string') {
    return { isoDate: null, timestamp: null, format: 'UNKNOWN', valid: false };
  }
  const trimmed = raw.trim();

  // ISO: YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    if (!isValidCalendarDate(year, month, day)) {
      return { isoDate: null, timestamp: null, format: 'ISO', valid: false };
    }
    const isoDate = `${year}-${pad2(month)}-${pad2(day)}`;
    return {
      isoDate,
      timestamp: Date.UTC(year, month - 1, day),
      format: 'ISO',
      valid: true,
    };
  }

  // Indian DD/MM/YYYY
  const dmyMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (dmyMatch) {
    const day = Number(dmyMatch[1]);
    const month = Number(dmyMatch[2]);
    const year = Number(dmyMatch[3]);
    if (!isValidCalendarDate(year, month, day)) {
      return { isoDate: null, timestamp: null, format: 'DD/MM/YYYY', valid: false };
    }
    const isoDate = `${year}-${pad2(month)}-${pad2(day)}`;
    return {
      isoDate,
      timestamp: Date.UTC(year, month - 1, day),
      format: 'DD/MM/YYYY',
      valid: true,
    };
  }

  return { isoDate: null, timestamp: null, format: 'UNKNOWN', valid: false };
}

export function formatDisplayDate(isoDate: string | null): string {
  if (!isoDate) return 'Invalid date';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function daysBetweenIso(fromIso: string, toIso: string): number {
  const from = parseFilingDate(fromIso).timestamp;
  const to = parseFilingDate(toIso).timestamp;
  if (from === null || to === null) return 0;
  return Math.round((to - from) / 86_400_000);
}

/**
 * Parses an Indian Financial Year label such as "2021-22" or "2021–22".
 * Returns start year (e.g. 2021) or null if invalid.
 */
export function parseFinancialYearStart(fy: unknown): number | null {
  if (typeof fy !== 'string') return null;
  const trimmed = fy.trim();
  const match = /^(\d{4})[-–](\d{2})$/.exec(trimmed);
  if (!match) return null;
  const start = Number(match[1]);
  const endTwo = Number(match[2]);
  const expectedEndTwo = (start + 1) % 100;
  if (endTwo !== expectedEndTwo) return null;
  return start;
}

export function formatFinancialYear(startYear: number): string {
  return `${startYear}-${String((startYear + 1) % 100).padStart(2, '0')}`;
}

export function formatFinancialYearDisplay(fy: string | null): string {
  if (!fy) return '—';
  const start = parseFinancialYearStart(fy);
  if (start === null) return fy;
  return `FY ${start}–${String((start + 1) % 100).padStart(2, '0')}`;
}

export function getMissingFinancialYears(presentStartYears: number[]): string[] {
  if (presentStartYears.length < 2) return [];
  const uniqueSorted = [...new Set(presentStartYears)].sort((a, b) => a - b);
  const min = uniqueSorted[0];
  const max = uniqueSorted[uniqueSorted.length - 1];
  const presentSet = new Set(uniqueSorted);
  const missing: string[] = [];
  for (let y = min; y <= max; y++) {
    if (!presentSet.has(y)) {
      missing.push(formatFinancialYear(y));
    }
  }
  return missing;
}
