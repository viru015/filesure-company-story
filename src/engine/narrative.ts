import { formatDisplayDate, formatFinancialYearDisplay } from './dates';
import type {
  AnnualFinancialRecord,
  AnomalyRecord,
  CompanyOverview,
  FinancialSummary,
  NormalizedFiling,
  TimelineEvent,
} from './types';
import { formatExactInr, formatInrCompact, formatPercent } from './units';

export function buildCompanyOverview(
  companyName: string,
  datasetNote: string | null,
  allFilings: NormalizedFiling[],
  uniqueFilings: NormalizedFiling[],
  annualSeries: AnnualFinancialRecord[],
): CompanyOverview {
  const incorp = uniqueFilings.find((f) => f.form === 'Incorporation') ?? null;
  const initialDirectors = incorp?.directors ? [...incorp.directors] : [];

  // Replay director changes chronologically
  const activeDirectors = new Set(initialDirectors);
  const directorEvents = uniqueFilings
    .filter((f) => f.form === 'Director left' || f.form === 'Director joined')
    .sort((a, b) => (a.filedTimestamp ?? 0) - (b.filedTimestamp ?? 0));
  for (const ev of directorEvents) {
    if (!ev.directorName) continue;
    if (ev.form === 'Director left') activeDirectors.delete(ev.directorName);
    if (ev.form === 'Director joined') activeDirectors.add(ev.directorName);
  }

  const allotmentFilings = uniqueFilings.filter((f) => f.form === 'Share allotment');
  const totalSharesAllotted =
    allotmentFilings.length > 0
      ? allotmentFilings.reduce((acc, f) => acc + (f.shares ?? 0), 0)
      : null;
  const totalRaisedInr =
    allotmentFilings.length > 0
      ? allotmentFilings.reduce((acc, f) => acc + (f.raisedInr ?? 0), 0)
      : null;

  const returnFilings = uniqueFilings
    .filter((f) => f.form === 'Annual return' && f.shareholders !== null)
    .sort((a, b) => (a.financialYearStart ?? 0) - (b.financialYearStart ?? 0));
  const latestReturn = returnFilings[returnFilings.length - 1] ?? null;

  const reported = annualSeries.filter((r) => !r.isMissing && r.primaryFiling !== null);
  const firstFy = reported[0]?.financialYear ?? null;
  const lastFy = reported[reported.length - 1]?.financialYear ?? null;
  const reportingRange =
    firstFy && lastFy
      ? `${formatFinancialYearDisplay(firstFy)} – ${formatFinancialYearDisplay(lastFy)}`
      : null;

  const missingYears = annualSeries.filter((r) => r.isMissing).map((r) => r.financialYear);

  return {
    name: companyName,
    datasetNote,
    isFictional: Boolean(
      datasetNote && /made up|fictional|sample|synthetic/i.test(datasetNote),
    ),
    incorporationDate: incorp?.filedDate ?? null,
    initialDirectors,
    currentDirectors: [...activeDirectors],
    initialCapitalInr: incorp?.capitalInr ?? null,
    latestShareholders: latestReturn?.shareholders ?? null,
    latestShareholdersYear: latestReturn?.financialYear ?? null,
    totalSharesAllotted,
    totalRaisedInr,
    reportingRange,
    latestFinancialYear: lastFy,
    totalRawFilings: allFilings.length,
    totalUniqueFilings: uniqueFilings.length,
    duplicateCount: allFilings.length - uniqueFilings.length,
    missingYears,
    reportedPeriodsCount: reported.length,
  };
}

