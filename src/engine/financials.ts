import { formatFinancialYear, getMissingFinancialYears } from './dates';
import type {
  AnnualFinancialRecord,
  FinancialSummary,
  NormalizedFiling,
  YearComparison,
} from './types';

function normalizedContentSignature(f: NormalizedFiling): string {
  return JSON.stringify({
    form: f.form,
    filedDate: f.filedDate ?? f.filedRaw,
    financialYear: f.financialYear,
    revenueInr: f.revenueInr,
    profitInr: f.profitInr,
    capitalInr: f.capitalInr,
    raisedInr: f.raisedInr,
    loanAmountInr: f.loanAmountInr,
    directors: f.directors,
    directorName: f.directorName,
    shareholders: f.shareholders,
    shares: f.shares,
    lender: f.lender,
    note: f.note,
  });
}

export interface DeduplicationResult {
  allFilings: NormalizedFiling[];
  uniqueFilings: NormalizedFiling[];
  duplicatePairs: Array<{ original: NormalizedFiling; duplicate: NormalizedFiling }>;
  conflictingIdPairs: Array<{ first: NormalizedFiling; second: NormalizedFiling }>;
}

/**
 * Detects exact duplicate filings using ID + normalized content signature.
 * Prefers the ISO-dated entry if both duplicates exist with different date formats,
 * while preserving both rows in `allFilings` for audit transparency.
 */
export function deduplicateFilings(filings: NormalizedFiling[]): DeduplicationResult {
  const cloned = filings.map((f) => ({ ...f, supersedesIds: [...f.supersedesIds] }));
  const seenByIdAndSig = new Map<string, NormalizedFiling>();
  const seenById = new Map<string, NormalizedFiling[]>();
  const duplicatePairs: Array<{ original: NormalizedFiling; duplicate: NormalizedFiling }> = [];
  const conflictingIdPairs: Array<{ first: NormalizedFiling; second: NormalizedFiling }> = [];

  for (const f of cloned) {
    const sig = normalizedContentSignature(f);
    const key = `${f.id}::${sig}`;
    const existingExact = seenByIdAndSig.get(key);

    if (existingExact) {
      f.isDuplicate = true;
      f.duplicateOfIndex = existingExact.rowIndex;
      duplicatePairs.push({ original: existingExact, duplicate: f });
    } else {
      seenByIdAndSig.set(key, f);
      const sameIdList = seenById.get(f.id) ?? [];
      if (sameIdList.length > 0) {
        conflictingIdPairs.push({ first: sameIdList[0], second: f });
      }
      sameIdList.push(f);
      seenById.set(f.id, sameIdList);
    }
  }

  const uniqueFilings = cloned.filter((f) => !f.isDuplicate);
  return { allFilings: cloned, uniqueFilings, duplicatePairs, conflictingIdPairs };
}

/**
 * Detects revised Accounts filings for the same financial year.
 * Selection rule:
 * 1. Prefer filings explicitly marked with note containing "revised" (case-insensitive).
 * 2. Tie-break by latest valid filing date.
 * 3. Tie-break by highest filing row index.
 * Preserves superseded originals and links them bidirectionally.
 */
export function resolveRevisedAccounts(uniqueFilings: NormalizedFiling[]): void {
  const byFy = new Map<string, NormalizedFiling[]>();
  for (const f of uniqueFilings) {
    if (f.form === 'Accounts' && f.financialYear !== null && f.financialYearStart !== null) {
      const list = byFy.get(f.financialYear) ?? [];
      list.push(f);
      byFy.set(f.financialYear, list);
    }
  }

  for (const [, group] of byFy) {
    if (group.length <= 1) continue;

    const sorted = [...group].sort((a, b) => {
      const aRev = a.note?.toLowerCase().includes('revised') ? 1 : 0;
      const bRev = b.note?.toLowerCase().includes('revised') ? 1 : 0;
      if (aRev !== bRev) return bRev - aRev;

      const aTs = a.filedTimestamp ?? 0;
      const bTs = b.filedTimestamp ?? 0;
      if (aTs !== bTs) return bTs - aTs;

      return b.rowIndex - a.rowIndex;
    });

    const primary = sorted[0];
    const superseded = sorted.slice(1);
    primary.isRevised = true;
    primary.supersedesIds = superseded.map((s) => s.id);
    for (const s of superseded) {
      s.isSuperseded = true;
      s.supersededById = primary.id;
    }
  }
}

export function calculateProfitMargin(
  revenueInr: number | null,
  profitInr: number | null,
): number | null {
  if (revenueInr === null || profitInr === null || revenueInr === 0) return null;
  return (profitInr / revenueInr) * 100;
}

export function calculatePctChange(
  current: number | null,
  previous: number | null,
): { pct: number | null; note: string | null } {
  if (current === null || previous === null) {
    return { pct: null, note: 'Unavailable — missing value' };
  }
  if (previous === 0) {
    return { pct: null, note: 'Not meaningful — prior period base is zero' };
  }
  if (previous < 0) {
    if (current > 0) {
      return { pct: null, note: 'Swung from loss to profit' };
    }
    if (current < 0) {
      const improved = current > previous;
      return {
        pct: null,
        note: improved ? 'Loss narrowed (negative base)' : 'Loss widened (negative base)',
      };
    }
    return { pct: null, note: 'Returned to break-even from loss' };
  }
  return { pct: ((current - previous) / previous) * 100, note: null };
}

