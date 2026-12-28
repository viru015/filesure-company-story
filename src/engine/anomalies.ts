import { daysBetweenIso, formatDisplayDate, formatFinancialYearDisplay } from './dates';
import type { AnnualFinancialRecord, AnomalyRecord, NormalizedFiling } from './types';
import { formatExactInr, formatInrCompact, formatPercent } from './units';

export interface AnomalyDetectionInput {
  allFilings: NormalizedFiling[];
  uniqueFilings: NormalizedFiling[];
  duplicatePairs: Array<{ original: NormalizedFiling; duplicate: NormalizedFiling }>;
  conflictingIdPairs: Array<{ first: NormalizedFiling; second: NormalizedFiling }>;
  annualSeries: AnnualFinancialRecord[];
  suspectedUnitIds: Set<string>;
}

const SEVERITY_RANK: Record<AnomalyRecord['severity'], number> = {
  critical: 0,
  high: 1,
  medium: 2,
  info: 3,
};

export function detectAnomalies(input: AnomalyDetectionInput): AnomalyRecord[] {
  const {
    allFilings,
    uniqueFilings,
    duplicatePairs,
    conflictingIdPairs,
    annualSeries,
    suspectedUnitIds,
  } = input;

  const anomalies: AnomalyRecord[] = [];
  let seq = 1;
  const nextId = () => `ANM-${String(seq++).padStart(2, '0')}`;

  // 1. Suspected unit-label mismatch (e.g., S1239 FY 2023-24 filed in lakhs vs crores)
  for (const rec of annualSeries) {
    if (rec.hasSuspectedUnitError && rec.primaryFiling) {
      const f = rec.primaryFiling;
      const idx = annualSeries.indexOf(rec);
      const prev = annualSeries.slice(0, idx).reverse().find((r) => !r.isMissing && r.revenueInr);
      const next = annualSeries.slice(idx + 1).find((r) => !r.isMissing && r.revenueInr);
      const impliedCroreRev = f.revenueRaw !== null ? f.revenueRaw * 10_000_000 : null;
      const impliedCroreProf = f.profitRaw !== null ? f.profitRaw * 10_000_000 : null;

      anomalies.push({
        id: nextId(),
        title: `Suspected unit-label error in ${formatFinancialYearDisplay(rec.financialYear)} accounts (${f.id})`,
        severity: 'critical',
        category: 'Unit & Scale',
        status: 'unresolved',
        classification: 'data-error',
        affectedFilingIds: [f.id],
        affectedFinancialYears: [rec.financialYear],
        observed: `${f.id} reports revenue of ${f.revenueRaw} and profit of ${f.profitRaw} with unit "${f.rawUnit}" (${formatExactInr(f.revenueInr)} revenue, ${formatExactInr(f.profitInr)} profit). Adjacent years report ${prev ? `${formatInrCompact(prev.revenueInr)} (${formatFinancialYearDisplay(prev.financialYear)})` : 'much higher revenue'} and ${next ? `${formatInrCompact(next.revenueInr)} (${formatFinancialYearDisplay(next.financialYear)})` : 'much higher revenue'}. Notably, the profit margin (${formatPercent(rec.profitMarginPct, 2)}) closely matches adjacent years (${formatPercent(prev?.profitMarginPct ?? null, 2)} and ${formatPercent(next?.profitMarginPct ?? null, 2)}).`,
        whyItMatters: `A 100× unit-label discrepancy ("lakhs" entered instead of "crores") makes FY 2023–24 look like a −98.6% collapse followed by a +12,521.8% surge in FY 2024–25. If the figures were actually crores, they would be ${formatInrCompact(impliedCroreRev)} revenue and ${formatInrCompact(impliedCroreProf)} profit.`,
        actionTaken: `Kept the reported value strictly as filed (${formatInrCompact(f.revenueInr)} revenue) without silently altering the unit. Marked clearly on charts, KPIs, and comparisons, and surfaced a 2-year reference growth comparison (FY 2022–23 → FY 2024–25).`,
        resolutionNote: 'Unresolved — requires verification against the original signed financial statements or an amended MCA filing.',
      });
    }
  }

  // 2. Loan repayment preceding loan registration
  const registeredLoans = uniqueFilings.filter((f) => f.form === 'Loan registered');
  const repaidLoans = uniqueFilings.filter((f) => f.form === 'Loan repaid');
  for (const reg of registeredLoans) {
    for (const rep of repaidLoans) {
      const sameLender =
        (reg.lender ?? '').toLowerCase() === (rep.lender ?? '').toLowerCase();
      const sameAmount =
        reg.loanAmountInr !== null &&
        rep.loanAmountInr !== null &&
        reg.loanAmountInr === rep.loanAmountInr;
      if (
        sameLender &&
        sameAmount &&
        reg.filedDate &&
        rep.filedDate &&
        rep.filedDate < reg.filedDate
      ) {
        const gapDays = daysBetweenIso(rep.filedDate, reg.filedDate);
        anomalies.push({
          id: nextId(),
          title: `Loan repayment precedes registration by ${gapDays} days`,
          severity: 'critical',
          category: 'Chronology',
          status: 'unresolved',
          classification: 'data-error',
          affectedFilingIds: [rep.id, reg.id],
          affectedFinancialYears: [],
          observed: `${rep.id} (Loan repaid, ${reg.lender}, ${formatInrCompact(reg.loanAmountInr)}) is dated ${formatDisplayDate(rep.filedDate)}, which is ${gapDays} days earlier than ${reg.id} (Loan registered for the same lender and amount) on ${formatDisplayDate(reg.filedDate)}.`,
          whyItMatters: 'A loan cannot logically be repaid before it is registered. This indicates either a filing date error, a delayed charge-registration entry, or two separate facilities with identical amounts that lack unique loan reference numbers.',
          actionTaken: 'Sorted events by their reported dates and explicitly flagged the chronological contradiction on the timeline and here without inventing an explanation.',
          resolutionNote: 'Unresolved — lender charge satisfaction records and underlying loan agreements must be inspected.',
        });
      }
    }
  }

  // 3. Duplicate filings
  for (const { original, duplicate } of duplicatePairs) {
    const formatNote =
      original.dateFormat !== duplicate.dateFormat
        ? ` (filed dates differed only in format: "${original.filedRaw}" vs "${duplicate.filedRaw}")`
        : '';
    anomalies.push({
      id: nextId(),
      title: `Duplicate ${original.form.toLowerCase()} filing (${original.id})`,
      severity: 'high',
      category: 'Data Integrity',
      status: 'resolved',
      classification: 'data-error',
      affectedFilingIds: [original.id],
      affectedFinancialYears: original.financialYear ? [original.financialYear] : [],
      observed: `Filing ID ${original.id} for ${formatFinancialYearDisplay(original.financialYear)} appears twice in the raw dataset with identical normalized values (${formatInrCompact(original.revenueInr)} revenue, ${formatInrCompact(original.profitInr)} profit)${formatNote}.`,
      whyItMatters: 'Counting both copies would double-count FY 2018–19 financials, inflate filing counts, and distort trend totals.',
      actionTaken: 'Deduplicated using filing ID plus normalized content signature. Counted once in all metrics while preserving both raw rows in the audit trail.',
      resolutionNote: 'Resolved deterministically in the processing layer.',
    });
  }

  // Conflicting same-ID records (defensive check for future/alternate datasets)
  for (const { first, second } of conflictingIdPairs) {
    anomalies.push({
      id: nextId(),
      title: `Conflicting records share filing ID ${first.id}`,
      severity: 'high',
      category: 'Data Integrity',
      status: 'unresolved',
      classification: 'data-error',
      affectedFilingIds: [first.id],
      affectedFinancialYears: [first.financialYear, second.financialYear].filter(
        (y): y is string => Boolean(y),
      ),
      observed: `Two rows share filing ID ${first.id} but contain different normalized values.`,
      whyItMatters: 'Silently dropping a conflicting record could hide a material restatement or data corruption.',
      actionTaken: 'Preserved both rows for manual review instead of deduplicating them.',
      resolutionNote: 'Unresolved — requires source record verification.',
    });
  }

  // 4. Missing financial years
  const missingRecords = annualSeries.filter((r) => r.isMissing);
  for (const rec of missingRecords) {
    anomalies.push({
      id: nextId(),
      title: `Missing financial period: ${formatFinancialYearDisplay(rec.financialYear)}`,
      severity: 'high',
      category: 'Missing Period',
      status: 'unresolved',
      classification: 'data-quality',
      affectedFilingIds: [],
      affectedFinancialYears: [rec.financialYear],
      observed: `No Accounts or Annual return filing exists for ${formatFinancialYearDisplay(rec.financialYear)}, between reported periods.`,
      whyItMatters: 'Treating a missing year as zero revenue would distort charts and growth rates. A filing gap may reflect delayed statutory filing, an incomplete extract, or a compliance lapse.',
      actionTaken: 'Represented explicitly as a missing gap in the annual chart, timeline, and tables. Subsequent comparison explicitly notes that it skips this missing year.',
      resolutionNote: 'Unresolved — verify MCA filing status for FY 2020–21.',
    });
  }

  // 5. Revised accounts filings
  for (const rec of annualSeries) {
    if (rec.isRevised && rec.primaryFiling && rec.supersededFilings.length > 0) {
      const rev = rec.primaryFiling;
      const orig = rec.supersededFilings[0];
      const revDiff =
        rev.revenueInr !== null && orig.revenueInr !== null
          ? rev.revenueInr - orig.revenueInr
          : null;
      const profDiff =
        rev.profitInr !== null && orig.profitInr !== null
          ? rev.profitInr - orig.profitInr
          : null;

      anomalies.push({
        id: nextId(),
        title: `Revised ${formatFinancialYearDisplay(rec.financialYear)} accounts (${rev.id} supersedes ${orig.id})`,
        severity: 'medium',
        category: 'Revision & Restatement',
        status: 'resolved',
        classification: 'data-quality',
        affectedFilingIds: [orig.id, rev.id],
        affectedFinancialYears: [rec.financialYear],
        observed: `${rev.id} (filed ${formatDisplayDate(rev.filedDate)}, note: "${rev.note ?? 'Revised'}") restates ${formatFinancialYearDisplay(rec.financialYear)} after ${orig.id} (filed ${formatDisplayDate(orig.filedDate)}). Revenue changed from ${formatInrCompact(orig.revenueInr)} to ${formatInrCompact(rev.revenueInr)} (${revDiff !== null ? `${revDiff >= 0 ? '+' : ''}${formatInrCompact(revDiff)}` : '—'}); profit changed from ${formatInrCompact(orig.profitInr)} to ${formatInrCompact(rev.profitInr)} (${profDiff !== null ? `${profDiff >= 0 ? '+' : ''}${formatInrCompact(profDiff)}` : '—'}).`,
        whyItMatters: 'Using the superseded original filing would misstate FY 2021–22 revenue and profit. Conversely, hiding the original erases the restatement trail a CA or lawyer expects to audit.',
        actionTaken: `Selected ${rev.id} as the primary reported value based on its explicit "Revised" marker and later filing date. Preserved ${orig.id} in the audit history and marked FY 2021–22 with a revision badge.`,
        resolutionNote: 'Resolved — revised filing selected; original retained for audit transparency.',
      });
    }
  }

  // 6. Mixed financial units
  const unitsUsed = new Set(
    uniqueFilings
      .filter((f) => f.form === 'Accounts' && f.unit !== null)
      .map((f) => f.unit!),
  );
  if (unitsUsed.size > 1) {
    const unitBreakdown = [...unitsUsed]
      .map((u) => {
        const ids = uniqueFilings
          .filter((f) => f.form === 'Accounts' && f.unit === u)
          .map((f) => f.id);
        return `${u} (${ids.join(', ')})`;
      })
      .join('; ');
    anomalies.push({
      id: nextId(),
      title: `Mixed financial units across Accounts filings`,
      severity: 'medium',
      category: 'Unit & Scale',
      status: 'resolved',
      classification: 'data-quality',
      affectedFilingIds: uniqueFilings
        .filter((f) => f.form === 'Accounts')
        .map((f) => f.id),
      affectedFinancialYears: annualSeries
        .filter((r) => !r.isMissing)
        .map((r) => r.financialYear),
      observed: `Accounts filings use ${unitsUsed.size} different units: ${unitBreakdown}.`,
      whyItMatters: 'Comparing or summing raw numbers without unit normalization produces errors of 100× to 10,000,000×.',
      actionTaken: 'Normalized every monetary value to exact INR internally before calculations, and formatted UI displays consistently in ₹ L / ₹ Cr.',
      resolutionNote: 'Resolved for unit-conversion math. Note: S1239 has a separate unresolved unit-label mismatch.',
    });
  }

  // 7. Inconsistent filing date formats
  const nonIsoDates = allFilings.filter((f) => f.dateFormat === 'DD/MM/YYYY');
  if (nonIsoDates.length > 0) {
    anomalies.push({
      id: nextId(),
      title: `Inconsistent filing date format detected`,
      severity: 'info',
      category: 'Data Integrity',
      status: 'resolved',
      classification: 'data-quality',
      affectedFilingIds: [...new Set(nonIsoDates.map((f) => f.id))],
      affectedFinancialYears: [
        ...new Set(nonIsoDates.map((f) => f.financialYear).filter((y): y is string => Boolean(y))),
      ],
      observed: `${nonIsoDates.length} raw record(s) use DD/MM/YYYY format (${nonIsoDates.map((f) => `${f.id}: "${f.filedRaw}"`).join(', ')}) while all other filings use ISO YYYY-MM-DD.`,
      whyItMatters: 'Naive string sorting or locale-confused MM/DD/YYYY parsing breaks chronological ordering and causes false duplicate misses.',
      actionTaken: 'Explicitly parsed both ISO (YYYY-MM-DD) and Indian DD/MM/YYYY formats into normalized UTC ISO dates before sorting and deduplication.',
      resolutionNote: 'Resolved — all valid dates normalized to YYYY-MM-DD.',
    });
  }

  // 8. Out-of-order filing sequence (filing ID order vs filing date order)
  const datedUnique = uniqueFilings.filter((f) => f.filedDate !== null);
  const outOfOrderPairs: string[] = [];
  const outOfOrderIds = new Set<string>();
  for (let i = 1; i < datedUnique.length; i++) {
    const prev = datedUnique[i - 1];
    const curr = datedUnique[i];
    if (prev.filedDate && curr.filedDate && curr.filedDate < prev.filedDate) {
      outOfOrderPairs.push(
        `${curr.id} (${curr.form}, ${formatDisplayDate(curr.filedDate)}) appears after ${prev.id} (${prev.form}, ${formatDisplayDate(prev.filedDate)})`,
      );
      outOfOrderIds.add(prev.id);
      outOfOrderIds.add(curr.id);
    }
  }
  // Also specifically highlight late-filed accounts vs peers (e.g., S1129 filed in Jan 2021)
  const nonLoanOutOfOrder = outOfOrderPairs.filter((p) => !p.includes('Loan repaid'));
  if (nonLoanOutOfOrder.length > 0) {
    anomalies.push({
      id: nextId(),
      title: `Filings recorded out of chronological date order`,
      severity: 'medium',
      category: 'Chronology',
      status: 'resolved',
      classification: 'data-quality',
      affectedFilingIds: [...outOfOrderIds].filter(
        (id) => !repaidLoans.some((l) => l.id === id) && !registeredLoans.some((l) => l.id === id),
      ),
      affectedFinancialYears: [],
      observed: `In the raw dataset order: ${nonLoanOutOfOrder.join('; ')}. For example, FY 2019–20 accounts (S1129) were filed on 12 Jan 2021 — after the Dec 2020 director changes (S1130, S1131) and later than the usual Oct–Nov filing window.`,
      whyItMatters: 'Displaying raw row order misrepresents the true sequence of corporate events. Note that late filing of FY 2019–20 accounts may be legitimate (such as statutory COVID-19 extensions in 2020).',
      actionTaken: 'Sorted the timeline strictly by normalized filing date and kept filing date visually distinct from financial year.',
      resolutionNote: 'Resolved for timeline display.',
    });
  }

  // 9. Negative profit periods (business events, NOT data errors!)
  for (const rec of annualSeries) {
    if (!rec.isMissing && rec.profitInr !== null && rec.profitInr < 0 && rec.primaryFiling) {
      const isFirstYear = rec.startYear === annualSeries[0]?.startYear;
      const context = isFirstYear
        ? 'This is the company’s initial partial operating year following incorporation in July 2016, where startup losses are common.'
        : 'Revenue dipped slightly (−7.6%) vs the prior year while profitability turned sharply negative. This is a business-performance event to investigate (margins, costs, or one-off expenses), not a data-integrity error.';

      anomalies.push({
        id: nextId(),
        title: `Net loss reported in ${formatFinancialYearDisplay(rec.financialYear)} (${formatInrCompact(rec.profitInr)})`,
        severity: 'medium',
        category: 'Financial Performance',
        status: 'noted',
        classification: 'business-event',
        affectedFilingIds: [rec.primaryFiling.id],
        affectedFinancialYears: [rec.financialYear],
        observed: `${formatFinancialYearDisplay(rec.financialYear)} (${rec.primaryFiling.id}) reports a net loss of ${formatExactInr(rec.profitInr)} on revenue of ${formatInrCompact(rec.revenueInr)} (${formatPercent(rec.profitMarginPct, 2)} margin).`,
        whyItMatters: context,
        actionTaken: 'Displayed negative profit bars clearly below the zero baseline on the financial chart and avoided computing misleading % growth from a negative prior base.',
        resolutionNote: 'Noted — legitimate reported loss, distinct from data errors.',
      });
    }
  }

  // 10. Unusually large revenue changes (>50% YoY on non-unit-error transitions)
  for (const rec of annualSeries) {
    if (rec.isMissing || !rec.primaryFiling) continue;
    const pct = rec.comparison.revenuePctChange;
    if (pct === null) continue;
    const isUnitErrorTransition =
      rec.hasSuspectedUnitError ||
      (rec.comparison.previousYear !== null &&
        annualSeries.find((r) => r.financialYear === rec.comparison.previousYear)
          ?.hasSuspectedUnitError);

    if (Math.abs(pct) >= 50 && !isUnitErrorTransition) {
      const isMultiYear = rec.comparison.skipsMissingPeriod;
      const isEarlyGrowth = rec.startYear <= 2018;
      anomalies.push({
        id: nextId(),
        title: `Large revenue ${pct > 0 ? 'increase' : 'decrease'} in ${formatFinancialYearDisplay(rec.financialYear)} (${formatPercent(pct, 1, true)})`,
        severity: 'info',
        category: 'Financial Performance',
        status: 'noted',
        classification: 'business-event',
        affectedFilingIds: [rec.primaryFiling.id],
        affectedFinancialYears: [rec.financialYear],
        observed: `Reported revenue moved ${formatPercent(pct, 1, true)} from ${formatFinancialYearDisplay(rec.comparison.previousYear)} to ${formatInrCompact(rec.revenueInr)} in ${formatFinancialYearDisplay(rec.financialYear)}${isMultiYear ? ` (note: this spans missing ${rec.comparison.skippedYears.join(', ')})` : ''}.`,
        whyItMatters: isEarlyGrowth
          ? 'Large percentage swings are common for newly incorporated companies scaling off a small first-year base and should not be mistaken for misconduct.'
          : isMultiYear
            ? 'Because the intervening financial year is missing, the headline percentage represents cumulative multi-year change rather than single-year growth.'
            : 'Substantial revenue growth is a notable business milestone worth corroborating with customer, capacity, or working-capital disclosures.',
        actionTaken: isMultiYear
          ? 'Explicitly labeled the comparison as spanning a missing year rather than single-year YoY.'
          : 'Surfaced as an informational business-performance note, distinct from data-quality errors.',
        resolutionNote: 'Noted — potentially legitimate business growth; not classified as a data error or misconduct.',
      });
    }
  }

  // 11. Incomplete Annual Return coverage
  const reportedAccountsYears = annualSeries
    .filter((r) => !r.isMissing && r.primaryFiling !== null)
    .map((r) => r.financialYear);
  const yearsMissingAnnualReturn = reportedAccountsYears.filter((fy) => {
    const rec = annualSeries.find((r) => r.financialYear === fy);
    return rec && !rec.annualReturnFiling;
  });
  if (yearsMissingAnnualReturn.length > 0 && reportedAccountsYears.length >= 2) {
    anomalies.push({
      id: nextId(),
      title: `Partial Annual return coverage (${yearsMissingAnnualReturn.length} of ${reportedAccountsYears.length} reported FYs absent)`,
      severity: 'info',
      category: 'Data Integrity',
      status: 'noted',
      classification: 'data-quality',
      affectedFilingIds: uniqueFilings
        .filter((f) => f.form === 'Annual return')
        .map((f) => f.id),
      affectedFinancialYears: yearsMissingAnnualReturn,
      observed: `Annual return filings (shareholder counts) are present only for ${annualSeries
        .filter((r) => r.annualReturnFiling)
        .map((r) => formatFinancialYearDisplay(r.financialYear))
        .join(', ')}. Shareholder count increased from 2 (FY 2017–18) to 5 (FY 2022–23), but annual returns are missing for ${yearsMissingAnnualReturn.map(formatFinancialYearDisplay).join(', ')}.`,
      whyItMatters: 'Exact year-by-year shareholding changes between FY 2017–18 and FY 2022–23 (and after FY 2022–23) cannot be established from this extract alone.',
      actionTaken: 'Reported shareholder counts only for years backed by an Annual return filing without interpolating missing years.',
      resolutionNote: 'Noted — extract appears incomplete for annual returns.',
    });
  }

  // Suppress unused variable warnings if any
  void suspectedUnitIds;

  return anomalies.sort((a, b) => {
    const sev = SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity];
    if (sev !== 0) return sev;
    return a.id.localeCompare(b.id);
  });
}