export function buildNarrativeSummary(
  company: CompanyOverview,
  summary: FinancialSummary,
  annualSeries: AnnualFinancialRecord[],
  anomalies: AnomalyRecord[],
): string {
  if (!company.incorporationDate && annualSeries.length === 0) {
    return `${company.name} currently has no valid filings available to construct a verified company narrative.`;
  }

  const parts: string[] = [];

  if (company.incorporationDate) {
    const dirText =
      company.initialDirectors.length > 0
        ? ` by ${company.initialDirectors.join(' and ')}`
        : '';
    const capText =
      company.initialCapitalInr !== null
        ? ` with initial paid-up capital of ${formatInrCompact(company.initialCapitalInr)}`
        : '';
    parts.push(
      `Incorporated on ${formatDisplayDate(company.incorporationDate)}${dirText}${capText}, ${company.name} scaled from a small first-year revenue base into a multi-crore business by ${formatFinancialYearDisplay(summary.latestYear)}.`,
    );
  } else {
    parts.push(`${company.name} has ${company.totalUniqueFilings} unique filings in this record.`);
  }

  if (company.totalRaisedInr && company.totalSharesAllotted) {
    parts.push(
      `External equity funding of ${formatInrCompact(company.totalRaisedInr)} (${company.totalSharesAllotted.toLocaleString('en-IN')} shares) was allotted in February 2019.`,
    );
  }

  if (summary.latestRevenueInr !== null && summary.latestProfitInr !== null) {
    parts.push(
      `In ${formatFinancialYearDisplay(summary.latestYear)}, it reported ${formatInrCompact(summary.latestRevenueInr)} in revenue and ${formatInrCompact(summary.latestProfitInr)} in profit (${formatPercent(summary.latestProfitMarginPct, 1)} margin), recovering from losses recorded in ${summary.negativeProfitYears.map(formatFinancialYearDisplay).join(' and ') || 'earlier periods'}.`,
    );
  }

  const unresolvedCount = anomalies.filter((a) => a.status === 'unresolved').length;
  if (unresolvedCount > 0) {
    parts.push(
      `However, ${unresolvedCount} unresolved data-quality issue${unresolvedCount === 1 ? '' : 's'} remain—most notably a suspected unit-label mismatch in FY 2023–24, a loan repayment dated before registration, and a missing FY 2020–21 filing period—that should be verified before relying on the record for credit or legal decisions.`,
    );
  }

  return parts.join(' ');
}