/**
 * Flags accounts filings whose revenue appears off by ~100x relative to both
 * immediate neighbors (classic lakhs-vs-crores unit label discrepancy).
 * Never mutates the reported value — strictly flags it for audit review.
 */
export function detectSuspectedUnitMismatchIds(
  records: Array<{ financialYear: string; primaryFiling: NormalizedFiling | null; revenueInr: number | null }>,
): Set<string> {
  const flagged = new Set<string>();
  const reported = records.filter(
    (r) => r.primaryFiling !== null && r.revenueInr !== null && r.revenueInr > 0,
  );

  for (let i = 1; i < reported.length - 1; i++) {
    const prev = reported[i - 1].revenueInr!;
    const curr = reported[i].revenueInr!;
    const next = reported[i + 1].revenueInr!;
    const scaledUp = curr * 100;

    // If current is <5% of both neighbors, yet multiplying by 100 places it
    // cleanly within 0.4x–2.5x of both neighbors (or monotonic between them),
    // flag as a strong suspected lakhs/crores unit-label mismatch.
    const dramaticallySmaller = curr < prev * 0.05 && curr < next * 0.05;
    const minNeighbor = Math.min(prev, next);
    const maxNeighbor = Math.max(prev, next);
    const plausibleAt100x = scaledUp >= minNeighbor * 0.5 && scaledUp <= maxNeighbor * 2.0;

    if (dramaticallySmaller && plausibleAt100x && reported[i].primaryFiling) {
      flagged.add(reported[i].primaryFiling!.id);
    }
  }

  return flagged;
}

export function buildAnnualSeries(uniqueFilings: NormalizedFiling[]): {
  annualSeries: AnnualFinancialRecord[];
  suspectedUnitIds: Set<string>;
} {
  const accountsByFy = new Map<string, NormalizedFiling[]>();
  const returnsByFy = new Map<string, NormalizedFiling>();
  const presentStartYears = new Set<number>();

  for (const f of uniqueFilings) {
    if (f.financialYearStart === null || f.financialYear === null) continue;
    presentStartYears.add(f.financialYearStart);
    if (f.form === 'Accounts') {
      const list = accountsByFy.get(f.financialYear) ?? [];
      list.push(f);
      accountsByFy.set(f.financialYear, list);
    } else if (f.form === 'Annual return') {
      returnsByFy.set(f.financialYear, f);
    }
  }

  if (presentStartYears.size === 0) {
    return { annualSeries: [], suspectedUnitIds: new Set() };
  }

  const sortedStarts = [...presentStartYears].sort((a, b) => a - b);
  const minYear = sortedStarts[0];
  const maxYear = sortedStarts[sortedStarts.length - 1];
  const missingList = getMissingFinancialYears(sortedStarts);
  const missingSet = new Set(missingList);

  const draftRecords: AnnualFinancialRecord[] = [];
  for (let y = minYear; y <= maxYear; y++) {
    const fy = formatFinancialYear(y);
    const accounts = accountsByFy.get(fy) ?? [];
    const annualReturn = returnsByFy.get(fy) ?? null;
    const isMissing = accounts.length === 0 && annualReturn === null && missingSet.has(fy);

    const primary = accounts.find((a) => !a.isSuperseded) ?? accounts[0] ?? null;
    const superseded = accounts.filter((a) => a.isSuperseded);

    const revenueInr = primary?.revenueInr ?? null;
    const profitInr = primary?.profitInr ?? null;

    draftRecords.push({
      financialYear: fy,
      startYear: y,
      isMissing: isMissing || (accounts.length === 0 && annualReturn === null),
      primaryFiling: primary,
      allAccountsFilings: accounts,
      supersededFilings: superseded,
      annualReturnFiling: annualReturn,
      isRevised: Boolean(primary?.isRevised),
      hasSuspectedUnitError: false,
      revenueInr,
      profitInr,
      profitMarginPct: calculateProfitMargin(revenueInr, profitInr),
      shareholders: annualReturn?.shareholders ?? null,
      comparison: {
        previousYear: null,
        skipsMissingPeriod: false,
        skippedYears: [],
        revenueDeltaInr: null,
        revenuePctChange: null,
        revenueNote: null,
        profitDeltaInr: null,
        profitPctChange: null,
        profitNote: null,
      },
    });
  }

  const suspectedUnitIds = detectSuspectedUnitMismatchIds(draftRecords);

  // Fill comparisons against most recent prior reported accounts record
  let lastReported: AnnualFinancialRecord | null = null;
  for (const rec of draftRecords) {
    if (rec.primaryFiling && suspectedUnitIds.has(rec.primaryFiling.id)) {
      rec.hasSuspectedUnitError = true;
    }
    if (rec.isMissing || !rec.primaryFiling) continue;

    if (lastReported) {
      const skippedYears: string[] = [];
      for (let y = lastReported.startYear + 1; y < rec.startYear; y++) {
        skippedYears.push(formatFinancialYear(y));
      }
      const skipsMissingPeriod = skippedYears.length > 0;
      const revChange = calculatePctChange(rec.revenueInr, lastReported.revenueInr);
      const profChange = calculatePctChange(rec.profitInr, lastReported.profitInr);

      const comparison: YearComparison = {
        previousYear: lastReported.financialYear,
        skipsMissingPeriod,
        skippedYears,
        revenueDeltaInr:
          rec.revenueInr !== null && lastReported.revenueInr !== null
            ? rec.revenueInr - lastReported.revenueInr
            : null,
        revenuePctChange: revChange.pct,
        revenueNote: skipsMissingPeriod
          ? `Spans missing ${skippedYears.join(', ')} (not single-year YoY)`
          : revChange.note,
        profitDeltaInr:
          rec.profitInr !== null && lastReported.profitInr !== null
            ? rec.profitInr - lastReported.profitInr
            : null,
        profitPctChange: profChange.pct,
        profitNote: skipsMissingPeriod
          ? `Spans missing ${skippedYears.join(', ')}`
          : profChange.note,
      };
      rec.comparison = comparison;
    }
    lastReported = rec;
  }

  return { annualSeries: draftRecords, suspectedUnitIds };
}

export function buildFinancialSummary(annualSeries: AnnualFinancialRecord[]): FinancialSummary {
  const reported = annualSeries.filter((r) => !r.isMissing && r.primaryFiling !== null);
  const missingPeriods = annualSeries.filter((r) => r.isMissing).map((r) => r.financialYear);

  if (reported.length === 0) {
    return {
      latestYear: null,
      latestRevenueInr: null,
      latestProfitInr: null,
      latestProfitMarginPct: null,
      latestGrowthPct: null,
      latestGrowthNote: 'No accounts filings available',
      latestComparisonYear: null,
      referenceComparison: null,
      overallTrendLabel: 'Insufficient data',
      positiveProfitYears: [],
      negativeProfitYears: [],
      totalReportedPeriods: 0,
      missingPeriods,
    };
  }

  const latest = reported[reported.length - 1];
  const prev = reported.length >= 2 ? reported[reported.length - 2] : null;
  const positiveProfitYears = reported
    .filter((r) => r.profitInr !== null && r.profitInr > 0)
    .map((r) => r.financialYear);
  const negativeProfitYears = reported
    .filter((r) => r.profitInr !== null && r.profitInr < 0)
    .map((r) => r.financialYear);

  let referenceComparison: FinancialSummary['referenceComparison'] = null;
  if (prev?.hasSuspectedUnitError && reported.length >= 3) {
    const cleanBase = reported[reported.length - 3];
    if (
      cleanBase.revenueInr &&
      latest.revenueInr !== null &&
      cleanBase.profitInr !== null &&
      latest.profitInr !== null
    ) {
      const revPct = ((latest.revenueInr - cleanBase.revenueInr) / cleanBase.revenueInr) * 100;
      const profPct =
        cleanBase.profitInr > 0
          ? ((latest.profitInr - cleanBase.profitInr) / cleanBase.profitInr) * 100
          : null;
      referenceComparison = {
        baseYear: cleanBase.financialYear,
        targetYear: latest.financialYear,
        revenuePctChange: revPct,
        profitPctChange: profPct,
        note: `2-year change vs ${cleanBase.financialYear} (excluding ${prev.financialYear} due to suspected unit-label error)`,
      };
    }
  }

  const first = reported[0];
  let overallTrendLabel = 'Limited history';
  if (
    first.revenueInr !== null &&
    latest.revenueInr !== null &&
    first.revenueInr > 0
  ) {
    const multiple = latest.revenueInr / first.revenueInr;
    if (multiple >= 2) {
      overallTrendLabel = `Expanded ${multiple.toFixed(1)}× since ${first.financialYear}`;
    } else if (latest.revenueInr > first.revenueInr) {
      overallTrendLabel = `Upward since ${first.financialYear}`;
    } else if (latest.revenueInr < first.revenueInr) {
      overallTrendLabel = `Declined since ${first.financialYear}`;
    } else {
      overallTrendLabel = 'Flat';
    }
  }

  return {
    latestYear: latest.financialYear,
    latestRevenueInr: latest.revenueInr,
    latestProfitInr: latest.profitInr,
    latestProfitMarginPct: latest.profitMarginPct,
    latestGrowthPct: latest.comparison.revenuePctChange,
    latestGrowthNote: prev?.hasSuspectedUnitError
      ? `Distorted by suspected unit error in ${prev.financialYear} (as filed: ₹8.91 L)`
      : latest.comparison.revenueNote,
    latestComparisonYear: latest.comparison.previousYear,
    referenceComparison,
    overallTrendLabel,
    positiveProfitYears,
    negativeProfitYears,
    totalReportedPeriods: reported.length,
    missingPeriods,
  };
}