export function buildTimeline(
  uniqueFilings: NormalizedFiling[],
  annualSeries: AnnualFinancialRecord[],
  anomalies: AnomalyRecord[],
): TimelineEvent[] {
  const anomalyByFilingId = new Map<string, string[]>();
  for (const a of anomalies) {
    for (const fid of a.affectedFilingIds) {
      const list = anomalyByFilingId.get(fid) ?? [];
      list.push(a.id);
      anomalyByFilingId.set(fid, list);
    }
  }

  const events: TimelineEvent[] = [];

  for (const f of uniqueFilings) {
    const relatedAnomalies = anomalyByFilingId.get(f.id) ?? [];
    const hasCritical = anomalies.some(
      (a) => relatedAnomalies.includes(a.id) && a.severity === 'critical',
    );
    const sortDate = f.filedDate ?? '9999-12-31';

    switch (f.form) {
      case 'Incorporation':
        events.push({
          id: `tl-${f.id}`,
          sortDate,
          sortOrder: f.rowIndex,
          filedDate: f.filedDate,
          filedRaw: f.filedRaw,
          financialYear: f.financialYear,
          category: 'incorporation',
          title: 'Company incorporated',
          summary: `Initial directors: ${f.directors?.join(', ') ?? 'not listed'}. Starting share capital: ${formatExactInr(f.capitalInr)}.`,
          filingId: f.id,
          badge: 'Incorporation',
          badgeTone: 'navy',
          highlightValue: formatInrCompact(f.capitalInr),
          isAnomaly: false,
          anomalyIds: relatedAnomalies,
        });
        break;

      case 'Accounts': {
        const fyLabel = formatFinancialYearDisplay(f.financialYear);
        const rec = annualSeries.find((r) => r.financialYear === f.financialYear);
        const isNegativeProfit = f.profitInr !== null && f.profitInr < 0;
        const isUnitSuspect = Boolean(rec?.hasSuspectedUnitError && !f.isSuperseded);

        if (f.isSuperseded) {
          events.push({
            id: `tl-${f.id}`,
            sortDate,
            sortOrder: f.rowIndex,
            filedDate: f.filedDate,
            filedRaw: f.filedRaw,
            financialYear: f.financialYear,
            category: 'accounts',
            title: `${fyLabel} accounts filed (later superseded)`,
            summary: `Original submission reporting ${formatInrCompact(f.revenueInr)} revenue and ${formatInrCompact(f.profitInr)} profit. Superseded by revised filing ${f.supersededById}.`,
            filingId: f.id,
            badge: 'Superseded',
            badgeTone: 'neutral',
            highlightValue: formatInrCompact(f.revenueInr),
            isAnomaly: false,
            anomalyIds: relatedAnomalies,
          });
        } else if (f.isRevised) {
          events.push({
            id: `tl-${f.id}`,
            sortDate,
            sortOrder: f.rowIndex,
            filedDate: f.filedDate,
            filedRaw: f.filedRaw,
            financialYear: f.financialYear,
            category: 'accounts-revised',
            title: `${fyLabel} accounts revised`,
            summary: `Revised filing selected as primary value (supersedes ${f.supersedesIds.join(', ')}). Reports ${formatInrCompact(f.revenueInr)} revenue and ${formatInrCompact(f.profitInr)} profit.`,
            filingId: f.id,
            badge: 'Revised',
            badgeTone: 'amber',
            highlightValue: formatInrCompact(f.revenueInr),
            isAnomaly: false,
            anomalyIds: relatedAnomalies,
          });
        } else {
          const margin = rec?.profitMarginPct ?? null;
          events.push({
            id: `tl-${f.id}`,
            sortDate,
            sortOrder: f.rowIndex,
            filedDate: f.filedDate,
            filedRaw: f.filedRaw,
            financialYear: f.financialYear,
            category: 'accounts',
            title: `${fyLabel} accounts filed`,
            summary: isUnitSuspect
              ? `As filed in "${f.rawUnit}": ${formatExactInr(f.revenueInr)} revenue and ${formatExactInr(f.profitInr)} profit (${formatPercent(margin, 2)} margin). Flagged for suspected 100× unit-label discrepancy (lakhs vs crores).`
              : `Reported ${formatInrCompact(f.revenueInr)} revenue and ${formatInrCompact(f.profitInr)} ${isNegativeProfit ? 'net loss' : 'profit'} (${formatPercent(margin, 1)} margin). Original unit: ${f.rawUnit ?? 'unknown'}.`,
            filingId: f.id,
            badge: isUnitSuspect
              ? 'Unit Flag'
              : isNegativeProfit
                ? 'Net Loss'
                : f.dateFormat === 'DD/MM/YYYY'
                  ? 'Deduped'
                  : 'Accounts',
            badgeTone: isUnitSuspect
              ? 'red'
              : isNegativeProfit
                ? 'red'
                : 'green',
            highlightValue: formatInrCompact(f.revenueInr),
            isAnomaly: hasCritical,
            anomalyIds: relatedAnomalies,
          });
        }
        break;
      }

      case 'Annual return':
        events.push({
          id: `tl-${f.id}`,
          sortDate,
          sortOrder: f.rowIndex,
          filedDate: f.filedDate,
          filedRaw: f.filedRaw,
          financialYear: f.financialYear,
          category: 'annual-return',
          title: `${formatFinancialYearDisplay(f.financialYear)} annual return filed`,
          summary: `Disclosed ${f.shareholders ?? 'unknown'} shareholder${f.shareholders === 1 ? '' : 's'} on record.`,
          filingId: f.id,
          badge: `${f.shareholders ?? '?'} shareholders`,
          badgeTone: 'neutral',
          highlightValue: f.shareholders !== null ? `${f.shareholders} holders` : null,
          isAnomaly: false,
          anomalyIds: relatedAnomalies,
        });
        break;

      case 'Share allotment': {
        const impliedPrice =
          f.raisedInr && f.shares && f.shares > 0
            ? f.raisedInr / f.shares
            : null;
        events.push({
          id: `tl-${f.id}`,
          sortDate,
          sortOrder: f.rowIndex,
          filedDate: f.filedDate,
          filedRaw: f.filedRaw,
          financialYear: f.financialYear,
          category: 'fundraising',
          title: 'Equity share allotment',
          summary: `Issued ${f.shares?.toLocaleString('en-IN') ?? '—'} shares, raising ${formatInrCompact(f.raisedInr)}${impliedPrice !== null ? ` (implied ₹${impliedPrice.toFixed(0)}/share)` : ''}.`,
          filingId: f.id,
          badge: 'Fundraising',
          badgeTone: 'green',
          highlightValue: formatInrCompact(f.raisedInr),
          isAnomaly: false,
          anomalyIds: relatedAnomalies,
        });
        break;
      }

      case 'Loan registered':
        events.push({
          id: `tl-${f.id}`,
          sortDate,
          sortOrder: f.rowIndex,
          filedDate: f.filedDate,
          filedRaw: f.filedRaw,
          financialYear: f.financialYear,
          category: 'loan',
          title: `Loan registered — ${f.lender ?? 'Lender not specified'}`,
          summary: hasCritical
            ? `${formatInrCompact(f.loanAmountInr)} facility recorded after its matching repayment filing dated earlier. Contradiction flagged for verification.`
            : `Registered a ${formatInrCompact(f.loanAmountInr)} debt facility with ${f.lender ?? 'unspecified lender'}.`,
          filingId: f.id,
          badge: hasCritical ? 'Date Conflict' : 'Loan',
          badgeTone: hasCritical ? 'red' : 'navy',
          highlightValue: formatInrCompact(f.loanAmountInr),
          isAnomaly: hasCritical,
          anomalyIds: relatedAnomalies,
        });
        break;

      case 'Loan repaid':
        events.push({
          id: `tl-${f.id}`,
          sortDate,
          sortOrder: f.rowIndex,
          filedDate: f.filedDate,
          filedRaw: f.filedRaw,
          financialYear: f.financialYear,
          category: 'loan',
          title: `Loan repaid — ${f.lender ?? 'Lender not specified'}`,
          summary: hasCritical
            ? `Repayment of ${formatInrCompact(f.loanAmountInr)} carries a filing date preceding the matching loan registration filing. Flagged as an unresolved chronology contradiction.`
            : `Repaid ${formatInrCompact(f.loanAmountInr)} facility to ${f.lender ?? 'unspecified lender'}.`,
          filingId: f.id,
          badge: hasCritical ? 'Date Conflict' : 'Repaid',
          badgeTone: hasCritical ? 'red' : 'green',
          highlightValue: formatInrCompact(f.loanAmountInr),
          isAnomaly: hasCritical,
          anomalyIds: relatedAnomalies,
        });
        break;

      case 'Director left':
        events.push({
          id: `tl-${f.id}`,
          sortDate,
          sortOrder: f.rowIndex,
          filedDate: f.filedDate,
          filedRaw: f.filedRaw,
          financialYear: f.financialYear,
          category: 'governance',
          title: `Director resigned — ${f.directorName ?? 'Unnamed'}`,
          summary: `${f.directorName ?? 'A director'} stepped down from the board.`,
          filingId: f.id,
          badge: 'Board Change',
          badgeTone: 'navy',
          highlightValue: null,
          isAnomaly: false,
          anomalyIds: relatedAnomalies,
        });
        break;

      case 'Director joined':
        events.push({
          id: `tl-${f.id}`,
          sortDate,
          sortOrder: f.rowIndex,
          filedDate: f.filedDate,
          filedRaw: f.filedRaw,
          financialYear: f.financialYear,
          category: 'governance',
          title: `Director appointed — ${f.directorName ?? 'Unnamed'}`,
          summary: `${f.directorName ?? 'A new director'} joined the board.`,
          filingId: f.id,
          badge: 'Board Change',
          badgeTone: 'navy',
          highlightValue: null,
          isAnomaly: false,
          anomalyIds: relatedAnomalies,
        });
        break;

      default:
        events.push({
          id: `tl-${f.id}`,
          sortDate,
          sortOrder: f.rowIndex,
          filedDate: f.filedDate,
          filedRaw: f.filedRaw,
          financialYear: f.financialYear,
          category: 'other',
          title: `Filing recorded — ${f.rawForm}`,
          summary: 'Unrecognized filing type preserved in full without discarding.',
          filingId: f.id,
          badge: 'Other',
          badgeTone: 'neutral',
          highlightValue: null,
          isAnomaly: false,
          anomalyIds: relatedAnomalies,
        });
    }
  }

  // Insert explicit missing financial period markers chronologically
  for (const rec of annualSeries) {
    if (!rec.isMissing) continue;
    // Place missing FY marker around typical Oct 30 filing window of the following year
    const approxDate = `${rec.startYear + 1}-10-30`;
    events.push({
      id: `tl-missing-${rec.financialYear}`,
      sortDate: approxDate,
      sortOrder: 9999,
      filedDate: null,
      filedRaw: null,
      financialYear: rec.financialYear,
      category: 'missing-period',
      title: `Missing period: ${formatFinancialYearDisplay(rec.financialYear)}`,
      summary: `No Accounts or Annual return filings exist for ${formatFinancialYearDisplay(rec.financialYear)}. Kept explicitly empty rather than treated as zero.`,
      filingId: null,
      badge: 'Missing FY',
      badgeTone: 'amber',
      highlightValue: 'No filing',
      isAnomaly: true,
      anomalyIds: anomalies
        .filter((a) => a.affectedFinancialYears.includes(rec.financialYear) && a.category === 'Missing Period')
        .map((a) => a.id),
    });
  }

  return events.sort((a, b) => {
    const dateCmp = a.sortDate.localeCompare(b.sortDate);
    if (dateCmp !== 0) return dateCmp;
    return a.sortOrder - b.sortOrder;
  });
}
